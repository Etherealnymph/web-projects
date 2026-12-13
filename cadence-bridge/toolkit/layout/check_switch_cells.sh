# Run from bash with the PDK next to this directory under the name pdk.
set -euo pipefail
cd "$(dirname "$0")"
stream=strmout
calibre=calibre
library="${LAYOUT_LIBRARY:-CODEX_PHY_20261128B}"
pdk=../pdk

for spec in "ADC_SAMPLING_TG 12 24" "DAC_SWITCH_TG 27 54"; do
    read -r top wn wp <<< "$spec"
    job="checks_final/$top"
    mkdir -p "$job"
    "$stream" -library "$library" -topCell "$top" -view layout \
        -strmFile "$job/$top.gds" -layerMap "$pdk/tsmc18rf/tsmc18rf.layermap" \
        -logFile "$job/strmout.log" > "$job/strmout.console" 2>&1
    [[ -s "$job/$top.gds" ]]
    cat > "$job/source.sp" <<EOF
.SUBCKT $top vin held clk clkb vdd vss
MN held clk vin vss n W=${wn}u L=0.18u
MP held clkb vin vdd p W=${wp}u L=0.18u
.ENDS $top
EOF
    (
        cd "$job"
        pdk="../../$pdk"
        sed -e "s/GDSFILENAME/$top.gds/g" -e "s/TOPCELLNAME/$top/g" \
            "$pdk/Calibre_DRC/CR18S3_6M_25b_13a.drc" > drc_run.svrf
        sed -e "s/GDSFILENAME/$top.gds/g" -e "s/TOPCELLNAME/$top/g" -e "s/SOURCENETLIST/source.sp/g" \
            "$pdk/Calibre_LVS/CM18RF_6M.lvs" > lvs_run.svrf
        drc_code=0
        lvs_code=0
        "$calibre" -drc -hier -turbo 2 drc_run.svrf > calibre_drc.log 2>&1 || drc_code=$?
        "$calibre" -lvs -hier -turbo 2 lvs_run.svrf > calibre_lvs.log 2>&1 || lvs_code=$?
        printf 'drc_exit=%s\nlvs_exit=%s\n' "$drc_code" "$lvs_code" > checks.exit
    )
done
