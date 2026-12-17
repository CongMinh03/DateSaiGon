// Regenerate with pnpm exec tsx scripts/draw-activities.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import taxonomy from '../prisma/data/activities.json' with { type: 'json' };
const ink = '#51243e',
  cream = '#fff9e8',
  pink = '#ff7298',
  red = '#ed4863',
  gold = '#ffbe44',
  mint = '#73d6af',
  teal = '#37998d',
  blue = '#8cd9f5',
  lilac = '#ba9afa',
  brown = '#b86d49',
  white = '#fff';
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('');
function group(content: string, x = 0, y = 0, scale = 1, angle = 0) {
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ') rotate(' +
    angle +
    ') scale(' +
    scale +
    ')">' +
    content +
    '</g>'
  );
}
function path(d: string, fill = 'none', width = 5, stroke = ink) {
  return (
    '<path d="' +
    d +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '"/>'
  );
}
function oval(
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  width = 5,
  stroke = ink,
) {
  return (
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    rx +
    '" ry="' +
    ry +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '"/>'
  );
}
function dot(x: number, y: number, r: number, fill: string, width = 5) {
  return oval(x, y, r, r, fill, width);
}
function box(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  width = 5,
) {
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    fill +
    '" stroke-width="' +
    width +
    '"/>'
  );
}
const face = group(
  oval(-36, 7, 11, 6, '#ff7793', 0) +
    oval(36, 7, 11, 6, '#ff7793', 0) +
    oval(-23, -3, 5, 8, ink, 0) +
    oval(23, -3, 5, 8, ink, 0) +
    path('M-8 2Q0 15 8 2', 'none', 4),
);
const heart = path('M0 39C-92-14-27-69 0-29C27-69 92-14 0 39Z', pink);
const sparkle = path('M0-24Q2-3 19 0Q2 3 0 24Q-2 3-19 0Q-2-3 0-24Z', gold, 3);
const leaf =
  path('M0 0Q-64-10-51-61Q4-53 0 0', mint) +
  path('M0 0L-32-36', 'none', 3, teal);
const flower =
  repeat(6, (i) => group(oval(0, -27, 16, 22, cream, 4), 0, 0, 1, i * 60)) +
  dot(0, 0, 18, gold, 4);
const shine = path('M-49-21Q-41-41-20-45', 'none', 8, white);
const sun = dot(0, 0, 61, gold) + shine + face;
const ribbon =
  path('M0 0Q-68-50-51 15Q-47 40 0 0Q68-49 51 15Q47 40 0 0', pink) +
  dot(0, 0, 12, red);
function buddy(bear: boolean) {
  const fur = bear ? '#ffd19c' : '#ffe4ef';
  return (
    (bear
      ? dot(-44, -42, 24, fur) + dot(44, -42, 24, fur)
      : box(-43, -106, 32, 87, 17, fur) +
        box(11, -106, 32, 87, 17, fur) +
        box(-34, -93, 14, 55, 7, pink, 0) +
        box(20, -93, 14, 55, 7, pink, 0)) +
    oval(0, 0, 70, 59, fur) +
    group(face, 0, 6, 1.14) +
    (bear
      ? path('M-49-46Q-24-103 40-55L64-39Q26-46-49-46', blue)
      : group(ribbon, 38, -46, 0.52, 20))
  );
}
const bunny = buddy(false),
  bear = buddy(true);
const steam = repeat(3, (i) =>
  path('M' + (i * 31 - 33) + ' -65q12 -12 1 -23t3 -22', 'none', 7, white),
);
const saucer = oval(0, 65, 105, 19, cream);
function mug(drink: string) {
  return (
    steam +
    saucer +
    oval(73, 0, 34, 36, gold) +
    oval(77, -1, 15, 17, cream) +
    path('M-81-37H81V-9Q81 67 0 67Q-81 67-81-9Z', cream) +
    oval(0, -36, 81, 23, '#ffddb2') +
    oval(0, -34, 68, 15, drink, 0) +
    group(heart, 0, -35, 0.29) +
    group(face, 0, 17) +
    path('M-59-6l4 19', 'none', 6, '#ffc0a6')
  );
}
function drink(color: string, boba = false) {
  return (
    group(box(-7, -114, 14, 95, 4, pink), 20, 1, 1, 15) +
    path('M-65-54L-50 81Q0 94 50 81L65-54Z', color) +
    path('M-60-36Q-20-9 11-34T60-37L63-60H-63Z', cream, 0) +
    box(-73, -65, 146, 20, 10, cream) +
    group(face, 0, 5) +
    path('M-48-22l5 43', 'none', 7, white) +
    (boba
      ? repeat(9, (i) =>
          dot((i % 5) * 19 - 38 + (i > 4 ? 9 : 0), i < 5 ? 69 : 49, 8, ink, 0),
        )
      : group(heart, 0, 49, 0.3))
  );
}
const bread =
  path(
    'M-91 22Q-95-6-58-7Q-45-59 0-37Q44-64 56-7Q99-13 88 31Q50 4 0 37Q-58 4-91 22Z',
    gold,
  ) + path('M-58-7L-41 14M-24-37L-13 14M26-37L13 14M56-7L41 14');
const egg = oval(0, 0, 37, 30, cream, 4) + dot(0, 0, 17, gold, 3);
const sushi =
  box(-70, -5, 140, 57, 26, cream) +
  box(-83, -41, 166, 49, 20, '#ff8969') +
  repeat(4, (i) =>
    path('M' + (i * 35 - 44) + ' -36l-19 38', 'none', 7, '#ffe3b2'),
  ) +
  group(face, 0, 30, 0.8);
const bowl =
  steam +
  path('M-97-20Q-84 77 0 77Q84 77 97-20Z', pink) +
  oval(0, -20, 97, 33, cream) +
  oval(0, -17, 85, 24, '#f39746', 0) +
  group(leaf, 4, -14, 0.8) +
  group(egg, 38, -24, 0.9, -15) +
  path('M-63-16q4-28 11 0t12 0t12 0t12 0', 'none', 6, '#fff1a4') +
  path('M-73 10Q0 38 73 10', 'none', 5, cream) +
  group(face, 0, 41, 0.86) +
  path('M26-6L105-83M35-3L118-66');
const burger =
  box(-85, 30, 170, 40, 20, gold) +
  box(-91, 8, 182, 36, 18, brown) +
  path('M-89 2L-32 32L-3 15L41 28L92 0Z', gold) +
  box(-94, -13, 188, 28, 14, mint) +
  path('M-86-9Q-83-83 0-83Q83-83 86-9Z', gold) +
  repeat(5, (i) =>
    oval(i * 24 - 48, -69 + Math.abs(i - 2) * 7, 5, 3, cream, 0),
  ) +
  group(face, 0, -35);
const pizza =
  dot(0, 0, 87, '#df9140') +
  dot(0, 0, 74, '#ffdf71') +
  repeat(8, (i) => group(dot(0, -53, 13, red, 3), 0, 0, 1, 45 * i)) +
  group(face, 0, 0, 0.81);
const basket =
  box(-83, -39, 166, 104, 18, '#eda258') +
  oval(0, -36, 83, 25, '#ffcd87') +
  path('M-80 36H80M-80 48H80', 'none', 4, brown) +
  group(face, 0, 11);
const dumpling =
  path('M-53 18Q-56-19-14-34Q0-63 14-34Q56-19 53 18Q0 54-53 18Z', cream) +
  path('M-16-33L-33-11M-6-33L-10-4M10-34L18-10');
const cake =
  box(-73, -31, 146, 93, 14, '#ffc47c') +
  box(-73, 20, 146, 17, 4, pink, 0) +
  path(
    'M-73-41Q0-67 73-41Q100-15 58-6Q40 18 28-9Q0 4-21-9Q-48 21-54-5Q-93-1-73-41',
    cream,
  ) +
  dot(0, -61, 22, red) +
  group(leaf, 3, -73, 0.53) +
  group(face, 0, 18);
const book =
  path('M0-43Q-33-74-90-52V61Q-42 46 0 74Q40 46 90 61V-52Q38-73 0-43Z', lilac) +
  path('M0-52Q-44-81-79-65V44Q-32 35 0 62Q32 35 79 44V-65Q44-81 0-52Z', cream) +
  path('M0-52V58M17-26l43-8M17-4l43-8M17 18l43-8', 'none', 4) +
  group(heart, -39, -11, 0.53);
const gift =
  box(-72, -42, 144, 116, 12, pink) +
  box(-83, -56, 166, 33, 9, '#ffa5b7') +
  box(-12, -56, 24, 130, 3, gold) +
  group(ribbon, 0, -65, 1.13) +
  group(face, 0, 18);
const bag =
  path('M-36-36V-58a36 36 0 0 1 72 0V-36', 'none', 11) +
  path('M-70-44H70L82 74H-82Z', '#ff95ae') +
  dot(-36, -28, 6, cream, 2) +
  dot(36, -28, 6, cream, 2) +
  group(face, 0, 15);
const shirt =
  path(
    'M-31-69L-104-33L-79 15L-54 0V77H54V0L79 15L104-33L31-69Q0-23-31-69',
    mint,
  ) + group(heart, 0, 4, 0.6);
const camera =
  box(-60, -78, 56, 26, 7, gold) +
  box(-96, -57, 192, 132, 26, pink) +
  box(-95, -27, 190, 48, 6, cream) +
  dot(0, 11, 55, cream) +
  dot(0, 11, 40, '#66548c') +
  dot(-12, -5, 11, white, 0) +
  dot(14, 24, 6, blue, 0) +
  dot(66, -40, 8, gold, 3);
const photo =
  box(-73, -86, 146, 177, 7, cream) +
  box(-61, -74, 122, 121, 4, blue, 3) +
  group(bunny, 0, 3, 0.7) +
  group(heart, 0, 68, 0.28);
const film =
  box(-39, -103, 78, 206, 7, cream) +
  repeat(
    3,
    (i) =>
      box(-30, i * 63 - 93, 60, 55, 4, [pink, blue, mint][i], 2) +
      group(i === 1 ? bunny : bear, 0, i * 63 - 62, 0.32),
  );
const note = path(
  'M-33 33V-52L57-75V27Q32 67 8 42Q-6 6 39 7V-40L-14-27V45Q-55 86-70 53Q-78 25-33 33Z',
  pink,
);
const mic = group(
  box(-22, -31, 44, 131, 19, lilac) +
    dot(0, -47, 54, cream) +
    path(
      'M-50-48H50M-45-25H45M-45-69H45M0-99V4M-22-92V0M22-92V0',
      'none',
      4,
      '#bc8da1',
    ) +
    box(-10, 28, 20, 40, 9, pink),
  0,
  0,
  1,
  32,
);
const guitar = group(
  path(
    'M-22-24Q-65-30-50 12C-125 81-5 134 21 62Q80 48 34 10L80-70L53-85L5-11Z',
    gold,
  ) +
    dot(-14, 33, 23, brown) +
    path('M-10 32L67-81', 'none', 7) +
    box(44, -94, 52, 35, 8, brown),
  0,
  0,
  0.92,
  -12,
);

const moon =
  path('M31-79A84 84 0 1 0 81 34Q-40 35 31-79Z', gold) +
  group(sparkle, 43, -26, 1.3);
const cocktail =
  path('M-86-55H86L0 33Z', pink) +
  path('M0 33V84M-45 84H45', 'none', 9) +
  dot(59, -57, 27, gold) +
  group(face, 0, -33, 0.78);
const beer =
  oval(55, 0, 43, 54, cream) +
  oval(59, 0, 20, 30, gold) +
  box(-62, -59, 124, 134, 18, gold) +
  path(
    'M-62-39Q-94-78-46-85Q-34-120-2-93Q42-111 54-77Q88-52 64-32Q27-37 41-7Q30 12 17-30Z',
    cream,
  ) +
  group(face, -3, 17);
const game =
  path(
    'M-77-58Q-44-68-25-46H25Q44-68 77-58Q105-39 110 46Q98 91 46 29H-46Q-98 91-110 46Q-105-39-77-58Z',
    lilac,
  ) +
  path('M-72-14H-34M-53-33V5', 'none', 12) +
  dot(41, -8, 11, gold, 4) +
  dot(69, -27, 11, pink, 4);
const dice =
  box(-65, -65, 130, 130, 24, cream) +
  repeat(5, (i) =>
    dot([0, -36, -36, 36, 36][i], [0, -36, 36, 36, -36][i], 12, red, 0),
  );
const pin =
  path(
    'M-17-40C-56-127 56-127 17-40Q15-11 34 23Q51 66 28 86H-28Q-51 66-34 23Q-15-11-17-40Z',
    cream,
  ) + path('M-15-33H15M-20-14H20', 'none', 11, red);
const bowling =
  dot(0, 0, 75, lilac) +
  dot(-27, -33, 9, ink) +
  dot(7, -43, 9, ink) +
  dot(-3, -13, 9, ink) +
  group(face, 0, 30);
const vr =
  box(-79, -66, 158, 113, 46, '#7b6aa2') +
  box(-103, -48, 206, 112, 36, cream) +
  box(-87, -32, 174, 78, 23, '#674e80') +
  path('M-64 2L-40-13M-45 15L-17-3', 'none', 8, blue) +
  group(heart, 43, 4, 0.5);
const lock =
  box(-46, -92, 92, 133, 46, gold) +
  box(-27, -74, 54, 88, 27, cream) +
  box(-74, -21, 148, 107, 21, pink) +
  dot(0, 20, 18, ink) +
  box(-7, 20, 14, 40, 5, ink);
const ghost =
  path('M-72 72V-12A72 72 0 0 1 72-12V72L41 48L14 72L-13 48L-41 72Z', cream) +
  group(face, 0, -12, 1.4);
const fish =
  path('M53 0L106-49V49Z', pink) +
  oval(-10, 0, 85, 62, gold) +
  path('M-49-48Q-11 0-49 48M-12-58Q25 0-12 58', 'none', 15, cream) +
  dot(-63, -9, 7, ink) +
  group(heart, 28, 7, 0.46);
const wheel =
  path('M-52 100L0-6L52 100Z', blue) +
  dot(0, -16, 71, 'none') +
  repeat(8, (i) =>
    group(
      path('M0 0V-71') + dot(0, -71, 16, i % 2 ? pink : gold),
      0,
      -16,
      1,
      i * 45,
    ),
  ) +
  dot(0, -16, 25, cream);
const ticket =
  path('M-94-53H94V-20Q59 0 94 20V53H-94V20Q-59 0-94-20Z', gold) +
  group(heart, 0, 0, 0.82);
const popcorn =
  repeat(9, (i) =>
    dot(
      (i % 5) * 34 - 68 + (i > 4 ? 17 : 0),
      i > 4 ? -72 : -43,
      23,
      i % 2 ? cream : gold,
      4,
    ),
  ) +
  path('M-86-38H86L62 87H-62Z', cream) +
  repeat(4, (i) =>
    path(
      'M' + (i * 43 - 66) + ' -33l' + (15 - 10 * i) + ' 115',
      'none',
      17,
      red,
    ),
  ) +
  oval(0, 17, 52, 34, gold) +
  group(face, 0, 16, 0.9);
const plant =
  group(leaf, -3, -4, 1.16) +
  group(leaf, 0, -2, 1.35, 45) +
  group(leaf, 4, -3, 1.18, 90) +
  path('M-60-6L-45 74H45L60-6Z', '#fa967e') +
  box(-68, -19, 136, 28, 8, cream) +
  group(face, 0, 36, 0.86);
const flowers =
  group(leaf, 2, -8, 1.42, -19) +
  group(leaf, 1, -4, 1.34, 102) +
  group(flower, 0, -72) +
  group(flower, -55, -36, 0.86) +
  group(flower, 55, -36, 0.86) +
  path('M-58-8H58L19 86H-19Z', pink) +
  group(ribbon, 0, 46, 0.76);
const tree =
  box(-12, -4, 24, 91, 6, brown) +
  path('M0-98L-60-14H-35L-86 44H86L35-14H60Z', mint) +
  group(face, 0, 6);
const tent =
  path('M-105 71L-22-70H45L110 71Z', gold) +
  path('M-105 71L-22-70L58 71Z', pink) +
  path('M-70 71L-22-11L23 71Z', cream) +
  path('M-34-91L-9-48M-11-91L-37-45', 'none', 7);
const house =
  box(-78, -37, 156, 121, 8, cream) +
  path('M-99-19L0-96L99-19L80-4L0-58L-80-4Z', red) +
  box(-25, 9, 50, 75, 21, mint) +
  dot(10, 50, 4, ink) +
  group(heart, 0, -19, 0.45);
const bed =
  box(-85, -69, 170, 119, 25, '#db9159') +
  box(-71, -44, 142, 66, 20, cream) +
  box(-94, -6, 188, 80, 17, blue) +
  box(-94, -9, 188, 25, 10, cream) +
  group(face, 0, 45);
const boat =
  box(-60, -64, 120, 92, 18, cream) +
  box(-47, -50, 94, 38, 9, blue) +
  path('M-108 0H108L71 61H-71Z', pink) +
  group(face, 0, 28) +
  path('M-100 73q25-19 50 0t50 0t50 0t50 0', 'none', 10, teal);
const car =
  box(-67, -60, 134, 99, 32, pink) +
  box(-46, -46, 92, 48, 15, blue) +
  box(-105, -7, 210, 69, 26, gold) +
  dot(-61, 58, 26, ink) +
  dot(61, 58, 26, ink) +
  dot(-61, 58, 11, cream) +
  dot(61, 58, 11, cream) +
  group(face, 0, 25);
const train =
  box(-72, -88, 144, 157, 31, blue) +
  box(-56, -71, 112, 70, 13, cream) +
  path('M-39 71L-56 94M39 71L56 94', 'none', 13) +
  dot(-49, 34, 12, gold) +
  dot(49, 34, 12, gold) +
  group(face, 0, 31, 0.8);
const bike =
  dot(-63, 36, 46, cream) +
  dot(63, 36, 46, cream) +
  path(
    'M-63 36L-32-25L0 36H-63L46-24L63 36L34-58H58M-32-25H46M-32-25L-43-49H-59',
    'none',
    8,
    teal,
  );
const kite =
  path('M0-94L72-34L0 50L-72-34Z', gold) +
  path('M0-94V50L72-34H-72Z', pink) +
  path('M0 50C43 56-16 90 42 93') +
  group(ribbon, 16, 69, 0.43);
const paddle = group(
  box(-9, -100, 18, 200, 8, brown) + box(-29, 45, 58, 70, 13, gold),
  0,
  0,
  0.91,
  38,
);
const ring =
  dot(0, 0, 79, 'none', 26) +
  oval(0, 0, 79, 79, 'none', 17, gold) +
  group(sparkle, 52, -54, 1.3);
const gem =
  path('M-86-25L-49-69H49L86-25L0 74Z', blue) +
  path('M-85-25H85M-50-69L-33-25L0 74L32-25L48-69M-33-25L0-69L32-25') +
  group(sparkle, 63, -62);
const art =
  box(-92, -71, 184, 142, 6, brown) +
  box(-80, -59, 160, 118, 1, '#ffd8ae', 3) +
  dot(29, -23, 23, gold, 3) +
  path('M-78 15L-30-29L23 18L53-7L78 11V57H-78Z', mint, 4) +
  path('M-76 41Q-20 4 76 41V55H-76Z', teal, 0);
const museum =
  repeat(4, (i) => box(i * 45 - 78, -31, 21, 92, 4, cream)) +
  path('M-98-31L0-92L98-31Z', gold) +
  dot(0, -54, 12, cream, 3) +
  box(-96, 55, 192, 24, 5, cream);
const palette =
  path(
    'M-26 76C-139 53-88-103 30-77Q110-61 85 4C72 47-7-10-5 50Q-3 77-26 76',
    cream,
  ) +
  repeat(4, (i) =>
    dot(
      [-55, -34, 4, 43][i],
      [20, -27, -47, -34][i],
      14,
      [pink, blue, gold, mint][i],
      3,
    ),
  ) +
  group(
    box(-7, -49, 14, 122, 6, brown) +
      path('M-10-40Q-36-69 0-94Q29-52 10-40Z', pink),
    44,
    24,
    1,
    39,
  );
const vase =
  path(
    'M-42-72H42Q25-42 59-13Q91 39 49 78H-49Q-91 39-59-13Q-25-42-42-72Z',
    '#f09b72',
  ) +
  oval(0, -71, 44, 10, brown) +
  path('M-62 0Q0 17 62 0M-52 60Q0 73 52 60', 'none', 7, cream) +
  group(face, 0, 33);
const yarn =
  dot(0, 0, 76, pink) +
  path(
    'M-69-14Q-20-27-22-69M-74 7Q-1-12-4-73M-71 25Q34-45 71-13M-53 50Q-5 0 73 6M-33 65Q21 13 70 34M23 53Q60 105 106 54',
    'none',
    6,
    '#b53863',
  ) +
  group(heart, 0, 0, 0.62);
const candle =
  box(-57, -13, 114, 99, 12, '#ffaac4') +
  oval(0, -14, 57, 16, cream) +
  path('M0-16V-46M0-34Q-45-46 0-103Q45-46 0-34', gold) +
  group(face, 0, 41);
const bottle =
  box(-30, -96, 60, 55, 8, gold) +
  box(-43, -62, 86, 18, 6, cream) +
  box(-68, -42, 136, 125, 31, pink) +
  box(-52, -17, 104, 75, 14, cream) +
  group(flower, 0, 19, 0.66);
const nail =
  box(-22, -101, 44, 99, 9, ink) +
  box(-49, -20, 98, 100, 21, pink) +
  group(heart, 0, 29, 0.65) +
  path('M-31 0v20', 'none', 8, cream);
const hot =
  steam +
  box(-91, -36, 182, 110, 33, '#f7b075') +
  oval(0, -34, 91, 28, blue) +
  group(face, 0, 27);
const towel =
  repeat(
    3,
    (i) =>
      box(-79, 34 - i * 46, 158, 46, 23, [cream, mint, cream][i]) +
      dot(53, 57 - i * 46, 14, blue, 3),
  ) + group(flower, -44, -58, 0.7);
const ball =
  dot(0, 0, 72, gold) +
  path('M-65-29Q0-3 65-29M-65 29Q0 3 65 29', 'none', 7, cream) +
  group(face);
const racket = group(
  box(-10, 9, 20, 102, 8, pink) +
    oval(0, -35, 54, 65, mint) +
    repeat(5, (i) =>
      path(
        'M' + (-32 + i * 16) + '-81v92M-43 ' + (-67 + i * 16) + 'h86',
        'none',
        3,
        cream,
      ),
    ),
  0,
  0,
  1,
  30,
);
const gym =
  box(-83, -13, 166, 26, 11, cream) +
  box(-98, -44, 34, 88, 11, lilac) +
  box(-72, -62, 36, 124, 10, pink) +
  box(64, -44, 34, 88, 11, lilac) +
  box(36, -62, 36, 124, 10, pink);
const target =
  dot(0, 0, 81, red) +
  dot(0, 0, 58, cream) +
  dot(0, 0, 35, red) +
  dot(0, 0, 14, cream) +
  path('M0 0L91-91M67-68V-94M67-68H98', 'none', 8);
const boot =
  path('M-67-76H21L29-7Q89-6 87 44H-70Z', pink) +
  path('M-17-53H20M-17-34H20M-16-15H25', 'none', 7, cream) +
  box(-76, 39, 169, 21, 10, cream);
const skate = boot + dot(-46, 74, 17, gold) + dot(53, 74, 17, gold);
const ice = boot + path('M-46 64V85M48 64V85M-72 86H64Q88 86 91 72', 'none', 8);
const pool =
  dot(0, 0, 80, '#565177') +
  dot(0, 0, 49, cream) +
  dot(0, -17, 14, cream, 8) +
  dot(0, 15, 17, cream, 8);
const mountain =
  path('M-103 71L-7-90L98 71Z', teal) +
  path('M-46-24L-7-90L37-24L11-35L-5-14L-26-36Z', cream) +
  group(face, 0, 28);
const hat =
  oval(0, 29, 106, 32, gold) +
  path('M-64 24Q-57-108 46-48Q63-29 64 24Q0 41-64 24', gold) +
  path('M-60 9Q0 25 60 9', 'none', 14, pink) +
  group(flower, 48, 10, 0.45);

const props = {
  boot,
  banhmi: group(
    box(-107, -9, 214, 65, 31, gold) +
      box(-103, -15, 206, 45, 21, mint) +
      box(-94, -21, 188, 35, 16, red) +
      box(-107, -66, 214, 62, 31, gold) +
      repeat(4, (i) =>
        path('M' + (i * 43 - 53) + '-60l-15 26', 'none', 9, cream),
      ) +
      group(face, 0, 38, 0.8),
    0,
    0,
    1,
    -28,
  ),
  rice:
    oval(0, 9, 108, 77, cream) +
    oval(0, 8, 93, 62, '#ffd694', 3) +
    oval(-35, -2, 51, 48, white, 3) +
    group(
      box(-40, -42, 80, 89, 26, brown) +
        repeat(3, (i) => path('M-25 ' + (i * 19 - 20) + 'h50', 'none', 6, ink)),
      41,
      8,
      0.97,
      20,
    ) +
    group(egg, -30, -14, 1.02) +
    repeat(3, (i) => dot(-42 + i * 24, 39, 14, mint, 3)),
  sandwich:
    group(leaf, 55, -12, 1.05, 80) +
    box(-88, -21, 176, 42, 20, mint) +
    box(-92, -60, 184, 54, 25, gold) +
    box(-92, 7, 184, 51, 25, gold) +
    group(face, 0, 30),
  poolFloat:
    oval(0, 0, 76, 76, 'none', 43) +
    oval(0, 0, 76, 76, 'none', 34, pink) +
    repeat(4, (i) =>
      group(path('M-20-73Q0-78 20-73', 'none', 32, cream), 0, 0, 1, i * 90),
    ),
  wall:
    box(-80, -93, 160, 186, 13, cream) +
    repeat(4, (i) =>
      group(
        box(-60, -14, 44, 28, 13, i % 2 ? lilac : gold) +
          box(19, -10, 35, 26, 11, i % 2 ? mint : pink),
        0,
        -62 + 42 * i,
        1,
        i % 2 ? 10 : -9,
      ),
    ),
  rug:
    box(-96, -86, 192, 172, 30, pink) +
    box(-80, -71, 160, 142, 23, '#ffa3be', 3) +
    group(flower, 0, 0, 1.27),
  clay:
    oval(0, 47, 93, 27, '#e19367') +
    oval(0, 39, 93, 26, cream) +
    oval(0, -20, 69, 28, '#edb48f') +
    path('M-69-20Q-62 47 0 47Q62 47 69-20Q0 30-69-20Z', brown),
  sun,
  moon,
  heart,
  flower,
  leaf,
  bunny,
  bear,
  bread,
  egg,
  sushi,
  bowl,
  burger,
  pizza,
  basket,
  dumpling,
  cake,
  book,
  gift,
  bag,
  shirt,
  camera,
  photo,
  film,
  note,
  mic,
  guitar,
  cocktail,
  beer,
  game,
  dice,
  pin,
  bowling,
  vr,
  lock,
  ghost,
  fish,
  wheel,
  ticket,
  popcorn,
  plant,
  flowers,
  tree,
  tent,
  house,
  bed,
  boat,
  car,
  train,
  bike,
  kite,
  paddle,
  ring,
  gem,
  art,
  museum,
  palette,
  vase,
  yarn,
  candle,
  bottle,
  nail,
  hot,
  towel,
  ball,
  racket,
  gym,
  target,
  skate,
  ice,
  pool,
  mountain,
  hat,
  coffee: mug(brown),
  matcha: mug('#8abc61'),
  tea: drink('#f3b672', true),
  iced: drink('#b9794d'),
  juice: drink('#ffac61'),
  dimsum:
    steam +
    basket +
    group(dumpling, -37, -51, 0.77) +
    group(dumpling, 35, -55, 0.8),
  bbq: group(
    path('M0-113V111', 'none', 8, brown) +
      repeat(4, (i) =>
        box(-36, i * 40 - 81, 72, 39, 10, [red, mint, brown, gold][i]),
      ),
    0,
    0,
    0.92,
    28,
  ),
  pot: bowl + box(-110, -16, 29, 21, 8, cream) + box(81, -16, 29, 21, 8, cream),
  paddleboard: group(
    oval(0, 0, 33, 116, cream) +
      box(-18, -70, 36, 140, 16, blue) +
      group(heart, 0, 0, 0.34),
    0,
    0,
    1,
    32,
  ),
  tag: group(
    box(-53, -72, 106, 144, 12, pink) +
      dot(0, -47, 12, cream) +
      group(heart, 0, 20, 0.85),
    0,
    0,
    1,
    24,
  ),
  pair:
    group(bunny, -41, 7, 0.77, -9) +
    group(bear, 42, 7, 0.77, 10) +
    group(heart, 18, -75, 0.49),
  charms:
    repeat(12, (i) =>
      group(dot(0, -68, 17, [pink, blue, gold, mint][i % 4]), 0, 0, 1, i * 30),
    ) + group(heart, 0, 62, 0.78),
  rings: group(ring, -30, 0, 0.74, -20) + group(ring, 32, 8, 0.7, 10),
  booth:
    box(-71, -95, 142, 192, 16, pink) +
    box(-59, -79, 118, 34, 8, cream) +
    dot(0, -62, 9, ink) +
    box(-59, -31, 84, 128, 6, lilac) +
    path('M-38-25V90M-17-25V90M4-25V90', 'none', 6, '#8654ad') +
    dot(49, 6, 11, gold),
  mat: group(
    box(-90, -36, 180, 96, 40, lilac) +
      oval(52, 12, 41, 48, pink) +
      dot(52, 12, 22, cream) +
      group(heart, -25, 13, 0.5),
    0,
    0,
    1,
    -20,
  ),
  shuttle:
    path('M-64-79L-33 47H33L64-79Z', cream) +
    path('M-24-79L-12 47M24-79L12 47') +
    box(-36, 40, 72, 47, 23, blue),
  billiards: pool + path('M-90 64L85-98', 'none', 9, brown),
};
type Prop = keyof typeof props;
type Trio = [Prop, Prop, Prop];
// Center, left and right objects form a small still life.
const sets: Record<string, Trio> = {
  'an-local': ['bowl', 'juice', 'egg'],
  'an-vat': ['bbq', 'tea', 'dumpling'],
  buffet: ['pot', 'bbq', 'sushi'],
  'o-au': ['pizza', 'cocktail', 'bread'],
  'o-han': ['bbq', 'bowl', 'egg'],
  'o-nhat': ['sushi', 'bowl', 'matcha'],
  'o-thai': ['bowl', 'leaf', 'juice'],
  'o-trung': ['dimsum', 'bowl', 'dumpling'],
  'fast-food': ['burger', 'juice', 'pizza'],
  'fine-dining': ['cocktail', 'candle', 'flowers'],
  'food-tour': ['bike', 'bread', 'bowl'],
  'lau-nuong': ['pot', 'bbq', 'beer'],
  'cafe-24-7': ['iced', 'moon', 'sun'],
  'cafe-acoustic': ['coffee', 'guitar', 'note'],
  'cafe-check-in': ['iced', 'camera', 'flower'],
  'cafe-chill': ['coffee', 'plant', 'bread'],
  'cafe-concept': ['coffee', 'art', 'bunny'],
  'cafe-rooftop': ['iced', 'moon', 'plant'],
  'cafe-sach': ['book', 'coffee', 'plant'],
  'cafe-san-vuon': ['coffee', 'tree', 'flowers'],
  'cafe-thu-cung': ['bunny', 'plant', 'coffee'],
  matcha: ['matcha', 'leaf', 'cake'],
  'tra-chieu': ['cake', 'flowers', 'matcha'],
  'tra-sua': ['tea', 'bear', 'heart'],
  'cafe-4': ['coffee', 'bread', 'heart'],
  'cafe-2': ['book', 'plant', 'coffee'],
  'cafe-1': ['iced', 'tree', 'plant'],
  'cafe-3': ['coffee', 'moon', 'boat'],
  acoustic: ['guitar', 'beer', 'note'],
  'an-dem': ['bowl', 'moon', 'bbq'],
  'cho-dem': ['bbq', 'bag', 'juice'],
  'cocktail-bar': ['cocktail', 'moon', 'heart'],
  concert: ['mic', 'note', 'ticket'],
  'dao-pho-dem': ['moon', 'house', 'pair'],
  'jazz-bar': ['note', 'mic', 'cocktail'],
  'live-music': ['mic', 'guitar', 'note'],
  pub: ['beer', 'note', 'pizza'],
  'rooftop-bar': ['cocktail', 'house', 'moon'],
  speakeasy: ['cocktail', 'lock', 'candle'],
  'chup-anh-concept': ['camera', 'flower', 'art'],
  'chup-anh-couple': ['pair', 'camera', 'photo'],
  'chup-anh-film': ['camera', 'film', 'photo'],
  'chup-anh-ngoai-canh': ['camera', 'tree', 'sun'],
  'chup-anh-studio': ['camera', 'art', 'plant'],
  'photo-walk': ['camera', 'bike', 'hat'],
  photobooth: ['booth', 'camera', 'film'],
  'self-photo': ['photo', 'camera', 'heart'],
  arcade: ['game', 'ticket', 'dice'],
  'board-game': ['dice', 'game', 'bear'],
  bowling: ['bowling', 'pin', 'pin'],
  'choi-vr': ['vr', 'game', 'heart'],
  'cong-vien-giai-tri': ['wheel', 'popcorn', 'ticket'],
  'escape-room': ['lock', 'book', 'ghost'],
  'gap-gau-bong': ['bear', 'gift', 'bunny'],
  'go-kart': ['car', 'target', 'ticket'],
  karaoke: ['mic', 'note', 'beer'],
  'nha-ma': ['ghost', 'house', 'moon'],
  'thuy-cung': ['fish', 'plant', 'fish'],
  'xem-phim': ['popcorn', 'ticket', 'juice'],
  'blind-box': ['gift', 'bear', 'bunny'],
  'i-mall': ['bag', 'house', 'gift'],
  'flea-market': ['hat', 'bag', 'shirt'],
  'hoi-cho': ['bag', 'wheel', 'bbq'],
  'local-brand': ['shirt', 'tag', 'bag'],
  'mua-do-couple': ['shirt', 'shirt', 'heart'],
  'mua-phu-kien': ['charms', 'bag', 'gem'],
  shopping: ['bag', 'hat', 'tag'],
  'thrift-shop': ['shirt', 'hat', 'tag'],
  'window-shopping': ['bag', 'shirt', 'hat'],
  camping: ['tent', 'tree', 'moon'],
  'cheo-sup': ['paddleboard', 'paddle', 'sun'],
  'dao-pho': ['pair', 'house', 'tree'],
  'ap-xe': ['bike', 'tree', 'sun'],
  'i-metro': ['train', 'ticket', 'plant'],
  'i-nong-trai': ['house', 'tree', 'bunny'],
  'i-waterbus': ['boat', 'ticket', 'sun'],
  'ngam-hoang-hon': ['sun', 'mountain', 'pair'],
  picnic: ['basket', 'bread', 'juice'],
  'so-thu': ['bear', 'tree', 'bunny'],
  'tha-dieu': ['kite', 'tree', 'bunny'],
  trekking: ['mountain', 'tree', 'hat'],
  airbnb: ['house', 'plant', 'bag'],
  'can-ho-view-dep': ['bed', 'house', 'sun'],
  glamping: ['tent', 'candle', 'bed'],
  homestay: ['house', 'flowers', 'coffee'],
  'hotel-date': ['bed', 'moon', 'heart'],
  'nghi-duong-cuoi-tuan': ['bed', 'hat', 'cocktail'],
  resort: ['house', 'sun', 'cocktail'],
  villa: ['house', 'tree', 'flowers'],
  'ban-cung': ['target', 'tree', 'heart'],
  bida: ['billiards', 'pool', 'ball'],
  'boi-loi': ['poolFloat', 'fish', 'sun'],
  'bong-ban': ['racket', 'racket', 'ball'],
  'cau-long': ['racket', 'tree', 'shuttle'],
  'hoc-nhay': ['pair', 'note', 'note'],
  'leo-nui-trong-nha': ['wall', 'boot', 'juice'],
  pickleball: ['racket', 'ball', 'juice'],
  'tap-gym': ['gym', 'bottle', 'towel'],
  tennis: ['racket', 'ball', 'tree'],
  'truot-bang': ['ice', 'moon', 'heart'],
  'truot-patin': ['skate', 'note', 'sun'],
  'goi-dau-duong-sinh': ['bottle', 'towel', 'leaf'],
  jjimjilbang: ['hot', 'towel', 'egg'],
  'lam-nail': ['nail', 'nail', 'flower'],
  massage: ['towel', 'candle', 'plant'],
  onsen: ['hot', 'mountain', 'flower'],
  pilates: ['ball', 'mat', 'plant'],
  skincare: ['bottle', 'flower', 'towel'],
  'spa-couple': ['towel', 'pair', 'candle'],
  'xong-hoi': ['hot', 'leaf', 'towel'],
  yoga: ['mat', 'plant', 'flower'],
  'art-date': ['palette', 'art', 'pair'],
  'bao-tang': ['museum', 'vase', 'book'],
  gallery: ['art', 'plant', 'vase'],
  'nha-sach': ['book', 'plant', 'book'],
  'nhac-kich': ['note', 'ticket', 'mic'],
  'pho-sach': ['book', 'tree', 'house'],
  'tham-quan-di-tich': ['museum', 'tree', 'sun'],
  'tham-quan-kien-truc': ['museum', 'house', 'camera'],
  'trien-lam': ['art', 'vase', 'ticket'],
  'xem-kich': ['ticket', 'note', 'pair'],
  'tham-quan-di-san': ['museum', 'book', 'tree'],
  'cam-hoa': ['flowers', 'vase', 'leaf'],
  'lam-banh': ['cake', 'bread', 'egg'],
  'lam-charm': ['charms', 'gem', 'gift'],
  'lam-do-handmade': ['yarn', 'gift', 'charms'],
  'lam-gom': ['vase', 'plant', 'clay'],
  'lam-nen-thom': ['candle', 'flowers', 'bottle'],
  'lam-nhan-doi': ['rings', 'gift', 'gem'],
  'lam-nuoc-hoa': ['bottle', 'flowers', 'leaf'],
  'moc-len': ['yarn', 'bunny', 'flower'],
  'to-tuong': ['bear', 'palette', 'bunny'],
  tufting: ['rug', 'yarn', 'yarn'],
  've-tranh': ['palette', 'art', 'plant'],
};

const extras: Record<string, Trio> = {
  'coffee-iced': ['iced', 'bread', 'plant'],
  'coffee-book': ['book', 'coffee', 'cake'],
  'coffee-pastry': ['bread', 'iced', 'flower'],
  'coffee-break': ['coffee', 'cake', 'bear'],
  'coffee-garden': ['iced', 'flowers', 'book'],
  'street-rice': ['rice', 'juice', 'bbq'],
  'street-grill': ['bbq', 'beer', 'bowl'],
  'street-noodles': ['bowl', 'dumpling', 'egg'],
  'street-pizza': ['pizza', 'juice', 'leaf'],
  'street-buns': ['dimsum', 'tea', 'leaf'],
  'street-fish': ['fish', 'bowl', 'leaf'],
  'street-bread': ['banhmi', 'egg', 'iced'],
  'street-veggie': ['sandwich', 'leaf', 'plant'],
  'bed-flower': ['bed', 'flowers', 'plant'],
  'bed-sun': ['bed', 'coffee', 'sun'],
  'bed-night': ['bed', 'candle', 'moon'],
  'tea-berry': ['tea', 'cake', 'flower'],
  'tea-milk': ['tea', 'bunny', 'bread'],
  burgers: ['burger', 'juice', 'bbq'],
  grill: ['bbq', 'pot', 'juice'],
  'photo-pink': ['booth', 'film', 'heart'],
  'photo-bear': ['booth', 'bear', 'photo'],
  'photo-pair': ['booth', 'pair', 'camera'],
};
const colors = [
  ['#ffb99a', '#ffe6ad', '#ef8d72'],
  ['#ffd0dc', '#ffefd5', '#ef9cb5'],
  ['#a1d9fa', '#d8f4fe', '#73bcdc'],
  ['#c6b3ff', '#ffe2ed', '#aa92df'],
  ['#9bdfce', '#f3f4c1', '#6dbdb0'],
  ['#ffc38d', '#fff0bd', '#eda069'],
];
function scene(key: string, items: Trio, title: string, night: boolean) {
  const seed = Array.from(key).reduce(
    (n, ch) => (n * 31 + ch.charCodeAt(0)) % 997,
    0,
  );
  const [sky, light, table] = night
    ? ['#665391', '#bd90dd', '#8965b5']
    : colors[seed % colors.length];
  const [main, left, right] = items;
  const dots = repeat(11, (i) => oval(52 + i * 71, 399, 5, 3, cream, 0));
  const art = (
    item: Prop,
    x: number,
    y: number,
    size: number,
    angle: number,
  ) => {
    if (!props[item]) throw Error('Unknown prop ' + item);
    return (
      oval(x, y + size * 85, 98 * size, 15 * size, '#74264425', 0) +
      group(props[item], x, y, size, angle)
    );
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
 <title>${title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</title>
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${light}"/></linearGradient>
 <pattern id="check" width="76" height="76" patternUnits="userSpaceOnUse"><path d="M0 19H76M19 0V76" stroke="#fff" stroke-opacity=".15" stroke-width="38"/></pattern>
 </defs>
 ${box(0, 0, 800, 500, 0, 'url(#sky)', 0)}
 ${oval(400, 304, 266, 261, '#fff9ee44', 0)}
 ${path('M0 300Q400 268 800 300V500H0Z', table, 0)}
 ${box(0, 300, 800, 200, 0, 'url(#check)', 0)}
 ${oval(400, 343, 304, 53, '#fff7e174', 0)}
 ${dots}
 ${group(sparkle, 131, 157, 1.25, -8) + group(sparkle, 658, 133, 1.1, 7) + group(heart, 538, 91, 0.48, 14) + group(heart, 257, 118, 0.35, -17) + group(sparkle, 605, 373, 0.8, 9)}
 ${art(left, 198, 265, 0.91, -12) + art(right, 602, 262, 0.94, 12) + art(main, 400, 222, 1.54, (seed % 9) - 4)}
 </svg>`;
}
const dir = 'public/illustrations/dates';
mkdirSync(dir, { recursive: true });
for (const category of taxonomy) {
  for (const activity of category.activities) {
    const slug = activity.slug;
    const key = slug.startsWith('cafe-')
      ? slug
      : slug.replace(category.slug + '-', '');
    if (!Object.hasOwn(sets, key)) throw Error('Missing ' + slug);
    writeFileSync(
      dir + '/' + slug + '.svg',
      scene(slug, sets[key], activity.name, category.slug === 'chill-ve-dem'),
    );
  }
}
for (const [key, items] of Object.entries(extras))
  writeFileSync(
    dir + '/' + key + '.svg',
    scene(key, items, 'Hẹn đâu đây?', key === 'bed-night'),
  );
