/* 별자리 자료
 * season  : 대표 계절 (저녁 하늘 기준)
 * ra, dec : 적경·적위 (도, J2000)
 * plx     : 연주 시차 (밀리각초, mas)
 * pmra    : 적경 방향 고유 운동 μα·cosδ (mas/년)
 * pmdec   : 적위 방향 고유 운동 μδ (mas/년)
 * rv      : 시선 속도 (km/s, +는 멀어짐)
 * vmag    : 겉보기 등급
 * 출처: Hipparcos 위성 관측 자료(2007 재처리)·SIMBAD 공개 자료를 바탕으로 한 근삿값.
 *       베텔게우스(약 168 pc)·데네브(약 800 pc)의 거리는 최근 연구값을 사용함.
 */
window.CONSTELLATIONS = {
  // ───────────── 봄 ─────────────
  dipper: {
    season: '봄', name: '북두칠성', sub: '큰곰자리의 일부',
    stars: [
      { ko: '두베',     en: 'Dubhe',  bayer: 'α UMa', ra: 165.9320, dec: 61.7510, plx: 26.54, pmra: -134.11, pmdec: -34.70, rv:  -9.4, vmag: 1.79, spec: 'K0', color: '#ffcf8f' },
      { ko: '메라크',   en: 'Merak',  bayer: 'β UMa', ra: 165.4603, dec: 56.3824, plx: 40.90, pmra:   81.43, pmdec:  33.49, rv: -12.0, vmag: 2.37, spec: 'A1', color: '#e6eeff' },
      { ko: '페크다',   en: 'Phecda', bayer: 'γ UMa', ra: 178.4577, dec: 53.6948, plx: 39.21, pmra:  107.68, pmdec:  11.01, rv: -12.6, vmag: 2.44, spec: 'A0', color: '#e2ebff' },
      { ko: '메그레즈', en: 'Megrez', bayer: 'δ UMa', ra: 183.8565, dec: 57.0326, plx: 40.05, pmra:  103.56, pmdec:   7.81, rv: -13.4, vmag: 3.31, spec: 'A3', color: '#eef2ff' },
      { ko: '알리오트', en: 'Alioth', bayer: 'ε UMa', ra: 193.5073, dec: 55.9598, plx: 39.51, pmra:  111.91, pmdec:  -8.24, rv:  -9.3, vmag: 1.77, spec: 'A1', color: '#e6eeff' },
      { ko: '미자르',   en: 'Mizar',  bayer: 'ζ UMa', ra: 200.9814, dec: 54.9254, plx: 38.01, pmra:  119.01, pmdec: -25.97, rv:  -6.3, vmag: 2.23, spec: 'A2', color: '#eaf0ff' },
      { ko: '알카이드', en: 'Alkaid', bayer: 'η UMa', ra: 206.8852, dec: 49.3133, plx: 31.38, pmra: -121.17, pmdec: -14.91, rv: -10.7, vmag: 1.86, spec: 'B3', color: '#c9dbff' },
    ],
    lines: [[6, 5], [5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 3]],
  },
  leo: {
    season: '봄', name: '사자자리', sub: '봄철 남쪽 하늘의 사자',
    stars: [
      { ko: '레굴루스',     en: 'Regulus',  bayer: 'α Leo', ra: 152.0930, dec: 11.9672, plx: 41.13, pmra: -248.73, pmdec:    5.59, rv:   5.9, vmag: 1.40, spec: 'B8', color: '#cddcff' },
      { ko: 'η(에타)',      en: 'eta Leo',  bayer: 'η Leo', ra: 151.8331, dec: 16.7627, plx:  2.56, pmra:   -1.94, pmdec:   -0.53, rv:   3.3, vmag: 3.48, spec: 'A0', color: '#e2ebff' },
      { ko: '알기에바',     en: 'Algieba',  bayer: 'γ Leo', ra: 154.9931, dec: 19.8415, plx: 25.96, pmra:  310.77, pmdec: -152.88, rv: -36.9, vmag: 2.08, spec: 'K0', color: '#ffd08f' },
      { ko: '아드하페라',   en: 'Adhafera', bayer: 'ζ Leo', ra: 154.1726, dec: 23.4173, plx: 12.56, pmra:   18.50, pmdec:   -7.80, rv: -15.6, vmag: 3.44, spec: 'F0', color: '#f6f6ff' },
      { ko: '라살라스',     en: 'Rasalas',  bayer: 'μ Leo', ra: 148.1909, dec: 26.0070, plx: 26.28, pmra: -217.80, pmdec:  -55.50, rv:  13.6, vmag: 3.88, spec: 'K2', color: '#ffc685' },
      { ko: 'ε(엡실론)',    en: 'eps Leo',  bayer: 'ε Leo', ra: 146.4628, dec: 23.7743, plx: 12.81, pmra:  -45.60, pmdec:   -8.80, rv:   4.8, vmag: 2.98, spec: 'G1', color: '#ffeccc' },
      { ko: '조스마',       en: 'Zosma',    bayer: 'δ Leo', ra: 168.5271, dec: 20.5237, plx: 55.82, pmra:  143.80, pmdec: -130.43, rv: -20.2, vmag: 2.56, spec: 'A4', color: '#eef2ff' },
      { ko: '케르탄',       en: 'Chertan',  bayer: 'θ Leo', ra: 168.5600, dec: 15.4296, plx: 19.56, pmra:  -60.31, pmdec:  -79.10, rv:   7.6, vmag: 3.33, spec: 'A2', color: '#eaf0ff' },
      { ko: '데네볼라',     en: 'Denebola', bayer: 'β Leo', ra: 177.2649, dec: 14.5721, plx: 90.91, pmra: -497.68, pmdec: -114.67, rv:  -0.2, vmag: 2.13, spec: 'A3', color: '#eef2ff' },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0], [6, 7]],
  },
  springTri: {
    season: '봄', name: '봄철 대삼각형', sub: '아크투루스·스피카·데네볼라',
    stars: [
      { ko: '아크투루스', en: 'Arcturus', bayer: 'α Boo', ra: 213.9153, dec:  19.1824, plx: 88.83, pmra: -1093.39, pmdec: -1999.40, rv: -5.2, vmag: -0.05, spec: 'K1', color: '#ffbf7a' },
      { ko: '스피카',     en: 'Spica',    bayer: 'α Vir', ra: 201.2983, dec: -11.1613, plx: 13.06, pmra:   -42.35, pmdec:   -30.67, rv:  1.0, vmag:  0.97, spec: 'B1', color: '#bdd2ff' },
      { ko: '데네볼라',   en: 'Denebola', bayer: 'β Leo', ra: 177.2649, dec:  14.5721, plx: 90.91, pmra:  -497.68, pmdec:  -114.67, rv: -0.2, vmag:  2.13, spec: 'A3', color: '#eef2ff' },
    ],
    lines: [[0, 1], [1, 2], [2, 0]],
  },

  // ───────────── 여름 ─────────────
  summerTri: {
    season: '여름', name: '여름철 대삼각형', sub: '베가·알타이르·데네브',
    stars: [
      { ko: '베가',     en: 'Vega',   bayer: 'α Lyr', ra: 279.2347, dec: 38.7837, plx: 130.23, pmra: 200.94, pmdec: 286.23, rv: -13.9, vmag: 0.03, spec: 'A0', color: '#dfe8ff' },
      { ko: '알타이르', en: 'Altair', bayer: 'α Aql', ra: 297.6958, dec:  8.8683, plx: 194.95, pmra: 536.23, pmdec: 385.29, rv: -26.1, vmag: 0.76, spec: 'A7', color: '#f3f4ff' },
      { ko: '데네브',   en: 'Deneb',  bayer: 'α Cyg', ra: 310.3580, dec: 45.2803, plx:   1.25, pmra:   2.01, pmdec:   1.85, rv:  -4.5, vmag: 1.25, spec: 'A2', color: '#eaf0ff' },
    ],
    lines: [[0, 1], [1, 2], [2, 0]],
  },
  cygnus: {
    season: '여름', name: '백조자리', sub: '은하수 위를 나는 백조 (북십자)',
    stars: [
      { ko: '데네브',    en: 'Deneb',   bayer: 'α Cyg', ra: 310.3580, dec: 45.2803, plx:  1.25, pmra:   2.01, pmdec:   1.85, rv:  -4.5, vmag: 1.25, spec: 'A2', color: '#eaf0ff' },
      { ko: '사드르',    en: 'Sadr',    bayer: 'γ Cyg', ra: 305.5571, dec: 40.2567, plx:  1.78, pmra:   2.43, pmdec:  -0.93, rv:  -7.5, vmag: 2.23, spec: 'F8', color: '#fff1d8' },
      { ko: '알비레오',  en: 'Albireo', bayer: 'β Cyg', ra: 292.6803, dec: 27.9597, plx:  7.51, pmra:  -7.09, pmdec:  -5.63, rv: -24.0, vmag: 3.05, spec: 'K3', color: '#ffc685' },
      { ko: 'δ(델타)',   en: 'del Cyg', bayer: 'δ Cyg', ra: 296.2437, dec: 45.1308, plx: 19.77, pmra:  43.20, pmdec:  48.40, rv: -20.0, vmag: 2.87, spec: 'B9', color: '#dbe6ff' },
      { ko: '기에나',    en: 'Gienah',  bayer: 'ε Cyg', ra: 311.5528, dec: 33.9703, plx: 44.86, pmra: 356.16, pmdec: 330.28, rv: -11.4, vmag: 2.48, spec: 'K0', color: '#ffd08f' },
    ],
    lines: [[0, 1], [1, 2], [3, 1], [1, 4]],
  },
  scorpius: {
    season: '여름', name: '전갈자리', sub: '여름철 남쪽 하늘의 S자 별자리',
    stars: [
      { ko: '아크라브',   en: 'Acrab',    bayer: 'β Sco', ra: 241.3593, dec: -19.8055, plx:  8.07, pmra:   -5.20, pmdec:  -24.04, rv:  -1.0, vmag: 2.62, spec: 'B1', color: '#c2d6ff' },
      { ko: '드슈바',     en: 'Dschubba', bayer: 'δ Sco', ra: 240.0833, dec: -22.6217, plx:  6.64, pmra:  -10.21, pmdec:  -35.41, rv:  -7.0, vmag: 2.32, spec: 'B0', color: '#bad0ff' },
      { ko: 'π(파이)',    en: 'pi Sco',   bayer: 'π Sco', ra: 239.7130, dec: -26.1141, plx:  5.57, pmra:  -11.40, pmdec:  -26.50, rv:  -3.0, vmag: 2.89, spec: 'B1', color: '#c2d6ff' },
      { ko: '알니야트',   en: 'Alniyat',  bayer: 'σ Sco', ra: 245.2971, dec: -25.5928, plx:  4.68, pmra:  -10.60, pmdec:  -16.20, rv:   0.0, vmag: 2.89, spec: 'B1', color: '#c2d6ff' },
      { ko: '안타레스',   en: 'Antares',  bayer: 'α Sco', ra: 247.3519, dec: -26.4320, plx:  5.89, pmra:  -12.11, pmdec:  -23.30, rv:  -3.4, vmag: 1.06, spec: 'M1', color: '#ff8f5a' },
      { ko: 'τ(타우)',    en: 'tau Sco',  bayer: 'τ Sco', ra: 248.9706, dec: -28.2160, plx:  6.88, pmra:   -9.90, pmdec:  -22.80, rv:   2.0, vmag: 2.82, spec: 'B0', color: '#bad0ff' },
      { ko: 'ε(엡실론)',  en: 'eps Sco',  bayer: 'ε Sco', ra: 252.5409, dec: -34.2932, plx: 49.85, pmra: -611.84, pmdec: -255.62, rv:  -2.8, vmag: 2.29, spec: 'K1', color: '#ffc987' },
      { ko: 'μ(뮤)',      en: 'mu Sco',   bayer: 'μ Sco', ra: 252.9676, dec: -38.0474, plx:  6.48, pmra:  -10.60, pmdec:  -21.90, rv: -25.0, vmag: 3.04, spec: 'B1', color: '#c2d6ff' },
      { ko: 'η(에타)',    en: 'eta Sco',  bayer: 'η Sco', ra: 258.0383, dec: -43.2392, plx: 44.39, pmra:   22.60, pmdec: -286.40, rv: -28.5, vmag: 3.32, spec: 'F2', color: '#fbf6ff' },
      { ko: '사르가스',   en: 'Sargas',   bayer: 'θ Sco', ra: 264.3297, dec: -42.9978, plx: 10.86, pmra:    6.10, pmdec:   -0.90, rv:   1.4, vmag: 1.86, spec: 'F1', color: '#f8f6ff' },
      { ko: 'κ(카파)',    en: 'kap Sco',  bayer: 'κ Sco', ra: 265.6220, dec: -39.0300, plx:  6.75, pmra:   -6.10, pmdec:  -25.60, rv: -14.0, vmag: 2.39, spec: 'B1', color: '#c2d6ff' },
      { ko: '샤울라',     en: 'Shaula',   bayer: 'λ Sco', ra: 263.4022, dec: -37.1038, plx:  5.71, pmra:   -8.53, pmdec:  -30.80, rv:  -3.0, vmag: 1.62, spec: 'B2', color: '#c3d6ff' },
    ],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]],
  },

  // ───────────── 가을 ─────────────
  cassiopeia: {
    season: '가을', name: '카시오페이아자리', sub: '북쪽 하늘의 W 모양',
    stars: [
      { ko: '카프',   en: 'Caph',    bayer: 'β Cas', ra:  2.2945, dec: 59.1498, plx: 59.58, pmra: 523.50, pmdec: -179.77, rv: 11.3, vmag: 2.28, spec: 'F2', color: '#fff3df' },
      { ko: '쉐다르', en: 'Schedar', bayer: 'α Cas', ra: 10.1268, dec: 56.5373, plx: 14.29, pmra:  50.88, pmdec:  -32.13, rv: -4.3, vmag: 2.24, spec: 'K0', color: '#ffc987' },
      { ko: '나비',   en: 'Navi',    bayer: 'γ Cas', ra: 14.1772, dec: 60.7167, plx:  5.94, pmra:  25.17, pmdec:   -3.92, rv: -6.8, vmag: 2.39, spec: 'B0', color: '#bcd2ff' },
      { ko: '루크바', en: 'Ruchbah', bayer: 'δ Cas', ra: 21.4540, dec: 60.2353, plx: 32.81, pmra: 297.24, pmdec:  -49.49, rv:  6.7, vmag: 2.68, spec: 'A5', color: '#f2f5ff' },
      { ko: '세긴',   en: 'Segin',   bayer: 'ε Cas', ra: 28.5989, dec: 63.6701, plx:  7.92, pmra:  32.06, pmdec:  -18.04, rv: -8.1, vmag: 3.37, spec: 'B3', color: '#c6d8ff' },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  pegasus: {
    season: '가을', name: '가을철 대사각형', sub: '페가수스자리의 사각형',
    stars: [
      { ko: '마르카브',  en: 'Markab',    bayer: 'α Peg', ra: 346.1902, dec: 15.2053, plx: 24.46, pmra:  60.40, pmdec:  -41.30, rv: -2.7, vmag: 2.48, spec: 'B9', color: '#dbe6ff' },
      { ko: '쉐아트',    en: 'Scheat',    bayer: 'β Peg', ra: 345.9436, dec: 28.0828, plx: 16.64, pmra: 187.65, pmdec:  136.93, rv:  7.9, vmag: 2.42, spec: 'M2', color: '#ff9e66' },
      { ko: '알페라츠',  en: 'Alpheratz', bayer: 'α And', ra:   2.0969, dec: 29.0904, plx: 33.62, pmra: 137.46, pmdec: -163.44, rv: -10.6, vmag: 2.06, spec: 'B8', color: '#d6e3ff' },
      { ko: '알게니브',  en: 'Algenib',   bayer: 'γ Peg', ra:   3.3090, dec: 15.1836, plx:  8.33, pmra:   1.98, pmdec:   -9.28, rv:  4.0, vmag: 2.83, spec: 'B2', color: '#c3d6ff' },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0]],
  },

  // ───────────── 겨울 ─────────────
  orion: {
    season: '겨울', name: '오리온자리', sub: '겨울철 남쪽 하늘의 사냥꾼',
    stars: [
      { ko: '베텔게우스', en: 'Betelgeuse', bayer: 'α Ori', ra: 88.7929, dec:  7.4071, plx:  5.95, pmra: 27.54, pmdec:  11.30, rv: 21.9, vmag: 0.50, spec: 'M1', color: '#ff9b5e' },
      { ko: '리겔',       en: 'Rigel',      bayer: 'β Ori', ra: 78.6345, dec: -8.2016, plx:  3.78, pmra:  1.31, pmdec:   0.50, rv: 17.8, vmag: 0.13, spec: 'B8', color: '#cfe0ff' },
      { ko: '벨라트릭스', en: 'Bellatrix',  bayer: 'γ Ori', ra: 81.2828, dec:  6.3497, plx: 12.92, pmra: -8.11, pmdec: -12.88, rv: 18.2, vmag: 1.64, spec: 'B2', color: '#c3d6ff' },
      { ko: '민타카',     en: 'Mintaka',    bayer: 'δ Ori', ra: 83.0017, dec: -0.2991, plx:  4.71, pmra:  0.64, pmdec:  -0.69, rv: 16.0, vmag: 2.23, spec: 'O9', color: '#b8ceff' },
      { ko: '알닐람',     en: 'Alnilam',    bayer: 'ε Ori', ra: 84.0534, dec: -1.2019, plx:  1.65, pmra:  1.44, pmdec:  -0.78, rv: 25.9, vmag: 1.69, spec: 'B0', color: '#bad0ff' },
      { ko: '알니타크',   en: 'Alnitak',    bayer: 'ζ Ori', ra: 85.1897, dec: -1.9426, plx:  4.43, pmra:  3.19, pmdec:   2.03, rv: 18.5, vmag: 1.77, spec: 'O9', color: '#b8ceff' },
      { ko: '사이프',     en: 'Saiph',      bayer: 'κ Ori', ra: 86.9391, dec: -9.6696, plx:  5.04, pmra:  1.46, pmdec:  -1.28, rv: 20.5, vmag: 2.09, spec: 'B0', color: '#bdd2ff' },
    ],
    lines: [[0, 2], [0, 5], [2, 3], [3, 4], [4, 5], [5, 6], [3, 1], [1, 6]],
  },
  winterTri: {
    season: '겨울', name: '겨울철 대삼각형', sub: '베텔게우스·시리우스·프로키온',
    stars: [
      { ko: '베텔게우스', en: 'Betelgeuse', bayer: 'α Ori', ra:  88.7929, dec:   7.4071, plx:   5.95, pmra:   27.54, pmdec:    11.30, rv: 21.9, vmag:  0.50, spec: 'M1', color: '#ff9b5e' },
      { ko: '시리우스',   en: 'Sirius',     bayer: 'α CMa', ra: 101.2872, dec: -16.7161, plx: 379.21, pmra: -546.01, pmdec: -1223.07, rv: -5.5, vmag: -1.46, spec: 'A1', color: '#dfe8ff' },
      { ko: '프로키온',   en: 'Procyon',    bayer: 'α CMi', ra: 114.8255, dec:   5.2250, plx: 284.56, pmra: -714.59, pmdec: -1036.80, rv: -3.2, vmag:  0.34, spec: 'F5', color: '#fff6e6' },
    ],
    lines: [[0, 1], [1, 2], [2, 0]],
  },
};
