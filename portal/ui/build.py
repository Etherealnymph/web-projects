"""Build the small React Bits CSS adaptations in-place, including standalone HTML.
Run with --check for a read-only check after rebuilding any of the applications.
"""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
LICENSE = (ROOT / 'portal/assets/React-Bits-LICENSE.md').read_text(encoding='utf8').strip()
BEGIN = '/* guanlan-ui:begin */'
END = '/* guanlan-ui:end */'
# Only named, primary controls receive the glare. Avoid instrument canvases,
# gesture targets, text editors and custom switches.
# Each row specifies the source, heading selector, action selector and colour.
targets = [
    ('portal/assets/home.css', '.ocean h1,.sub-hero h1,.library h1', '.ocean .actions a,.git-download,.launch a,.course-form button', 'var(--accent-text)'),
    ('courses/courses.css', '.course-hero h1', '#material-refresh,#material-folder,.course-form button', 'var(--tone,#126857)'),
    ('ai-tools/mystyle.css', 'h1,.markdown-body h2', '#top-controls button,.ai-grid a,.tool-search button', '#68d7c1'),
    ('blog-platform/public/css/styles.css', '.site-header .brand,.card>h1,.card>h2', '.btn,button[type=submit]', 'var(--accent,#50b4ca)'),
    ('campus-market/public/style.css', 'h1', 'button.primary,.signin button', '#ed603c'),
    ('404.html', '#message', '#back', '#3562a4'),
    ('InkRun/app/web/style.css', '.brand', 'button.primary,.buttons .soft', '#7a8af4'),
    ('InkRun/app/web/postcard.html', 'h1', 'nav button', '#8fd4d0'),
    ('OrbitPix/app/editor.html.in OrbitPix/app/index.html', '.brand,#labTitle,#movie h1', 'button.primary,#openVideo,#labStart,#movie #export', '#9080fb'),
    ('analog-atlas/style.css', 'h1', '.nav,.family,#compare-open', '#3795b7'),
    ('bilingual-dictionary/index.html', '.brand', 'button.icon-btn', '#5da4c7'),
    ('cat-playground/index.html', '.ob-line,.ob-name-label', '.ob-start-btn,.cat-btn,.task-add-btn,.name-save', '#dc905d'),
    ('cellarium/index.html cellarium/Cellarium.html', '.brand,h1', '#play,#scenes,#compare', '#16a88a'),
    ('circuit-lab/style.css', '#title', '#run,#save,.toolbar button', '#148990'),
    ('cosmic-history/index.html', 'h1', '#btnSimulator,#btnPlay,#btnDetail', '#a996ed'),
    ('digital-filter-lab/styles.css', '#page-title,#lesson-title', '.segmented button,button.primary,#lesson-practice-first', '#198d82'),
    ('ds-2000/index.html ds-2000/fft.html', '.brand-name', '.scope-btn,.ch-toggle-btn,.wave-opt,.ch2-wave-opt', '#32cee2'),
    ('ecosystem-simulator/index.html', 'h1', '.eco-btn,.play-btn,.spd-btn', '#2ab076'),
    ('emberfall/index.html emberfall/烽火山河.html starbloom/siege.html', '.hero h1', '.hero button.primary,#atlas,#deploy,#guide', '#d4a85e'),
    ('emc-filter-lab/index.html', '.hero-title', 'a.btn,button.btn', '#2dc8d2'),
    ('esp32c3-panel/index.html', '.home-header h1,.nav-title', '.func-card,.back-btn,.led-btns button', '#36c9e6'),
    ('field-drift/flight/flight.css PocketArcade/web/extra/field-drift/flight/flight.css', 'h1', 'button.main,.buttons .quiet', '#53d0dc'),
    ('field-drift/css/style.css PocketArcade/web/extra/field-drift/css/style.css', '#brief-title,#done-title', 'button.btn', '#67d8eb'),
    ('flux-gallery/src/style.css', '', '.actions .primary,.reset', 'var(--accent)'),
    ('fourier-contour/assets/style.css fourier-contour/legacy.html', 'h1', 'button.btn,button.chip', '#498dfa'),
    ('gm-id-studio/src/index.html gm-id-studio/dist/GM-ID-Studio.html', '.brand-text h1,.boot-title', 'button.btn', '#268ed1'),
    ('humanbench/index.html humanbench/outputs/20261222-humanbench/Humanbench.html', '.intro h1', 'button.primary', '#488aff'),
    ('ic-faculty/index.html', 'h1', '.rank-pill,#btnFavFilter,#btnOpenCompare', '#5785f3'),
    ('insight-space/assets/css/base.css', '.boot-text,main h1', '.btn--primary,.btn--ink,.card--link', 'var(--accent)'),
    ('insight-space/proxy/netlify/index.html', 'h1', 'a', '#169b7a'),
    ('invoice-studio/style.css', '#heading', '#import,#demo,#csv', '#4b93bb'),
    ('island-command/ui.css', 'h1', '#start,#mission', '#41bcb7'),
    ('island-command/models/index.html', 'h1,#name', '#download,#turn,#play,#wire', '#52c4bc'),
    ('life-guide/index.html', '.nav .title', 'button.chip,button.reset', '#37a991'),
    ('life-guide/selfcheck.html', 'h1', '.btn', '#37a991'),
    ('light-scattering-lab/index.html', '.hero-title', '.cta-btn', '#6ca7ff'),
    ('logic-loom/style.css', '#stage-title', '#test,.sandbox-btn,#hint-btn', '#1c9d91'),
    ('lunar-descent/index.html lunar-descent/近月点.html', 'h1', '#play,#mission,#pilot', '#e1a846'),
    ('math-competition/web/index.html', '.phead', 'button.btn,button.zone', '#428ec2'),
    ('mini-world/css/coast.css', '.coast-main h1', '.aero-btn,#btn-worlds,#btn-luo', '#42aab2'),
    ('neon-rush-3d/index.html', 'h1', 'button.btn', '#25dbf0'),
    ('number-sense-trainer/shell.html number-sense-trainer/index.html', 'h1', 'button.mode-btn,#quickHint,#revealBtn', '#2a9eb0'),
    ('pid-control-lab/index.html', '.hero-title', 'a.btn,button.btn,#btnPlay', '#49bdda'),
    ('pn-junction-lab/index.html', 'h1,#device-name', 'button.device-btn,button.state-btn', '#50d2e9'),
    ('PocketArcade/web/extra/garden.css', 'h1', 'button.primary,#new,#next', '#ac90ff'),
    ('recruitment/index.html', 'h1', '.btn,.view-tab', '#3a8fd1'),
    ('riftwing/index.html riftwing/Riftwing.html', 'h1', '.primary,.choices button', '#ffaf53'),
    ('seawar/index.html', '#card h1', '#go,#ovAgain,.seg button', '#4bb1d9'),
    ('semiconductor-devices/index.html', '.phead', 'button.btn', '#498dd5'),
    ('silicon-notes/styles.css', '.masthead .brand,.sidebar-heading', '[data-scope],.home-link', '#b27945'),
    ('soundscape/index.html', 'h1', '.btn,button.preset,button.visual-tab', '#57b8ac'),
    ('spice-rf-calculator/spice-tool.css', '.app-header h1', '.btn,.tab', '#20b9dd'),
    ('starbloom/bloom.css PocketArcade/web/extra/starbloom/bloom.css', 'button.logo', 'button[data-act=auto],button[data-act=photo],.places button', '#85c5fc'),
    ('stock-trading-simulator/stock-trading-simulator.html', '.brand,h1', '.period,.top-actions .btn', '#238cc9'),
    ('tide-rush/style.css', 'h1', 'button.wide,button.flat', '#49c9e0'),
    ('virworld/style.css', 'h1', '#start,#atlasOpen,.modes button', '#48b8ac'),
    ('vocabulary-quiz-180/index.html', 'h1', '#startBtn,#submitBtn,#nextBtn', '#315efb'),
    ('war-simulator/index.html', '.start-content h1', '.start-btn,.modal-btn', '#eab357'),
]

READING = {'ai-tools/mystyle.css', 'blog-platform/public/css/styles.css',
           'courses/courses.css', 'ic-faculty/index.html', 'life-guide/index.html',
           'emc-filter-lab/index.html', 'pid-control-lab/index.html',
           'light-scattering-lab/index.html', 'portal/assets/home.css'}

# React Bits GlareHover #051, streak profile sampled at build time. Preserve
# the underlying button fill, border, content, positioning and event targets.
def glare():
    def bump(t, half):
        u = max(0, 1 - abs(t - .5) / half)
        return u ** 3 * (u * (u * 6 - 15) + 10)

    stops = []
    for i in range(17):
        t = i / 16
        strength = bump(t, .06 + .16 * .6) + .32 * bump(t, .5)
        stops.append(f'#ffffff{round(255 * .29 * strength):02x}')
    return ','.join(stops)


# Select existing surfaces individually so no ornament is applied to editors,
# drawing areas, articles or the data layer of a simulator.
SURFACES = {
    'blog-platform': '.site-header,.card:has(>h1)',
    'InkRun': '.top',
    'analog-atlas': '.hero',
    'bilingual-dictionary': '.hero',
    'circuit-lab': '.topbar',
    'cosmic-history': '.info-panel',
    'digital-filter-lab': '.hero',
    'ecosystem-simulator': '.species-card',
    'emc-filter-lab': '.component-card',
    'esp32c3-panel': '.home-header,.func-card',
    'field-drift': '.intro',
    'fourier-contour': '.toolbar',
    'insight-space': '.topbar',
    'invoice-studio': '.intro',
    'life-guide': '.intro',
    'light-scattering-lab': '.info-card',
    'logic-loom': '.stage-intro',
    'mini-world': '.world-card',
    'neon-rush-3d': '.result-panel',
    'pid-control-lab': '.algo-card',
    'pn-junction-lab': '.info-card',
    'recruitment': '.hero',
    'silicon-notes': '.hero',
    'soundscape': '.hero',
    'vocabulary-quiz-180': '.panel',
    'war-simulator': '.unit-card',
}


TRACES = {
    'portal': '.ocean .actions .primary', 'courses': '#material-refresh',
    'campus-market': 'button.primary', 'InkRun': 'button.primary', 'OrbitPix': 'button.primary',
    'cat-playground': '.ob-start-btn', 'cellarium': '#play', 'circuit-lab': '#run',
    'cosmic-history': '#btnSimulator', 'digital-filter-lab': 'button.primary',
    'emberfall': '.hero button.primary', 'emc-filter-lab': '.hero a.btn:first-child',
    'field-drift': 'button.main', 'flux-gallery': '.actions .primary',
    'humanbench': '.intro button.primary', 'ic-faculty': '#btnOpenCompare',
    'insight-space': '.btn--primary', 'invoice-studio': '#import',
    'island-command': '#start', 'light-scattering-lab': '.cta-btn', 'logic-loom': '#test',
    'lunar-descent': '#play', 'neon-rush-3d': '#startBtn.btn',
    'pid-control-lab': 'a.btn:first-child', 'PocketArcade': 'button.primary',
    'riftwing': '.primary', 'seawar': '#go', 'silicon-notes': '[data-scope][aria-pressed=true]',
    'starbloom': 'button[data-act=auto]', 'virworld': '#start',
    'vocabulary-quiz-180': '#startBtn', 'war-simulator': '.start-btn',
}


def sheet(heading, action, color, reading, project):
    # Cascade layers keep the host's transitions and positioned controls authoritative.
    rules = [BEGIN, f'/* React Bits #012 BlurText / #051 GlareHover. Generated by portal/ui/build.py.\n{LICENSE}\n*/',
             '@layer guanlanBits {']
    if action:
        rules.append(f'''
  :where({action}) {{ position:relative }}
  :where({action}):not(:disabled,[aria-disabled=true])::after {{
    content:""; position:absolute; inset:0; pointer-events:none; border-radius:inherit;
    box-shadow:inset 0 1px 0 #ffffff2b,inset 0 -1px 0 #00000012;
  }}
  :where({action}):not(:disabled,[aria-disabled=true]):active::after {{
    background:color-mix(in srgb,{color} 17%,transparent);
  }}''')
    rules.append('  @media screen and (prefers-reduced-motion:no-preference) {')
    if action:
        rules.append(f'''
    :where({action}):not(:disabled,[aria-disabled=true]):is(:hover,:focus-visible)::after {{
      background-image:linear-gradient(112deg,{glare()});
      background-size:320% 100%; background-repeat:no-repeat;
      animation:gl-glare .62s ease-in-out both;
    }}
    @keyframes gl-glare {{ from {{background-position:100% 0}} to {{background-position:0 0}} }}''')
    if heading:
        rules.append(f'''
    :where({heading}) {{ animation:gl-reveal .43s cubic-bezier(.33,1,.68,1) }}
    @keyframes gl-reveal {{
      0% {{opacity:.32;filter:blur(4px);translate:0 7px}}
      55% {{opacity:.95;filter:blur(.4px);translate:0 -.7px}}
      100% {{opacity:1;filter:blur(0);translate:0}}
    }}''')
    if reading:
        rules.append(f'''
    @supports (animation-timeline:scroll()) {{
      html::after {{
        content:""; position:fixed; inset:0 0 auto; height:3px; z-index:1100;
        pointer-events:none; background:linear-gradient(90deg,{color},#41bfbb);
        transform-origin:left; transform:scaleX(0);
        animation:gl-reading linear both; animation-timeline:scroll(root block);
      }}
      @keyframes gl-reading {{to {{transform:scaleX(1)}}}}
    }}''')
    rules.extend(['  }','}'])
    if project in SURFACES:
        rules.append(f'''@media screen and (forced-colors:none) {{
  :is({SURFACES[project]}) {{
    background-image:
      radial-gradient(ellipse 54% 145% at 96% 16%,color-mix(in srgb,{color} 23%,transparent),transparent),
      linear-gradient(112deg,color-mix(in srgb,{color} 8%,transparent),transparent 53%);
  }}
}}''')
    if project in TRACES:
        # CSS border mask follows the rounded control without a separate canvas
        # per button. Animate only a primary action, never every key in a toolbar.
        primary = TRACES[project]
        rules.append(f'''/* React Bits #072 StarBorder, CSS adaptation. */
@layer guanlanBits {{
  @supports (mask-composite:exclude) {{
    @media screen and (forced-colors:none) {{
      :where({primary}):not(:disabled,[aria-disabled=true])::before {{
        content:""; position:absolute; inset:-1px; padding:1.5px;
        pointer-events:none; border-radius:inherit;
        background:linear-gradient(112deg,transparent 18%,{color} 38%,#fff 44%,{color} 50%,transparent 69%) 60% 50% / 270% 100%;
        mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
        mask-composite:exclude;
      }}
    }}
    @media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) {{
      :where({primary}):not(:disabled,[aria-disabled=true])::before {{
        animation:gl-trace 4.6s ease-in-out infinite alternate;
      }}
      @keyframes gl-trace {{from {{background-position:93% 50%}} to {{background-position:5% 50%}}}}
    }}
  }}
}}''')
    rules.append(f'''@media screen {{
  :is(button,summary,a[href],input,select,textarea,[role=button],[role=tab]):focus-visible {{
    outline:2px solid {color}; outline-offset:3px;
  }}
}}''')
    return '\n'.join(rules + [END])


def update(path, block):
    data = path.read_bytes()
    nl = b'\r\n' if b'\r\n' in data[:1024] else b'\n'
    css = block.encode().replace(b'\n', nl)
    if BEGIN.encode() in data:
        a = data.index(BEGIN.encode())
        b = data.index(END.encode(), a) + len(END)
        return data[:a] + css + data[b:]
    if path.suffix == '.css':
        return data + nl + css + nl
    anchor = data.lower().index(b'</head>')
    return data[:anchor] + b'<style>' + nl + css + nl + b'</style>' + nl + data[anchor:]


if __name__ == '__main__':
    changed = {}
    for files, *options in targets:
        css = sheet(*options, reading=files in READING, project=files.split('/')[0])
        for name in files.split():
            path = ROOT / name
            patched = update(path, css)
            if path.read_bytes() != patched:
                changed[path] = patched
    if changed and '--check' in sys.argv:
        raise SystemExit('Out of date: ' + ', '.join(str(p.relative_to(ROOT)) for p in changed))
    for path, data in changed.items():
        path.write_bytes(data)
    print(f'{len(targets)} profiles, {len(changed)} files updated')
