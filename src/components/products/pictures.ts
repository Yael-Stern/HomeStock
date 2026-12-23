import { starterProducts } from '@/domain/starterCatalog';

/**
 * Drawings for the picture library, on a 400 by 440 canvas. Objects stand on the bottom edge,
 * because on the page the picture itself stands on a shelf.
 */
const WALNUT = '#5a3d2b';
const PAPER = '#fdf9f1';
const GRAIN = '#d9b66c';
const COCOA = '#7d5539';
const OLIVE = '#8c9358';
const CREAM = '#f3e6c8';
const CLAY = '#bd7449';
const TOMATO = '#b5482f';

const label = (text: string, y: number, color = WALNUT, size = 50) =>
  `<text x="200" y="${y}" text-anchor="middle" direction="rtl" font-family="David, 'Frank Ruehl', 'Times New Roman', serif" font-weight="700" font-size="${size}" fill="${color}">${text}</text>`;
const shine = (x: number, y: number, height: number) =>
  `<rect x="${x}" y="${y}" width="12" height="${height}" rx="6" fill="#fff" opacity=".28"/>`;
const at = (x: number, y: number, drawing: string, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`;

const bag = (color: string, text: string, ink = WALNUT) =>
  `<path d="M112 140h176l16 300H96z" fill="${color}"/><path d="M112 140h176l3 36H109z" fill="#000" opacity=".12"/><path d="M106 118l15 12 15-12 15 12 15-12 15 12 15-12 15 12 15-12 15 12 15-12 15 12 13-12v26H106z" fill="${color}"/><rect x="122" y="228" width="156" height="104" rx="4" fill="${PAPER}"/>${label(text, 296, ink)}`;
const box = (color: string, text: string, ink = WALNUT) =>
  `<path d="M110 120h180v320H110z" fill="${color}"/><path d="M290 120l30-18v320l-30 18z" fill="${color}"/><path d="M290 120l30-18v320l-30 18z" fill="#000" opacity=".2"/><path d="M110 120l30-18h180l-30 18z" fill="#fff" opacity=".3"/><path d="M110 120l30-18h180l-30 18z" fill="${color}" opacity=".5"/><ellipse cx="200" cy="270" rx="76" ry="62" fill="${PAPER}"/>${label(text, 286, ink, 44)}`;
const can = (color: string, text: string) =>
  `<path d="M100 200h200v220q-100 40-200 0z" fill="${color}"/><path d="M100 214h200M100 404q100 36 200 0" stroke="#fff" stroke-opacity=".5" stroke-width="5" fill="none"/><ellipse cx="200" cy="200" rx="100" ry="24" fill="#d8d0c0"/><ellipse cx="200" cy="200" rx="82" ry="17" fill="#bdb29d"/><rect x="100" y="262" width="200" height="96" fill="${PAPER}"/>${label(text, 326)}`;
const jar = (fill: string, text: string, lid = COCOA) =>
  `<path d="M128 170h144q34 14 34 50v180q0 40-40 40H134q-40 0-40-40V220q0-36 34-50z" fill="${PAPER}"/><path d="M94 224h212v176q0 40-40 40H134q-40 0-40-40z" fill="${fill}"/><rect x="118" y="126" width="164" height="46" rx="8" fill="${lid}"/>${shine(270, 236, 170)}<rect x="122" y="276" width="156" height="92" rx="4" fill="${PAPER}"/>${label(text, 336, WALNUT, 41)}`;
const bottle = (color: string, text: string, cap = COCOA) =>
  `<path d="M168 120h64v62q0 22 26 40 30 20 30 56v124q0 38-38 38H150q-38 0-38-38V278q0-36 30-56 26-18 26-40z" fill="${color}"/><rect x="162" y="78" width="76" height="46" rx="8" fill="${cap}"/>${shine(258, 270, 130)}<rect x="112" y="290" width="176" height="90" fill="${PAPER}"/>${label(text, 350, WALNUT, 44)}`;
const tub = (color: string, text: string) =>
  `<path d="M96 270h208l-20 150q-2 20-22 20H138q-20 0-22-20z" fill="${PAPER}"/><path d="M103 320h194l-9 72H112z" fill="${color}"/><rect x="84" y="238" width="232" height="38" rx="10" fill="${color}"/>${label(text, 372, PAPER, 42)}`;

const leaf = `<path d="M0 0q34-40 76-22-22 42-76 22z" fill="${OLIVE}"/>`;
const tomato = `<circle r="72" fill="${TOMATO}"/><ellipse cx="-24" cy="-26" rx="18" ry="11" fill="#fff" opacity=".25" transform="rotate(-30 -24 -26)"/><path d="M0-62l14-20 6 18 24-2-16 16 12 18-24-8-16 18-16-18-24 8 12-18-16-16 24 2 6-18z" fill="${OLIVE}"/>`;
const cucumber = `<rect x="-150" y="-34" width="300" height="68" rx="34" fill="#6f7f3f"/><path d="M-120-10h70M-20 10h80M80-12h40" stroke="#a9b67a" stroke-width="7" stroke-linecap="round"/>`;
const carrot = `<path d="M-34 0q34-26 68 0L6 236q-6 14-12 0z" fill="#cf8240"/><path d="M-24 50h26M0 96h20M-14 142h18" stroke="#a9632b" stroke-width="6" stroke-linecap="round"/><path d="M0-6q-44-46-40-96 34 26 40 96 6-70 40-96 4 50-40 96z" fill="${OLIVE}"/>`;
const potato = `<path d="M-86 4q-6-62 60-66 98-8 112 56 2 62-76 64-90 4-96-54z" fill="#c39a63"/><path d="M-40-14h12M22-30h12M34 18h12M-16 26h12" stroke="#8f6a3c" stroke-width="7" stroke-linecap="round"/>`;
const onion = `<path d="M0-104q10 42 48 60 36 20 32 58-6 50-80 50t-80-50q-4-38 32-58 38-18 48-60z" fill="#c98f52"/><path d="M0-60q-40 50-20 118M0-60q40 50 20 118" fill="none" stroke="#9a6430" stroke-width="5"/>`;
const apple = `<path d="M0-50q60-34 82 18 14 66-44 108-20 12-38 2-18 10-38-2-58-42-44-108 22-52 82-18z" fill="${TOMATO}"/><path d="M0-48q0-28 14-44" stroke="${WALNUT}" stroke-width="8" fill="none" stroke-linecap="round"/>${at(8, -66, leaf, 0.8)}`;
const egg = `<path d="M0-54q38 6 40 58-2 40-40 40t-40-40q2-52 40-58z"/>`;
const sprig = `<ellipse rx="10" ry="26"/>`;

const drawings: Record<string, string> = {
  rice: bag(CREAM, 'אורז'),
  pasta: `<g stroke="${GRAIN}" stroke-width="11" stroke-linecap="round">${[-72, -54, -36, -18, 0, 18, 36, 54, 72].map((x) => `<path d="M${200 + x * 0.7} 440L${200 + x * 1.3} 110"/>`).join('')}</g><rect x="128" y="268" width="144" height="70" rx="6" fill="${CLAY}"/>${label('פסטה', 318, PAPER, 44)}`,
  couscous: bag(GRAIN, 'קוסקוס'),
  lentils: jar(CLAY, 'עדשים'),
  chickpeas: jar(GRAIN, 'חומוס'),
  oats: box(OLIVE, 'שיבולת'),
  cornflakes: box(GRAIN, 'דגנים'),
  flour: bag(PAPER, 'קמח', CLAY),
  sugar: bag('#dfc9a6', 'סוכר'),
  yeast: box(CREAM, 'שמרים'),
  cocoa: can(COCOA, 'קקאו'),
  'baking-powder': bag(CLAY, 'אפייה'),
  milk: `<path d="M120 190l40-70h80l40 70v250H120z" fill="${PAPER}"/><path d="M160 92h80v30h-80z" fill="${OLIVE}"/><path d="M120 190l40-70h80l40 70z" fill="#e6d8bd"/><path d="M120 330q40-34 80 0t80 0v110H120z" fill="${OLIVE}"/>${label('חלב', 290, WALNUT, 60)}`,
  eggs: `<g fill="#e3c39c" stroke="#c79f70" stroke-width="3">${at(118, 316, egg, 1.05)}${at(200, 308, egg, 1.15)}${at(282, 316, egg, 1.05)}</g><path d="M60 340h280l-16 84q-4 16-20 16H96q-16 0-20-16z" fill="#a8957a"/><path d="M76 350q40 40 82 0 42 40 84 0 42 40 82 0" fill="none" stroke="#8a785e" stroke-width="7"/>`,
  cottage: tub(OLIVE, 'קוטג׳'),
  'yellow-cheese': `<path d="M60 350L300 220q50 20 50 90v130H60z" fill="#e2b04c"/><path d="M60 350L300 220q50 20 50 90L60 350z" fill="#f0cd7c"/><g fill="#c48f2e"><circle cx="130" cy="394" r="20"/><circle cx="226" cy="372" r="26"/><circle cx="296" cy="404" r="16"/></g>`,
  yogurt: tub(CLAY, 'יוגורט'),
  butter: `<path d="M70 400h260v26q0 14-14 14H84q-14 0-14-14z" fill="${PAPER}"/><path d="M104 300h170l34 24v76H104z" fill="#ecc96f"/><path d="M104 300h170l34 24H138z" fill="#f7e2a4"/><path d="M196 324v76" stroke="#c99f3f" stroke-width="4"/>`,
  tomatoes: at(132, 366, tomato) + at(272, 366, tomato) + at(202, 258, tomato),
  cucumbers: at(200, 404, cucumber) + at(190, 338, cucumber, 0.95) + at(212, 274, cucumber, 0.9),
  carrots: at(130, 196, carrot) + at(270, 196, carrot) + at(200, 186, carrot, 1.05),
  potatoes: at(120, 378, potato) + at(284, 378, potato) + at(202, 276, potato),
  onions: at(124, 372, onion) + at(280, 372, onion) + at(202, 262, onion, 0.95),
  apples: at(124, 358, apple) + at(278, 358, apple) + at(202, 230, apple),
  bananas: `<path d="M96 200q-10 190 190 220 30 0 26-20Q180 350 150 190z" fill="#dfb443"/><path d="M150 190q20 150 168 190 24-4 16-22Q230 310 196 182z" fill="#efcd68"/><path d="M92 170l108-18-4 36-100 16z" fill="${WALNUT}"/>`,
  bread: `<path d="M50 440V320q-14-90 90-90h130q100 0 86 90v120z" fill="#b97f45"/><path d="M50 440V320q-14-90 60-90t62 90v120z" fill="#ecd0a0"/><path d="M50 440V320q-14-90 60-90t62 90v120z" fill="none" stroke="#9a6430" stroke-width="7"/><path d="M220 262l26 34M276 262l26 34" stroke="#ecd0a0" stroke-width="10" stroke-linecap="round"/>`,
  challah: `<g fill="#b87637" stroke="#8c5423" stroke-width="5">${[70, 130, 194, 258, 318].map((x, i) => `<ellipse cx="${x + 6}" cy="${[378, 352, 344, 352, 378][i]}" rx="58" ry="76" transform="rotate(${i % 2 ? 32 : -32} ${x + 6} 370)"/>`).join('')}</g><path d="M30 414q170 44 340 0v26H30z" fill="#8c5423"/><g fill="${CREAM}"><circle cx="110" cy="318" r="5"/><circle cx="160" cy="306" r="5"/><circle cx="206" cy="318" r="5"/><circle cx="246" cy="300" r="5"/><circle cx="292" cy="330" r="5"/><circle cx="182" cy="346" r="5"/></g>`,
  chicken: `<path d="M50 410h300q-8 30-40 30H90q-32 0-40-30z" fill="${PAPER}"/><path d="M84 410q-20-110 80-140 110-26 146 60 20 50 4 80z" fill="#c78a4c"/><path d="M262 348q60-40 74-90" stroke="#c78a4c" stroke-width="44" stroke-linecap="round"/><path d="M334 262l14-34" stroke="${CREAM}" stroke-width="18" stroke-linecap="round"/><path d="M130 330q40-40 90-30" fill="none" stroke="#e6b57c" stroke-width="10" stroke-linecap="round"/>`,
  fish: `<path d="M40 340q90-110 230-40l80-60q-14 96 0 190l-80-54q-140 76-230-36z" fill="#8f9d8c"/><path d="M40 340q90-110 230-40" fill="none" stroke="#66735f" stroke-width="8"/><circle cx="96" cy="330" r="11" fill="${WALNUT}"/><path d="M142 290q26 50 0 96M190 300q18 38 0 74M232 308q12 28 0 56" fill="none" stroke="#66735f" stroke-width="6"/>`,
  tuna: can('#6f8088', 'טונה'),
  corn: can(GRAIN, 'תירס'),
  'tomato-paste': can(TOMATO, 'רסק'),
  pickles: jar(OLIVE, 'חמוצים', '#8b7040'),
  oil: bottle('#e3bd55', 'שמן', CLAY),
  'olive-oil': bottle('#7a8143', 'שמן זית'),
  salt: box(CREAM, 'מלח'),
  paprika: jar(TOMATO, 'פפריקה'),
  ketchup: bottle(TOMATO, 'קטשופ', PAPER),
  tahini: tub('#c3a26a', 'טחינה'),
  honey: jar('#d6952f', 'דבש'),
  'grape-juice': bottle('#643244', 'ענבים', GRAIN),
  coffee: jar(COCOA, 'קפה', '#3f2a1c'),
  tea: box(CLAY, 'תה'),
  peas: bag(OLIVE, 'אפונה'),
  'dish-soap': bottle('#a9b67a', 'כלים', PAPER),
  laundry: box('#8fa3a3', 'כביסה'),
  'floor-cleaner': bottle('#8fa3a3', 'רצפה', OLIVE),
  bags: `<rect x="80" y="310" width="240" height="130" rx="20" fill="#4d4a42"/><ellipse cx="320" cy="375" rx="26" ry="65" fill="#6d695d"/><ellipse cx="320" cy="375" rx="9" ry="24" fill="#2f2c26"/><rect x="120" y="310" width="130" height="130" fill="${PAPER}"/>${label('שקיות', 390, WALNUT, 42)}`,
  'toilet-paper': `${[[120, 366], [280, 366], [200, 220]].map(([x = 0, y = 0]) => `<path d="M${x - 74} ${y - 56}h148v116q-74 28-148 0z" fill="${PAPER}"/><ellipse cx="${x}" cy="${y - 56}" rx="74" ry="24" fill="#efe4cf"/><ellipse cx="${x}" cy="${y - 56}" rx="24" ry="8" fill="${COCOA}"/><path d="M${x - 40} ${y - 6}v50M${x + 40} ${y - 6}v50" stroke="#ddceb2" stroke-width="4" stroke-dasharray="6 8"/>`).join('')}`,
  shampoo: bottle('#c9a27e', 'שמפו'),
  toothpaste: `<path d="M140 130h120l-18 250h-84z" fill="${PAPER}"/><path d="M136 108h128v26H136z" fill="#dccbaa"/><path d="M147 226h106l-6 86H153z" fill="#7f9a94"/><path d="M162 380h76v60h-76z" fill="${CLAY}"/>${label('שיניים', 282, PAPER, 34)}`,
  cups: `${[0, 1, 2, 3].map((i) => `<path d="M118 ${150 + i * 34}h164l-26 188H144z" fill="${i % 2 ? '#ead9b8' : PAPER}" stroke="#cdb78f" stroke-width="4"/>`).join('')}<rect x="110" y="136" width="180" height="20" rx="10" fill="#dcc79f"/>`,
  plates: `${[0, 1, 2, 3, 4].map((i) => `<path d="M50 ${414 - i * 26}q150 40 300 0l-22 18q-128 26-256 0z" fill="${i % 2 ? '#dfcba4' : PAPER}" stroke="#c5ae84" stroke-width="3"/>`).join('')}<ellipse cx="200" cy="304" rx="152" ry="34" fill="${PAPER}" stroke="#c5ae84" stroke-width="3"/><ellipse cx="200" cy="304" rx="98" ry="19" fill="none" stroke="#c5ae84" stroke-width="4"/>`,
  candles: `${[132, 268].map((x) => `<path d="M${x} 130q26 34 0 56-26-22 0-56z" fill="#e8a93c"/><path d="M${x} 154q11 16 0 28-11-12 0-28z" fill="#fff1c9"/><rect x="${x - 17}" y="194" width="34" height="116" fill="${PAPER}"/><path d="M${x - 28} 308h56l-10 34h-36z" fill="#b38a45"/><rect x="${x - 8}" y="340" width="16" height="66" fill="#b38a45"/><path d="M${x - 50} 440q4-36 50-36t50 36z" fill="#9a7435"/>`).join('')}`,
};

const backdrop = `<rect width="400" height="440" fill="#e6d6b9"/><circle cx="270" cy="150" r="130" fill="#f0e4cc"/><g fill="${OLIVE}" opacity=".28">${at(46, 160, sprig)}${at(66, 112, sprig)}</g>`;

export interface Picture {
  id: string;
  name: string;
  category: string;
  /** Shows the drawing directly, without a request. */
  url: string;
}

export const pictures: Picture[] = starterProducts.flatMap(({ id, name, category }) => {
  const drawing = drawings[id];
  if (!drawing) return [];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="440" viewBox="0 0 400 440">${backdrop}${drawing}</svg>`;
  return [{ id, name, category, url: `data:image/svg+xml,${encodeURIComponent(svg)}` }];
});

export const pictureById: ReadonlyMap<string, Picture> = new Map(pictures.map((p) => [p.id, p]));

/** Turns a drawing into an image file, so it is stored exactly like an uploaded photo. */
export async function pictureToFile({ id, url }: Picture): Promise<File> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 440;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => {
    // Browsers without WebP encoding produce PNG, which is accepted as well.
    canvas.toBlob(resolve, 'image/webp', 0.9);
  });
  if (!blob) throw new Error('The picture could not be created');
  return new File([blob], id, { type: blob.type });
}
