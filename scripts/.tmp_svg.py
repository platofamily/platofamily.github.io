import re, pathlib

p = pathlib.Path('/downloads/plato-package/src/components/Preloader.astro')
src = p.read_text(encoding='utf-8')

vessel = ("M11.2 13.6 C10.4 16.6 10.6 19.6 11.6 23 C14.2 30 23 42 29.4 50 "
          "C23 58 14.2 70 11.6 77 C10.6 80.4 10.4 83.4 11.2 86.4 "
          "L52.8 86.4 C53.6 83.4 53.4 80.4 52.4 77 "
          "C49.8 70 41 58 34.6 50 C41 42 49.8 30 52.4 23 C53.4 19.6 53.6 16.6 52.8 13.6 Z")

up = ("M11.2 13.6 C10.4 16.6 10.6 19.6 11.6 23 C14.2 30 23 42 29.4 50 "
      "L34.6 50 C41 42 49.8 30 52.4 23 C53.4 19.6 53.6 16.6 52.8 13.6 Z")

down = ("M29.4 50 C23 58 14.2 70 11.6 77 C10.6 80.4 10.4 83.4 11.2 86.4 "
        "L52.8 86.4 C53.6 83.4 53.4 80.4 52.4 77 C49.8 70 41 58 34.6 50 Z")

upin = ("M12.4 14.6 C11.6 17.2 11.8 19.9 12.8 23.2 C15.4 30.2 24 42 30.2 48.8 "
        "L33.8 48.8 C40 42 48.6 30.2 51.2 23.2 C52.2 19.9 52.4 17.2 51.6 14.6 Z")

downin = ("M30.2 51.2 C24 58 15.4 69.8 12.8 76.8 C11.8 80.1 11.6 82.8 12.4 85.4 "
          "L51.6 85.4 C52.4 82.8 52.2 80.1 51.2 76.8 C48.6 69.8 40 58 33.8 51.2 Z")

new_svg = f'''<svg viewBox="0 0 64 100" role="img" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="pl-glassFill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#eef4f4" stop-opacity=".20" />
            <stop offset=".22" stop-color="#f8fbfa" stop-opacity=".10" />
            <stop offset=".55" stop-color="#dbe3e0" stop-opacity=".055" />
            <stop offset=".82" stop-color="#c2ccc9" stop-opacity=".10" />
            <stop offset="1" stop-color="#aebbb7" stop-opacity=".20" />
          </linearGradient>
          <linearGradient id="pl-glassEdge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#e2ebe9" stop-opacity=".85" />
            <stop offset=".35" stop-color="#a8b7b3" stop-opacity=".42" />
            <stop offset=".72" stop-color="#93a29e" stop-opacity=".38" />
            <stop offset="1" stop-color="#cdd7d4" stop-opacity=".62" />
          </linearGradient>
          <linearGradient id="pl-copper" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#c69d3e" />
            <stop offset=".18" stop-color="#b08a2e" />
            <stop offset=".52" stop-color="#8a6720" />
            <stop offset=".82" stop-color="#74551a" />
            <stop offset="1" stop-color="#6b4f18" />
          </linearGradient>
          <linearGradient id="pl-copperPost" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#6b4f18" />
            <stop offset=".34" stop-color="#b08a2e" />
            <stop offset=".68" stop-color="#8a6720" />
            <stop offset="1" stop-color="#5a4014" />
          </linearGradient>
          <linearGradient id="pl-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#f2e5c0" />
            <stop offset=".3" stop-color="#e3cc99" />
            <stop offset=".68" stop-color="#c8a76a" />
            <stop offset="1" stop-color="#9e7938" />
          </linearGradient>
          <pattern id="pl-meander" width="8" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 4.1 H1.7 V1.1 H5.3 V3.1 H3.2 V2.1 H4.2" fill="none" stroke="#3f2c0c" stroke-opacity=".55" stroke-width=".38" stroke-linecap="square" />
          </pattern>
          <filter id="pl-grain" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves="3" seed="11" result="n" />
            <feColorMatrix in="n" type="saturate" values="0" result="m" />
            <feComponentTransfer in="m" result="g"><feFuncA type="linear" slope=".22" /></feComponentTransfer>
            <feBlend in="SourceGraphic" in2="g" mode="multiply" />
          </filter>
          <filter id="pl-patina" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="5" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 .18  0 0 0 0 .30  0 0 0 0 .20  0 0 0 .9 0" />
          </filter>
          <filter id="pl-soft" x="-40%" y="-140%" width="180%" height="380%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <filter id="pl-blurS" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation=".55" />
          </filter>
          <filter id="pl-blurM" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <clipPath id="pl-up"><path d="{up}" /></clipPath>
          <clipPath id="pl-down"><path d="{down}" /></clipPath>
          <clipPath id="pl-up-in"><path d="{upin}" /></clipPath>
          <clipPath id="pl-down-in"><path d="{downin}" /></clipPath>
          <clipPath id="pl-vessel"><path d="{vessel}" /></clipPath>
          <clipPath id="pl-capTop"><rect x="7.5" y="5.2" width="49" height="8.4" rx="1.9" /></clipPath>
          <clipPath id="pl-capBot"><rect x="7.5" y="86.4" width="49" height="8.4" rx="1.9" /></clipPath>
        </defs>

        <ellipse cx="32" cy="95.3" rx="20.5" ry="2.5" fill="#241a0d" opacity=".15" filter="url(#pl-soft)" />

        <path d="{vessel}" fill="url(#pl-glassFill)" stroke="url(#pl-glassEdge)" stroke-width=".55" stroke-linejoin="round" />

        <g clip-path="url(#pl-up-in)">
          <rect id="pl-sand-up" x="10" y="13" width="44" height="37" fill="url(#pl-sand)" filter="url(#pl-grain)" />
          <path d="M12.6 14.8 C12.4 22 14 30.4 19.4 38.4" stroke="#8a6528" stroke-width="1.6" opacity=".10" filter="url(#pl-blurM)" fill="none" />
        </g>
        <g clip-path="url(#pl-down-in)">
          <rect id="pl-sand-down" x="10" y="86" width="44" height="0" fill="url(#pl-sand)" filter="url(#pl-grain)" />
          <path id="pl-mound" d="" fill="url(#pl-sand)" filter="url(#pl-grain)" opacity="0" />
        </g>

        <line id="pl-stream" x1="32" y1="50" x2="32" y2="50" stroke="#efdcae" stroke-width=".5" stroke-linecap="round" opacity="0" />

        <g clip-path="url(#pl-vessel)">
          <path d="M11.2 13.6 C10.4 16.6 10.6 19.6 11.6 23 C14.2 30 23 42 29.4 50" fill="none" stroke="#ffffff" stroke-width="2.1" opacity=".13" filter="url(#pl-blurM)" />
          <path d="M29.4 50 C23 58 14.2 70 11.6 77 C10.6 80.4 10.4 83.4 11.2 86.4" fill="none" stroke="#ffffff" stroke-width="1.9" opacity=".10" filter="url(#pl-blurM)" />
          <path d="M13.2 15.4 C12.4 17.8 12.6 20.4 13.6 23.4 C16 30.4 24.4 42.2 30.2 48.4" fill="none" stroke="#ffffff" stroke-width="1.3" opacity=".15" filter="url(#pl-blurS)" />
          <path d="M30.2 51.6 C24.4 57.8 16 69.6 13.6 76.6 C12.6 79.6 12.4 82.2 13.2 84.6" fill="none" stroke="#ffffff" stroke-width="1.1" opacity=".12" filter="url(#pl-blurS)" />
        </g>

        <path d="M11.2 13.6 C10.4 16.6 10.6 19.6 11.6 23 C14.2 30 23 42 29.4 50" fill="none" stroke="#f6fbfa" stroke-width=".8" opacity=".8" />
        <path d="M29.4 50 C23 58 14.2 70 11.6 77 C10.6 80.4 10.4 83.4 11.2 86.4" fill="none" stroke="#eef5f3" stroke-width=".7" opacity=".6" />
        <path d="M52.8 13.6 C53.6 16.6 53.4 19.6 52.4 23 C49.8 30 41 42 34.6 50" fill="none" stroke="#6f7d79" stroke-width=".6" opacity=".45" />
        <path d="M34.6 50 C41 58 49.8 70 52.4 77 C53.4 80.4 53.6 83.4 52.8 86.4" fill="none" stroke="#77857f" stroke-width=".55" opacity=".38" />

        <ellipse cx="13.6" cy="16.6" rx="1.7" ry="1.05" fill="#ffffff" opacity=".45" filter="url(#pl-blurS)" />
        <circle cx="13.2" cy="16" r=".5" fill="#ffffff" opacity=".8" />
        <circle cx="16.4" cy="27.4" r=".42" fill="#ffffff" opacity=".28" />
        <circle cx="43.6" cy="72.4" r=".4" fill="#ffffff" opacity=".18" />

        <ellipse cx="32" cy="50" rx="3.3" ry=".95" fill="#7f8d89" opacity=".3" filter="url(#pl-blurS)" />
        <path d="M29.6 49.2 H34.4" stroke="#6b7a76" stroke-width=".7" opacity=".28" stroke-linecap="round" />

        <g id="pl-crack" class="pl__crack" fill="none" stroke="#4a3a12" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M32 50 L30.6 44.6 L33.2 39.4 L30.2 34.2 L31.6 29.4" stroke-width=".44" pathLength="1" />
          <path d="M32 50 L26.8 45.4 L21.6 43.6 L16.4 40.2" stroke-width=".38" pathLength="1" />
          <path d="M32 50 L37.4 45.2 L42.6 43.2 L47.8 39.8" stroke-width=".38" pathLength="1" />
          <path d="M32 50 L30.2 54.2 L31 58.6" stroke-width=".32" pathLength="1" />
          <path d="M32 50 L35 52.2 L37.4 56.4" stroke-width=".32" pathLength="1" />
          <path d="M30.6 44.6 L26.4 42.8 M33.2 39.4 L37 37.6 M26.8 45.4 L25 49" stroke-width=".24" pathLength="1" />
        </g>

        <rect x="7.5" y="5.2" width="49" height="8.4" rx="1.9" fill="url(#pl-copper)" />
        <g clip-path="url(#pl-capTop)">
          <rect x="7.5" y="5.2" width="49" height="8.4" filter="url(#pl-patina)" opacity=".16" />
          <ellipse cx="10.6" cy="6.6" rx="4.6" ry="2.4" fill="#4f6b47" opacity=".22" filter="url(#pl-blurM)" />
          <ellipse cx="53.4" cy="12.2" rx="4.2" ry="2.2" fill="#4f6b47" opacity=".2" filter="url(#pl-blurM)" />
          <rect x="8.8" y="7.4" width="46.4" height="3.4" fill="url(#pl-meander)" opacity=".8" />
          <path d="M7.5 6.1 H56.5" stroke="#f4e2b6" stroke-width=".35" opacity=".32" />
          <path d="M7.5 12.9 H56.5" stroke="#3a2a0c" stroke-width=".8" opacity=".35" filter="url(#pl-blurS)" />
        </g>

        <rect x="7.5" y="86.4" width="49" height="8.4" rx="1.9" fill="url(#pl-copper)" />
        <g clip-path="url(#pl-capBot)">
          <rect x="7.5" y="86.4" width="49" height="8.4" filter="url(#pl-patina)" opacity=".18" />
          <ellipse cx="53.4" cy="87.8" rx="4.4" ry="2.3" fill="#4f6b47" opacity=".2" filter="url(#pl-blurM)" />
          <ellipse cx="10.6" cy="93.4" rx="4.2" ry="2.2" fill="#4f6b47" opacity=".18" filter="url(#pl-blurM)" />
          <rect x="8.8" y="88.6" width="46.4" height="3.4" fill="url(#pl-meander)" opacity=".75" />
          <path d="M7.5 87.2 H56.5" stroke="#3a2a0c" stroke-width=".7" opacity=".3" filter="url(#pl-blurS)" />
          <path d="M7.5 93.9 H56.5" stroke="#f4e2b6" stroke-width=".3" opacity=".26" />
        </g>

        <path d="M9.9 13.6 V86.4 M54.1 13.6 V86.4" stroke="url(#pl-copperPost)" stroke-width="1.05" stroke-linecap="round" />
      </svg>'''

start = src.index('<svg viewBox="0 0 64 100"')
end = src.index('</svg>', start) + len('</svg>')
src = src[:start] + new_svg + src[end:]

# JS: mound becomes a path with an angle of repose; stream ends at the peak
old_js = """      const mound = document.getElementById('pl-mound');
      if (mound) {
        mound.setAttribute('cy', (86 - downH).toFixed(2));
        mound.setAttribute('rx', (9 * p).toFixed(2));
        mound.setAttribute('ry', (2.2 * p).toFixed(2));
        mound.setAttribute('opacity', p > 0.04 ? '0.92' : '0');
      }
      if (stream) {
        stream.setAttribute('y2', (86 - downH).toFixed(2));
        stream.setAttribute('opacity', p > 0.02 && p < 0.98 ? '0.95' : '0');
      }"""
new_js = """      const base = 86 - downH;
      const w = 8.4 * p;
      const h = Math.min(3.6, 0.52 * w);
      const mound = document.getElementById('pl-mound');
      if (mound) {
        mound.setAttribute('d', `M${(32 - w).toFixed(2)} ${base.toFixed(2)} L${(32 - w * 0.24).toFixed(2)} ${(base - h).toFixed(2)} Q32 ${(base - h - 0.5).toFixed(2)} ${(32 + w * 0.24).toFixed(2)} ${(base - h).toFixed(2)} L${(32 + w).toFixed(2)} ${base.toFixed(2)} Z`);
        mound.setAttribute('opacity', p > 0.04 ? '1' : '0');
      }
      if (stream) {
        stream.setAttribute('y2', (base - h).toFixed(2));
        stream.setAttribute('opacity', p > 0.02 && p < 0.98 ? '0.95' : '0');
      }"""
assert old_js in src
src = src.replace(old_js, new_js)

p.write_text(src, encoding='utf-8')
print('ok', len(src))
