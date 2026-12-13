"""Parsing internals from virtuoso-bridge-lite 1.0.0, MIT. See LICENSE.virtuoso-bridge."""
from __future__ import annotations
import logging
import re
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)


def read_reference(path):
    content = Path(path).read_text(encoding="utf-8", errors="replace")
    values = parse_content(content)
    _parse_psf_ascii_header(content)
    if not values:
        raise ValueError("No PSF samples")
    return values


def _parse_psf_ascii_header(content: str) -> dict[str, str]:
    """Extract key-value pairs from the HEADER section."""
    header: dict[str, str] = {}
    in_header = False

    for line in content.splitlines():
        stripped = line.strip()
        if stripped == "HEADER":
            in_header = True
            continue
        if stripped in ("TYPE", "SWEEP", "TRACE", "VALUE", "END"):
            break
        if not in_header:
            continue

        m = re.match(r'"([^"]+)"\s+"([^"]*)"', stripped)
        if m:
            header[m.group(1)] = m.group(2)
            continue
        m = re.match(r'"([^"]+)"\s+(\S+)', stripped)
        if m:
            header[m.group(1)] = m.group(2)

    return header

def parse_content(content: str) -> dict[str, Any]:
    """Dispatch to swept or non-swept parser based on section markers."""
    lines = content.splitlines()
    n = len(lines)

    sections: dict[str, int] = {}
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped in ("HEADER", "TYPE", "SWEEP", "TRACE", "VALUE", "END"):
            sections[stripped] = i

    if "VALUE" not in sections:
        return {}

    if "SWEEP" in sections:
        return _parse_psf_swept_data(lines, n, sections)
    return _parse_psf_non_swept_data(lines, n, sections)

def _parse_psf_swept_data(
    lines: list[str],
    n: int,
    sections: dict[str, int],
) -> dict[str, Any]:
    """Parse swept PSF ASCII data (transient / DC sweep / AC).

    Handles Spectre's delta-compressed output: the first time step
    contains all signal values; subsequent steps only include signals
    that changed.  Step-interpolation fills in missing values so every
    signal has the same length as the sweep variable.
    """
    # Sweep variable name
    sweep_var = ""
    sweep_start = sections["SWEEP"] + 1
    sweep_end = sections.get("TRACE", sections.get("VALUE", n))
    for i in range(sweep_start, sweep_end):
        stripped = lines[i].strip()
        if not stripped or stripped in ("TRACE", "VALUE", "END"):
            break
        m = re.match(r'"([^"]+)"', stripped)
        if m:
            sweep_var = m.group(1)
            break

    # Trace (dependent variable) names and optional GROUP→signal mapping.
    # PSF ASCII TRACE section uses pairs:
    #   " N" GROUP 1
    #   "signal_name" "V"
    # The VALUE section references by N, not by signal name.
    # We build a mapping from N → signal_name so data is stored under
    # the human-readable name.
    trace_names: list[str] = []
    group_to_name: dict[str, str] = {}  # " 401" → "CLK_NET"
    current_group: str | None = None
    if "TRACE" in sections:
        trace_start = sections["TRACE"] + 1
        trace_end = sections.get("VALUE", n)
        for i in range(trace_start, trace_end):
            stripped = lines[i].strip()
            if not stripped or stripped in ("VALUE", "END"):
                break
            # GROUP marker: " N" GROUP 1
            m_group = re.match(r'"(\s*\d+)"\s+GROUP\s+\d+', stripped)
            if m_group:
                current_group = m_group.group(1)
                continue
            # Signal definition: "name" "V" or "name" "I" etc.
            m_sig = re.match(r'"([^"]+)"\s+"[^"]*"', stripped)
            if m_sig:
                sig_name = m_sig.group(1)
                trace_names.append(sig_name)
                if current_group is not None:
                    group_to_name[current_group] = sig_name
                current_group = None
                continue
            # Fallback: bare quoted name (no unit)
            m = re.match(r'"([^"]+)"', stripped)
            if m:
                trace_names.append(m.group(1))

    if not sweep_var:
        return {}

    # --- Two-pass approach for delta-compressed PSF ---
    # Pass 1: Collect raw (key, value) pairs and time markers.
    # Pass 2: Step-interpolate to build equal-length signal vectors.
    value_start = sections["VALUE"] + 1
    value_end = sections.get("END", n)

    # Parse all VALUE entries into a flat list of (key, value) pairs,
    # with None marking time-step boundaries.
    raw_entries: list[tuple[str | None, float | complex | None]] = []
    for i in range(value_start, value_end):
        stripped = lines[i].strip()
        if not stripped or stripped == "END":
            break
        # Complex value: "name" (real imag) → store as Python complex
        m_complex = re.match(r'"([^"]+)"\s+\(\s*([-+0-9.eE]+)\s+([-+0-9.eE]+)\s*\)', stripped)
        if m_complex:
            raw_key = m_complex.group(1)
            sig_name = group_to_name.get(raw_key, raw_key)
            try:
                real = float(m_complex.group(2))
                imag = float(m_complex.group(3))
                value = complex(real, imag)
            except ValueError:
                continue
            raw_entries.append((sig_name, value))
            continue
        # Scalar value: "name" value
        m = re.match(r'"([^"]+)"\s+(\S+)', stripped)
        if m:
            raw_key = m.group(1)
            if raw_key == sweep_var:
                # Time-step boundary marker
                try:
                    t_val: float | complex = float(m.group(2))
                except ValueError:
                    continue
                raw_entries.append((None, t_val))
            else:
                sig_name = group_to_name.get(raw_key, raw_key)
                try:
                    value = float(m.group(2))
                except ValueError:
                    continue
                raw_entries.append((sig_name, value))

    # Pass 2: Step-interpolate — build time vector and per-signal vectors.
    # Each time-step boundary resets which signals to record at that step.
    # Signals not yet seen at a snapshot point use NaN, not 0.0 — a real
    # 0V reading and a "this signal hasn't appeared yet in the stream"
    # state are otherwise indistinguishable to consumers.
    import math as _math
    _MISSING = _math.nan

    time_values: list[float | complex] = []
    # Current value of each signal (carry-forward / step-interpolation)
    signal_state: dict[str, float | complex] = {}
    # Output: per-signal list of values at each time step
    signal_series: dict[str, list[float | complex]] = {
        name: [] for name in trace_names
    }

    for key, value in raw_entries:
        if key is None:
            # Time-step boundary: snapshot all signals at the previous step
            if time_values:
                for name in trace_names:
                    signal_series[name].append(signal_state.get(name, _MISSING))
            time_values.append(value)  # type: ignore[arg-type]
        else:
            signal_state[key] = value  # type: ignore[assignment]

    # Snapshot at the last time step
    if time_values:
        for name in trace_names:
            signal_series[name].append(signal_state.get(name, _MISSING))

    data: dict[str, list[float | complex]] = {sweep_var: time_values}
    data.update(signal_series)

    # Sanity-check lengths
    expected = len(time_values)
    for name in trace_names:
        actual = len(data.get(name, []))
        if actual != expected:
            logger.warning(
                "PSF ASCII: signal '%s' has %d points, expected %d",
                name, actual, expected,
            )

    return data  # type: ignore[return-value]

def _parse_psf_non_swept_data(
    lines: list[str],
    n: int,
    sections: dict[str, int],
) -> dict[str, Any]:
    """Parse non-swept PSF ASCII data (e.g. operating-point info files)."""
    data: dict[str, Any] = {}

    struct_fields = _parse_psf_struct_types(
        lines,
        sections.get("TYPE", 0) + 1,
        sections.get("VALUE", n),
    )

    value_start = sections["VALUE"] + 1
    value_end = sections.get("END", n)

    for i in range(value_start, value_end):
        stripped = lines[i].strip()
        if not stripped or stripped == "END":
            break

        # Per-instance operating-point values use a type-defined STRUCT:
        #   "M0" "mos" ( <gm> <vth> ... ) PROP(...)
        # Keep the public result flat so callers can use ``M0:gm`` directly.
        m_struct = re.match(r'^"([^"]+)"\s+"([^"]+)"\s+\($', stripped)
        if m_struct and m_struct.group(2) in struct_fields:
            instance, type_name = m_struct.groups()
            values: list[Any] = []
            for j in range(i + 1, value_end):
                value_line = lines[j].strip()
                if value_line == ")" or value_line.startswith(") PROP("):
                    break
                if value_line:
                    values.append(_parse_psf_scalar(value_line))
            for field, value in zip(struct_fields[type_name], values):
                data[f"{instance}:{field}"] = value
            continue

        # DC OP lines: "M0:gm" "S" 1.906e-04 PROP( ... )
        m_typed = re.match(
            r'^"([^"]+)"\s+(?:"[^"]+"\s+)([-+0-9.eE]+)',
            stripped,
        )
        if m_typed:
            try:
                data[m_typed.group(1)] = float(m_typed.group(2))
            except ValueError:
                pass
            continue

        # "name" numeric_value (no unit type token)
        m_num = re.match(r'^"([^"]+)"\s+([-+0-9.eE]+)', stripped)
        if m_num:
            try:
                data[m_num.group(1)] = float(m_num.group(2))
            except ValueError:
                pass
            continue

        # Legacy: "name" token (string or unquoted remainder)
        m = re.match(r'^"([^"]+)"\s+(\S+)', stripped)
        if m:
            name = m.group(1)
            raw_value = m.group(2)
            try:
                data[name] = float(raw_value)
            except ValueError:
                data[name] = raw_value.strip('"')

    return data


def _parse_psf_struct_types(lines: list[str], start: int, end: int) -> dict[str, list[str]]:
    """Return ordered member names for each STRUCT declared in a TYPE section."""
    structs: dict[str, list[str]] = {}
    current_type: str | None = None
    depth = 0

    for line in lines[start:end]:
        stripped = line.strip()
        if current_type is None:
            match = re.match(r'^"([^"]+)"\s+STRUCT\($', stripped)
            if match:
                current_type = match.group(1)
                structs[current_type] = []
                depth = 1
            continue

        # Members appear one level inside STRUCT; PROP metadata is deeper.
        member = re.match(r'^"([^"]+)"\s+[A-Z]+(?:\s+[A-Z]+)?(?:\s+PROP\()?$', stripped)
        if depth == 1 and member:
            structs[current_type].append(member.group(1))

        depth += stripped.count("(") - stripped.count(")")
        if depth <= 0:
            current_type = None
            depth = 0

    return structs


def _parse_psf_scalar(raw_value: str) -> Any:
    """Parse one scalar from a STRUCT value while preserving non-numeric fields."""
    value = raw_value.strip()
    if len(value) >= 2 and value[0] == value[-1] == '"':
        return value[1:-1]
    try:
        return float(value)
    except ValueError:
        return value
