// Map buildings drawn with the same pieces as the CoziPet cover (same roofs, windows, awnings and pets),
// so what a player sees on the map matches what is inside. Sizes are those of the map's picture sheet.
(() => {
const { cs, is, os, as, rs, I, L, cm, R, S } = window.__art;
const CREAM = '#fffaf0', INK = '#7a4a3a';

// pictures used inside a picture must travel with it
const goods = {};
const load = async names => Promise.all(names.map(async n => {
  if (goods[n]) return;
  const t = await (await fetch(n + '.svg')).text();
  goods[n] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t);
}));
const item = (n, x, y, w, h = w) => `<image href="${goods[n]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;

const face = (coat, girl, wear, yaw = 0, happy = false, hair) =>
  cm(R(coat, girl, wear, hair), { yaw, pose: 'stand', happy, head: true });
const body = (coat, girl, wear, pose, yaw = 0, happy = false, hair) =>
  cm(R(coat, girl, wear, hair), { yaw, pose, happy, head: false });
const who = (x, foot, h, src) => `<image href="${src}" x="${x - h * .48}" y="${foot - h * .95}" width="${h * .96}" height="${h * 1.01}"/>`;

const defs = () => `<defs>${[
  ['wallL', '#fff0d8', '#ffdcb4'], ['wallR', '#ffd9bf', '#fcbd9b'], ['wallM', '#e6f8ee', '#c3e9d8'],
  ['wallP', '#ffe6ea', '#fcc6d0'], ['wallV', '#f4e9fb', '#dfc9f0'], ['wallB', '#e8f5ff', '#c6e2f7'],
  ['teal', '#58d1b4', '#279c86'], ['rose', '#ff9db8', '#e0597f'], ['sun', '#ffd56a', '#f0a22e'],
  ['lilac', '#c9a6ee', '#9a70cf'], ['sky', '#8cc4f7', '#4f8fd6'], ['door', '#f07a9c', '#cf4a74'],
  ['door2', '#8b6be0', '#6444b8'], ['doorT', '#4fc7ae', '#27937f'], ['doorB', '#72b4f0', '#437fc4'],
  ['doorY', '#ffc45c', '#e8902c'], ['wood', '#c98a5a', '#9c623c'], ['room', '#7a5a86', '#c08aa0'],
  ['glass', '#d3f1fb', '#f6fdff'], ['warm', '#ffe7a8', '#ffc978']].map(a => L(...a)).join('')}
<radialGradient id="v-leaf" cx=".4" cy=".3" r=".8"><stop stop-color="#a5dc78"/><stop offset="1" stop-color="#5da653"/></radialGradient></defs>`;

const shade = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${rx * .085}" fill="#3f5a32" opacity=".22"/>`;
const bush = (x, y, k, n) => as(x, y, k, n);
const paw = (x, y, r, fill = '#f0568f') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}"/><g fill="${fill}" transform="translate(${x} ${y}) scale(${r / 36})"><ellipse cy="10" rx="15" ry="12"/><ellipse cx="-18" cy="-3" rx="6" ry="8" transform="rotate(-24 -18 -3)"/><ellipse cx="-7" cy="-14" rx="6.3" ry="8.5"/><ellipse cx="7" cy="-14" rx="6.3" ry="8.5"/><ellipse cx="18" cy="-3" rx="6" ry="8" transform="rotate(24 18 -3)"/></g>`;
const awning = (x, y, w, colour, n = 7, tall = 34) => {
  const top = w / n, wide = (w + 16) / n;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = x + i * top, b = x - 8 + i * wide;
    s += `<path d="M${a} ${y}H${a + top}L${b + wide} ${y + tall}q0 ${tall * .34} -${wide / 2} ${tall * .34}q-${wide / 2} 0 -${wide / 2} -${tall * .34}Z" fill="${i % 2 ? CREAM : colour}"/>`;
  }
  return s + rs(`M${x} ${y}H${x + w}L${x + w} ${y + 8}H${x}Z`, INK, 'opacity=".16"');
};
const door = (x, y, w, foot, grad, arch = true) => {
  const r = arch ? w / 2 : 10;
  const d = `M${x} ${foot}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${foot}Z`;
  return `<path d="${d}" fill="${CREAM}" stroke="${CREAM}" stroke-width="12" stroke-linejoin="round"/><path d="${d}" fill="url(#v-${grad})"/>
<rect x="${x + w * .22}" y="${y + r * .55}" width="${w * .56}" height="${w * .56}" rx="${w * .28}" fill="#ffe9a8" stroke="${CREAM}" stroke-width="4"/>
<circle cx="${x + w * .82}" cy="${foot - (foot - y) * .36}" r="4.5" fill="#ffd45e"/>${I(x - 10, foot - 7, w + 20, 13, 6, '#e8c9a6')}`;
};
const display = (x, y, w, h, inside) => `${I(x, y, w, h, 12, 'url(#v-glass)', `stroke="${CREAM}" stroke-width="10"`)}
<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${inside}<path d="M${x + 8} ${y + 4}h24l-${h * .34} ${h}h-10z" fill="#fff" opacity=".35"/></svg>
${I(x - 8, y + h - 2, w + 16, 12, 5, CREAM)}`;
const walls = (x, y, w, foot, grad, boards = true) => `${rs(`M${x} ${y}H${x + w}V${foot}H${x}Z`, `url(#v-${grad})`)}
${boards ? `<g stroke="${INK}" stroke-width="2" opacity=".12">${Array.from({ length: Math.floor((foot - y) / 26) }, (_, i) => `<path d="M${x} ${y + 24 + i * 26}H${x + w}"/>`).join('')}</g>` : ''}
${rs(`M${x} ${foot - 10}H${x + w}V${foot}H${x}Z`, INK, 'opacity=".14"')}`;
// flat shop roof with a round picture sign on top
const parapet = (x, y, w, grad, icon) => `${I(x - 12, y, w + 24, 34, 11, `url(#v-${grad})`)}${I(x - 12, y + 4, w + 24, 7, 3, '#fff', 'opacity=".4"')}${icon || ''}`;
const badge = (x, y, r, ring, inner) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}" stroke="${ring}" stroke-width="5"/>${inner}`;

// a friend's house: one roof colour each, and the friend waves from the window
const ROOF = { luna: ['#7bb4ea', '#d4ebff', '#4a7fbc', 'door'], miso: ['#e8ad55', '#ffe3ae', '#b57b2c', 'door'], taro: ['#a98bd4', '#e3d4f8', '#7a5cab', 'doorY'],
  peach: ['#f2a079', '#ffd6c0', '#c46c46', 'doorB'], mint: ['#63c3a2', '#c8f0e1', '#368a70', 'door'], gold: ['#f2c14e', '#ffeaa8', '#bb8a1c', 'doorT'] };
const RESIDENT = { luna: ['bunny', true, ['d-lilac', 'c-bow']], miso: ['orange', false, ['hoodie']], taro: ['shihtzu', true, ['d-peach', 'c-flower']],
  peach: ['corgi', false, ['t-sky']], mint: ['koala', true, ['d-mint']], gold: ['hamster', false, ['t-pink']] };
const friendHouse = name => () => {
  const [fill, hi, line, dr] = ROOF[name], [coat, girl, wear] = RESIDENT[name];
  return `${shade(162, 299, 144)}${I(224, 30, 34, 72, 5, '#e08a78')}${I(218, 24, 46, 14, 6, '#fff3e4')}
${walls(46, 140, 232, 299, 'wallL')}${rs('M46 146H278V168Q162 178 46 168Z', INK, 'opacity=".2"')}
${is(name, 'M18 148L148 24Q162 12 176 24L306 148Q312 164 294 164H30Q12 164 18 148Z', 0, 330, 14, 166, fill, hi, line)}
<path d="M20 152L148 28Q162 16 176 28L304 152" fill="none" stroke="${CREAM}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="162" cy="66" r="19" fill="#ffe9a8" stroke="${CREAM}" stroke-width="7"/><path d="M162 48V84M144 66H180" stroke="${CREAM}" stroke-width="4"/>
${cs(68, 178, 100, 90, CREAM, face(coat, girl, wear, 12, name === 'miso' || name === 'mint'), S[coat].paw)}${os(64, 279, 108)}
${door(202, 196, 56, 297, dr)}${bush(30, 280, .34, 1)}${bush(296, 282, .32, 2)}`;
};

const ART = {
  // the very house of the cover, with the pet of the player at the window
  home: (pet) => {
    const p = pet || { coat: 'calico', src: face('calico', true, ['d-cherry', 'c-bow'], 14) };
    return `${shade(259, 524, 240)}<g transform="translate(51.6 -9.6) scale(.92)">${I(334, 40, 46, 80, 6, '#e08a78')}${I(326, 30, 62, 18, 8, '#fff3e4')}
${walls(40, 268, 372, 580, 'wallL')}${rs('M40 268H412V292Q226 304 40 292Z', '#8a5a48', 'opacity=".22"')}
${is('home', 'M8 262L78 92Q84 78 100 78H352Q368 78 374 92L444 262Q446 274 432 274H20Q6 274 8 262Z', 0, 450, 78, 280, '#6fa5ec', '#cfe4ff', '#3f6fc0')}
${rs('M14 262H438Q446 262 444 270Q442 280 430 280H22Q10 280 8 270Q6 262 14 262Z', CREAM)}
<path d="M144 250V178L226 112L308 178V250Z" fill="url(#v-wallL)"/><path d="M126 190L226 106L326 190" fill="none" stroke="${CREAM}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="226" cy="204" r="31" fill="#ffe9a8" stroke="${CREAM}" stroke-width="10"/><path d="M226 175V233M197 204H255" stroke="${CREAM}" stroke-width="7"/>
${cs(68, 318, 104, 118, CREAM, p.src, S[p.coat].paw)}${os(62, 452, 116)}
${cs(282, 318, 104, 118, CREAM, goods.plant, 'none')}${os(276, 452, 116)}
<path d="M178 580V462Q178 408 226 408Q274 408 274 462V580Z" fill="${CREAM}" stroke="${CREAM}" stroke-width="16"/><path d="M178 580V462Q178 408 226 408Q274 408 274 462V580Z" fill="url(#v-door)"/>
<path d="M202 580V430M226 580V414M250 580V430" stroke="#b03a5e" stroke-width="3" opacity=".5"/><circle cx="226" cy="462" r="19" fill="#ffe9a8" stroke="${CREAM}" stroke-width="7"/>
${paw(226, 462, 14)}<circle cx="260" cy="512" r="6" fill="#ffd45e"/>${I(156, 574, 140, 18, 8, '#e8c9a6')}</g>${bush(52, 500, .6, 1)}${bush(466, 502, .6, 2)}`;
  },

  // pet supplies: the shop of the cover, with its goods in the window
  mart: () => `${shade(162, 299, 148)}${walls(30, 66, 264, 299, 'wallR', false)}
<g fill="#eab08e" opacity=".55">${[[44, 100], [236, 92], [140, 130], [250, 130], [52, 140]].map(([x, y]) => I(x, y, 26, 11, 4, '#eab08e') + I(x + 12, y + 14, 22, 11, 4, '#eab08e')).join('')}</g>
${parapet(30, 52, 264, 'teal', badge(162, 46, 34, '#1f8d79', paw(162, 46, 30)))}
${awning(36, 150, 252, '#35b79b')}
${display(44, 200, 156, 88, `${I(44, 246, 156, 7, 2, '#d9a06c')}${item('supplies', 50, 202, 46)}${item('ball', 100, 212, 34)}${item('duck', 134, 208, 38)}${item('present', 170, 213, 32)}${item('dish-kibble', 56, 252, 40)}${item('basket', 102, 250, 40)}${item('ball', 150, 258, 28)}`)}
${door(222, 204, 58, 297, 'door2', false)}${bush(24, 284, .3, 1)}`,

  // apartment: a pet at every window
  flats: () => {
    const win = (x, y, coat, girl, wear, yaw, happy) => cs(x, y, 62, 58, CREAM, face(coat, girl, wear, yaw, happy), S[coat].paw);
    return `${shade(181, 335, 170)}${walls(36, 44, 290, 335, 'wallR', false)}
${parapet(36, 28, 290, 'rose')}
${win(56, 104, 'husky', false, ['h-sky'], 12)}${win(150, 104, 'pig', true, ['d-daisy', 'c-flower'], 0, true)}${win(244, 104, 'bear', false, ['hoodie'], -12, true)}
${rs('M36 179H326V187H36Z', CREAM)}
${win(56, 195, 'bunny', true, ['tee', 'c-bow2'], 14)}${win(150, 195, 'panda', false, ['t-sky'], 0, true)}${win(244, 195, 'tuxedo', true, ['d-berry'], -14)}
${rs('M36 268H326V275H36Z', CREAM)}
${cs(52, 288, 70, 34, CREAM, goods.plant, 'none', false)}${cs(240, 288, 70, 34, CREAM, goods.present, 'none', false)}
${door(153, 282, 56, 333, 'doorB')}${bush(34, 318, .36, 1)}${bush(330, 318, .36, 2)}`;
  },

  // furniture shop
  shop: () => `${shade(162, 299, 148)}${walls(30, 66, 264, 299, 'wallM')}
${parapet(30, 52, 264, 'lilac', badge(162, 46, 34, '#8a63c0', `<g fill="#a883d8">${I(143, 32, 38, 22, 8, '#a883d8')}${I(137, 44, 50, 16, 7, '#8a63c0')}${I(141, 58, 6, 8, 2, '#8a63c0')}${I(177, 58, 6, 8, 2, '#8a63c0')}</g>`))}
${awning(36, 150, 252, '#a883d8')}
${display(44, 200, 156, 88, `${I(44, 272, 156, 18, 2, '#e3b98c')}${item('dresser', 48, 206, 76)}${item('grand-mirror', 118, 206, 70)}${item('plant', 170, 236, 38)}`)}
${door(222, 204, 58, 297, 'doorT', false)}${bush(24, 284, .3, 1)}`,

  // fruit stall with its seller
  market: () => {
    const fruit = (x, y, c) => `<circle cx="${x}" cy="${y}" r="12" fill="${c}"/><circle cx="${x - 4}" cy="${y - 4}" r="3.5" fill="#fff" opacity=".6"/>`;
    return `${shade(162, 299, 146)}${I(44, 70, 12, 220, 5, 'url(#v-wood)')}${I(268, 70, 12, 220, 5, 'url(#v-wood)')}
${I(56, 90, 212, 140, 6, 'url(#v-wallL)')}
${who(162, 296, 136, body('fox', true, ['d-sunny', 'sunhat'], 'wave', 0, true))}
${parapet(36, 42, 252, 'sun', badge(162, 38, 32, '#2e8a68', `<circle cx="162" cy="43" r="15" fill="#3fae84"/><path d="M162 29q2 -12 14 -12q-2 12 -14 12" fill="#6fca6a"/>`))}
${awning(40, 116, 244, '#f2a93a')}
${I(30, 246, 264, 52, 9, 'url(#v-wood)')}<g stroke="#7a4a2a" stroke-width="2" opacity=".4"><path d="M30 272H294M110 254V296M214 254V296"/></g>
${[0, 1, 2, 3].map(i => { const x = 50 + i * 68, c = ['#e8545c', '#f59a35', '#7cc04f', '#9a6ac8'][i]; return fruit(x, 242, c) + fruit(x + 22, 242, c) + fruit(x + 11, 224, c); }).join('')}
${I(24, 248, 276, 14, 6, '#e3aa72')}`;
  },

  // café: the pet baker at the window
  cafe: () => `${shade(199, 370, 182)}${walls(48, 96, 300, 370, 'wallP')}
${parapet(48, 80, 300, 'rose', badge(199, 58, 38, '#cf4a74', `<path d="M180 50h34v10q0 18 -17 18t-17 -18z" fill="#f0668c"/><path d="M214 54q14 0 12 9t-14 8" fill="none" stroke="#f0668c" stroke-width="5"/><path d="M190 42q-6 -8 2 -14M204 42q-6 -8 2 -14" fill="none" stroke="#f0668c" stroke-width="4" stroke-linecap="round"/>`))}
${awning(54, 182, 288, '#f07a9c', 9)}
${cs(66, 244, 100, 92, CREAM, face('calico', true, ['d-candy', 'beret'], 14, true), S.calico.paw)}${os(62, 348, 108)}
${door(186, 246, 62, 368, 'wood' )}
${display(268, 246, 66, 90, `${I(268, 294, 66, 6, 2, '#d9a06c')}${[[286, 284, '#ff9dbd'], [316, 284, '#ffd45e'], [286, 326, '#c9a6ee'], [316, 326, '#8fd8c2']].map(([x, y, c]) => `<path d="M${x - 11} ${y - 4}h22l-4 14h-14z" fill="#e3aa72"/><path d="M${x - 14} ${y - 3}q0 -17 14 -17t14 17z" fill="${c}"/><circle cx="${x}" cy="${y - 20}" r="4" fill="#e8545c"/>`).join('')}`)}
${bush(36, 354, .38, 1)}${bush(364, 354, .38, 2)}`,

  // games tent with players inside
  games: () => `${shade(199, 370, 182)}<path d="M199 60V22" stroke="#8a5a48" stroke-width="6"/><path d="M202 22h38l-10 12l10 12h-38z" fill="#35b79b"/>
<path d="M62 196H336L350 370H48Z" fill="url(#v-wallP)"/>${[0, 1, 2, 3].map(i => `<path d="M${74 + i * 70} 196h35l4 174h-40z" fill="#f07a9c" opacity=".75"/>`).join('')}
<path d="M128 370Q134 250 199 214Q264 250 270 370Z" fill="url(#v-room)" stroke="${CREAM}" stroke-width="9" stroke-linejoin="round"/>
${who(168, 364, 122, body('elephant', false, ['t-sky', 'sh-tan', 'k-blue'], 'balloon', 14))}
<circle cx="132" cy="236" r="17" fill="#ff8fb5"/><circle cx="154" cy="220" r="17" fill="#7cc8f7"/><circle cx="160" cy="248" r="16" fill="#ffd45e"/><path d="M132 253L150 300M154 237L152 298M160 264L154 300" stroke="${CREAM}" stroke-width="2" fill="none"/>
${who(234, 366, 108, body('duck', true, ['d-sunny'], 'hop', -14, true))}
<path d="M199 58Q150 150 40 188H358Q248 150 199 58Z" fill="url(#v-rose)"/>${[0, 1, 2, 3].map(i => `<path d="M199 58L${72 + i * 80} 188h34z" fill="${CREAM}" opacity=".9"/>`).join('')}
${awning(46, 186, 306, '#f07a9c', 9, 20)}<circle cx="199" cy="58" r="10" fill="#ffd45e"/>
${item('ball', 56, 326, 46)}${item('present', 298, 320, 52)}${item('duck', 330, 344, 34)}`,

  // spa: somebody is in the bubbles
  spa: () => {
    const bub = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".85" stroke="#bfe4f5" stroke-width="2"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .22}" fill="#fff"/>`;
    return `${shade(166, 320, 152)}${walls(34, 74, 264, 320, 'wallV')}
${parapet(34, 58, 264, 'lilac', badge(166, 48, 34, '#8a63c0', bub(156, 52, 14) + bub(178, 42, 11) + bub(176, 64, 8)))}
${awning(40, 148, 252, '#c98ad0')}
${display(50, 198, 160, 108, `<rect x="50" y="198" width="160" height="108" fill="url(#v-wallB)"/>${who(128, 306, 112, body('white', true, ['c-bow'], 'stand', 0, true))}
<path d="M66 258H194Q190 304 164 304H96Q70 304 66 258Z" fill="#fffdf7" stroke="#d9b8a0" stroke-width="4"/>${I(60, 250, 140, 13, 6, '#fffdf7', 'stroke="#d9b8a0" stroke-width="3"')}
${bub(78, 248, 13)}${bub(98, 243, 16)}${bub(122, 250, 12)}${bub(160, 246, 15)}${bub(182, 250, 11)}${bub(188, 222, 8)}${bub(68, 220, 6)}${item('duck', 140, 222, 34)}`)}
${door(230, 208, 56, 318, 'door2')}${bush(26, 306, .3, 1)}`;
  },

  // glass house of the garden with the gardener inside
  garden: () => {
    const flower = (x, y, c, r = 11) => `<path d="M${x} ${y}v26" stroke="#5da653" stroke-width="4"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + Math.cos(a * Math.PI / 180) * r * .7}" cy="${y + Math.sin(a * Math.PI / 180) * r * .7}" r="${r * .55}" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .4}" fill="#ffd45e"/>`;
    const pot = (x, y, c) => `${flower(x - 12, y - 40, c)}${flower(x + 12, y - 34, c, 10)}${flower(x, y - 54, c, 12)}<path d="M${x - 24} ${y - 16}h48l-8 30h-32z" fill="#d98a5a"/>${I(x - 28, y - 22, 56, 11, 4, '#e8a06c')}`;
    return `${shade(260, 447, 240)}
<path d="M52 208L259 62L466 208V440H52Z" fill="url(#v-glass)"/>
<path d="M52 208L259 62L466 208Z" fill="#bfeadb" opacity=".65"/>
${[110, 170, 230, 290, 350, 410].map((x, i) => flower(x, 366 + i % 2 * 16, ['#ff8fb0', '#b48be0', '#ffcf5a'][i % 3], 15)).join('')}
${who(352, 438, 170, body('bunny', true, ['d-mint', 'sunhat'], 'wave', -12, true))}
<g stroke="${CREAM}" stroke-width="8" fill="none" stroke-linejoin="round"><path d="M52 440V208L259 62L466 208V440"/><path d="M52 208H466M121 208V440M397 208V440M155 135V208M259 62V208M363 135V208"/></g>
<path d="M40 214L259 58L478 214" fill="none" stroke="#35b79b" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><circle cx="259" cy="54" r="14" fill="#ffd45e"/>
${door(178, 290, 100, 440, 'doorT')}${I(40, 432, 438, 18, 8, '#e8c9a6')}
${pot(70, 440, '#ffcf5a')}${pot(440, 440, '#b48be0')}${pot(134, 448, '#ff8fb0')}`;
  },
};
for (const n of Object.keys(ROOF)) ART[n] = friendHouse(n);

// sheet box of each picture: x, y, width, height (from the map)
const BOX = { home: [0, 0, 519, 536], garden: [844, 0, 519, 459], games: [0, 538, 399, 382], cafe: [401, 538, 399, 382], flats: [0, 922, 362, 347], spa: [364, 922, 332, 332],
  shop: [1029, 922, 324, 311], market: [0, 1271, 324, 311], mart: [326, 1271, 324, 311], luna: [652, 1271, 324, 311], miso: [978, 1271, 324, 311],
  taro: [0, 1584, 324, 311], peach: [326, 1584, 324, 311], mint: [652, 1584, 324, 311], gold: [978, 1584, 324, 311] };

const draw = async (name, pet) => {
  await load(['plant', 'supplies', 'ball', 'duck', 'present', 'dish-kibble', 'basket', 'dresser', 'grand-mirror']);
  const [, , w, h] = BOX[name];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs()}${ART[name](pet)}</svg>`;
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(img, 0, 0);
  return c;
};
window.CoziArt = { BOX, draw, face };
})();
