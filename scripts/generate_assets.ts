import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'public', 'assets', 'images');
mkdirSync(outDir, { recursive: true });

function svg(width: number, height: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#082033" flood-opacity="0.22"/>
    </filter>
  </defs>
  ${body}
</svg>
`;
}

function write(name: string, width: number, height: number, body: string): void {
  writeFileSync(join(outDir, `${name}.svg`), svg(width, height, body), 'utf8');
}

function courier(name: string, jacket: string, visor: string): void {
  write(
    name,
    96,
    112,
    `
    <ellipse cx="48" cy="102" rx="24" ry="6" fill="#102337" opacity=".22"/>
    <path d="M27 45c4-16 18-24 34-18 15 6 20 24 12 39l-7 13H35l-8-34z" fill="${jacket}" stroke="#102337" stroke-width="4" filter="url(#soft)"/>
    <rect x="28" y="66" width="38" height="28" rx="8" fill="#f4b35f" stroke="#102337" stroke-width="4"/>
    <rect x="61" y="51" width="22" height="32" rx="8" fill="#f6c784" stroke="#102337" stroke-width="4"/>
    <circle cx="50" cy="27" r="20" fill="#f6c784" stroke="#102337" stroke-width="4"/>
    <path d="M28 27c5-20 31-25 43-6l-2 8c-13-7-25-7-42 1l1-3z" fill="${visor}" stroke="#102337" stroke-width="4"/>
    <rect x="36" y="75" width="10" height="25" rx="5" fill="#17324d"/>
    <rect x="52" y="75" width="10" height="25" rx="5" fill="#17324d"/>
    <path d="M27 52l-17 18" stroke="#102337" stroke-width="8" stroke-linecap="round"/>
    <path d="M73 53l12 16" stroke="#102337" stroke-width="8" stroke-linecap="round"/>
    <path d="M34 43h27" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
  `,
  );
}

function hook(name: string, color: string): void {
  write(
    name,
    96,
    64,
    `
    <path d="M11 33h41" stroke="#102337" stroke-width="11" stroke-linecap="round"/>
    <path d="M17 33h36" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
    <path d="M52 20c19-10 35 6 23 22-6 8-17 9-24 3" fill="none" stroke="#102337" stroke-width="12" stroke-linecap="round"/>
    <path d="M53 20c17-8 30 6 20 19-5 7-14 7-20 3" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/>
  `,
  );
}

function parcel(name: string, color: string, tape: string): void {
  write(
    name,
    84,
    68,
    `
    <rect x="9" y="13" width="66" height="44" rx="8" fill="${color}" stroke="#102337" stroke-width="5" filter="url(#soft)"/>
    <path d="M42 14v42M10 30h64" stroke="${tape}" stroke-width="7"/>
    <path d="M18 48h18" stroke="#fff" stroke-width="4" opacity=".45" stroke-linecap="round"/>
  `,
  );
}

write(
  'city_bg',
  1280,
  720,
  `
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6bd1ff"/>
    <stop offset=".58" stop-color="#b6efff"/>
    <stop offset="1" stop-color="#ffdf9a"/>
  </linearGradient>
  <rect width="1280" height="720" fill="url(#sky)"/>
  <circle cx="1070" cy="115" r="58" fill="#ffdf6e"/>
  <path d="M0 510C180 450 280 510 430 455s270 5 415-48 290-20 435 40v273H0z" fill="#6ca5c7" opacity=".35"/>
  <path d="M0 585h1280v135H0z" fill="#17324d" opacity=".92"/>
`,
);

write(
  'building',
  140,
  260,
  `
  <rect x="7" y="20" width="126" height="233" rx="9" fill="#2a6a8d" stroke="#102337" stroke-width="6"/>
  ${Array.from({ length: 20 }, (_, i) => {
    const x = 24 + (i % 4) * 25;
    const y = 42 + Math.floor(i / 4) * 36;
    return `<rect x="${x}" y="${y}" width="14" height="18" rx="3" fill="${i % 3 === 0 ? '#ffdf6e' : '#bdefff'}" opacity=".9"/>`;
  }).join('')}
  <rect x="0" y="0" width="140" height="24" rx="8" fill="#244d72" stroke="#102337" stroke-width="5"/>
`,
);

write('coin', 64, 64, '<circle cx="32" cy="32" r="24" fill="#ffcf57" stroke="#8d6414" stroke-width="6"/><path d="M32 17v30M22 24h17a8 8 0 010 16H22" fill="none" stroke="#fff5bd" stroke-width="5" stroke-linecap="round"/>');
write('star_full', 72, 72, '<path d="M36 6l8 20 22 2-17 14 6 22-19-12-19 12 6-22L6 28l22-2z" fill="#ffcf57" stroke="#8d6414" stroke-width="5"/>');
write('star_empty', 72, 72, '<path d="M36 6l8 20 22 2-17 14 6 22-19-12-19 12 6-22L6 28l22-2z" fill="#315a7a" stroke="#8ec8f2" stroke-width="5" opacity=".9"/>');
write('finish', 180, 140, '<rect x="14" y="18" width="152" height="104" rx="18" fill="#35c678" stroke="#0f653b" stroke-width="8"/><path d="M42 75l28 26 66-68" fill="none" stroke="#f7fff9" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>');
write('hook_point', 70, 70, '<circle cx="35" cy="35" r="26" fill="#f8fbff" stroke="#17324d" stroke-width="8"/><circle cx="35" cy="35" r="9" fill="#35c678"/>');
write('hook_point_boost', 78, 78, '<circle cx="39" cy="39" r="30" fill="#ffcf57" stroke="#17324d" stroke-width="8"/><path d="M36 16l20 20H43l-6 26-18-24h12z" fill="#fff7bd" stroke="#9b6b12" stroke-width="4"/>');
write('drone', 112, 64, '<ellipse cx="56" cy="32" rx="28" ry="18" fill="#d9f7ff" stroke="#102337" stroke-width="5"/><circle cx="19" cy="19" r="12" fill="#8ec8f2" stroke="#102337" stroke-width="4"/><circle cx="93" cy="19" r="12" fill="#8ec8f2" stroke="#102337" stroke-width="4"/><circle cx="19" cy="45" r="12" fill="#8ec8f2" stroke="#102337" stroke-width="4"/><circle cx="93" cy="45" r="12" fill="#8ec8f2" stroke="#102337" stroke-width="4"/><circle cx="56" cy="32" r="5" fill="#f36f65"/>');
write('wire', 210, 28, '<path d="M8 14h194" stroke="#102337" stroke-width="10" stroke-linecap="round"/><path d="M8 14h194" stroke="#ffdf57" stroke-width="4" stroke-dasharray="16 12" stroke-linecap="round"/>');
write('sign', 130, 100, '<rect x="10" y="20" width="110" height="60" rx="9" fill="#f36f65" stroke="#102337" stroke-width="6"/><path d="M28 50h74" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M30 78v14M100 78v14" stroke="#102337" stroke-width="6" stroke-linecap="round"/>');
write('pipe', 90, 120, '<path d="M45 8v80c0 16-12 24-28 24" fill="none" stroke="#102337" stroke-width="20" stroke-linecap="round"/><path d="M45 8v80c0 16-12 24-28 24" fill="none" stroke="#9fc0cf" stroke-width="12" stroke-linecap="round"/><path d="M30 20h30" stroke="#fff" stroke-width="4" opacity=".45"/>');
write('antenna', 82, 130, '<path d="M41 120V24" stroke="#102337" stroke-width="8" stroke-linecap="round"/><path d="M15 44l26-20 26 20M20 68l21-17 21 17" fill="none" stroke="#102337" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="41" cy="18" r="10" fill="#ffcf57" stroke="#102337" stroke-width="5"/>');

courier('courier_default', '#35c678', '#244d72');
courier('courier_mint', '#64e6c5', '#17324d');
courier('courier_sun', '#ffcf57', '#f36f65');
courier('courier_night', '#244d72', '#8ec8f2');
courier('courier_ruby', '#d94b69', '#ffcf57');
courier('courier_sky', '#4bb8ff', '#17324d');
courier('courier_lime', '#98d94b', '#244d72');
courier('courier_violet', '#8854d0', '#ffcf57');

hook('hook_default', '#b8c7d6');
hook('hook_copper', '#d68a4b');
hook('hook_ice', '#a5f3ff');
hook('hook_lime', '#98d94b');

parcel('package_default', '#d8a35d', '#f7df9b');
parcel('package_blue', '#4bb8ff', '#d9f7ff');
parcel('package_green', '#35c678', '#e6fff0');
parcel('package_pink', '#f58fc5', '#ffe1f0');

write(
  'logo',
  760,
  220,
  `
  <rect x="22" y="36" width="716" height="148" rx="36" fill="#17324d" stroke="#ffcf57" stroke-width="10" filter="url(#soft)"/>
  <text x="380" y="128" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="72" fill="#ffffff">Крюк-курьер</text>
  <path d="M104 150c44-2 64-22 72-62" fill="none" stroke="#35c678" stroke-width="12" stroke-linecap="round"/>
  <circle cx="178" cy="76" r="16" fill="#ffcf57" stroke="#102337" stroke-width="6"/>
`,
);

write(
  'cover',
  1024,
  576,
  `
  <rect width="1024" height="576" fill="#6bd1ff"/>
  <path d="M0 402c170-70 330-20 500-82s330 10 524-46v302H0z" fill="#17324d"/>
  <use href="#none"/>
  <g transform="translate(438 190) scale(2.15)">
    <path d="M27 45c4-16 18-24 34-18 15 6 20 24 12 39l-7 13H35l-8-34z" fill="#35c678" stroke="#102337" stroke-width="4"/>
    <circle cx="50" cy="27" r="20" fill="#f6c784" stroke="#102337" stroke-width="4"/>
    <path d="M28 27c5-20 31-25 43-6l-2 8c-13-7-25-7-42 1l1-3z" fill="#244d72" stroke="#102337" stroke-width="4"/>
  </g>
  <path d="M120 98c170 38 320 8 455 140" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
  <circle cx="126" cy="98" r="24" fill="#ffcf57" stroke="#102337" stroke-width="8"/>
  <text x="512" y="500" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="68" fill="#ffffff">Крюк-курьер</text>
`,
);

write(
  'icon',
  512,
  512,
  `
  <rect width="512" height="512" rx="96" fill="#17324d"/>
  <circle cx="388" cy="116" r="52" fill="#ffcf57"/>
  <path d="M92 132c116-30 212 18 282 138" fill="none" stroke="#f8fbff" stroke-width="22" stroke-linecap="round"/>
  <circle cx="94" cy="132" r="38" fill="#35c678" stroke="#102337" stroke-width="14"/>
  <g transform="translate(184 190) scale(2.1)">
    <path d="M27 45c4-16 18-24 34-18 15 6 20 24 12 39l-7 13H35l-8-34z" fill="#35c678" stroke="#102337" stroke-width="4"/>
    <circle cx="50" cy="27" r="20" fill="#f6c784" stroke="#102337" stroke-width="4"/>
    <path d="M28 27c5-20 31-25 43-6l-2 8c-13-7-25-7-42 1l1-3z" fill="#244d72" stroke="#102337" stroke-width="4"/>
  </g>
`,
);

console.log(`Generated SVG assets in ${outDir}`);
