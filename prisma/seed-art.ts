// Simple drawings for the seed listings, made from SVG shapes (no photos, no brands, no people).
// Each listing gets 1-4 views of the same object: full view, close-up, tilted, and a detail.

export type ArtKind =
  | "phone"
  | "earbuds"
  | "charger"
  | "car"
  | "suv"
  | "pickup"
  | "motorbike"
  | "tyres"
  | "laptop"
  | "screen"
  | "console"
  | "camera"
  | "printer"
  | "speaker"
  | "tablet"
  | "router"
  | "sofa"
  | "dining"
  | "bed"
  | "wardrobe"
  | "shelf"
  | "armchair"
  | "rug"
  | "coffeetable"
  | "flat"
  | "villa"
  | "shop"
  | "land"
  | "office"
  | "jacket"
  | "shoe"
  | "dress"
  | "coat"
  | "backpack"
  | "shirts"
  | "watch"
  | "kids"
  | "glasses"
  | "spam";

const PALETTE = [
  "#0e7490",
  "#7c3aed",
  "#dc2626",
  "#16a34a",
  "#ea580c",
  "#2563eb",
  "#db2777",
  "#475569",
  "#ca8a04",
];
const BACKGROUNDS = [
  ["#ecfeff", "#cffafe"],
  ["#f5f3ff", "#ede9fe"],
  ["#fff7ed", "#ffedd5"],
  ["#f0fdf4", "#dcfce7"],
  ["#f8fafc", "#e2e8f0"],
];

// Picks the drawing from words in the title (Arabic or English).
export function artKindFor(category: string, title: string): ArtKind {
  const t = title.toLowerCase();
  const has = (...words: string[]) => words.some((w) => t.includes(w));
  switch (category) {
    case "cat_mobiles":
      if (has("سماعات")) return "earbuds";
      if (has("شاحن")) return "charger";
      return "phone";
    case "cat_cars":
      if (has("دراجة")) return "motorbike";
      if (has("إطارات")) return "tyres";
      if (has("بيك أب")) return "pickup";
      if (has("دفع رباعي", "suv")) return "suv";
      return "car";
    case "cat_electronics":
      if (has("اربح")) return "spam";
      if (has("لابتوب")) return "laptop";
      if (has("شاشة", "تلفزيون")) return "screen";
      if (has("console")) return "console";
      if (has("كاميرا")) return "camera";
      if (has("طابعة")) return "printer";
      if (has("سماعة")) return "speaker";
      if (has("tablet")) return "tablet";
      if (has("راوتر")) return "router";
      return "laptop";
    case "cat_furniture":
      if (has("كنبة")) return "sofa";
      if (has("سفرة", "desk")) return "dining";
      if (has("سرير")) return "bed";
      if (has("خزانة")) return "wardrobe";
      if (has("مكتبة")) return "shelf";
      if (has("كرسي", "حديقة")) return "armchair";
      if (has("سجادة")) return "rug";
      return "coffeetable";
    case "cat_real_estate":
      if (has("فيلا")) return "villa";
      if (has("محل")) return "shop";
      if (has("أرض")) return "land";
      if (has("مكتب")) return "office";
      return "flat";
    default:
      if (has("جاكيت")) return "jacket";
      if (has("حذاء")) return "shoe";
      if (has("فستان")) return "dress";
      if (has("coat")) return "coat";
      if (has("حقيبة")) return "backpack";
      if (has("قمصان")) return "shirts";
      if (has("ساعة")) return "watch";
      if (has("أطفال")) return "kids";
      if (has("نظارة")) return "glasses";
      return "shirts";
  }
}

const wheel = (x: number, y: number, r = 55) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#1f2937"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#cbd5e1"/>`;

// Each drawing fits roughly in a 800x500 box centred at (600, 450).
function object(kind: ArtKind, c: string): string {
  switch (kind) {
    case "phone":
      return `<rect x="470" y="140" width="260" height="520" rx="40" fill="#111827"/>
        <rect x="488" y="170" width="224" height="460" rx="24" fill="url(#screen)"/>
        <circle cx="600" cy="157" r="7" fill="#374151"/>
        <rect x="520" y="560" width="160" height="10" rx="5" fill="#ffffff" opacity=".6"/>`;
    case "earbuds":
      return `<rect x="430" y="330" width="340" height="230" rx="110" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
        <line x1="440" y1="420" x2="760" y2="420" stroke="#cbd5e1" stroke-width="6"/>
        <circle cx="530" cy="300" r="45" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><rect x="520" y="300" width="22" height="110" rx="11" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
        <circle cx="670" cy="300" r="45" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><rect x="658" y="300" width="22" height="110" rx="11" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
        <circle cx="600" cy="490" r="8" fill="${c}"/>`;
    case "charger":
      return `<rect x="480" y="260" width="240" height="280" rx="30" fill="#f8fafc" stroke="#94a3b8" stroke-width="6"/>
        <rect x="530" y="200" width="20" height="70" fill="#94a3b8"/><rect x="650" y="200" width="20" height="70" fill="#94a3b8"/>
        <rect x="520" y="420" width="40" height="18" rx="4" fill="${c}"/><rect x="580" y="420" width="40" height="18" rx="4" fill="${c}"/><rect x="640" y="420" width="40" height="18" rx="4" fill="#334155"/>
        <path d="M720 480 C 850 480 820 640 960 640" stroke="#475569" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    case "car":
      return `<path d="M260 470 L330 380 Q360 340 420 330 L740 320 Q800 320 840 370 L900 430 Q960 440 960 490 L960 520 L240 520 L240 490 Q240 470 260 470 Z" fill="${c}"/>
        <path d="M400 345 L470 340 L470 420 L350 420 Z" fill="#e0f2fe"/><path d="M490 338 L700 333 Q760 335 800 410 L490 420 Z" fill="#e0f2fe"/>
        <rect x="900" y="465" width="40" height="18" rx="6" fill="#fde68a"/>${wheel(370, 520)}${wheel(820, 520)}`;
    case "suv":
      return `<path d="M250 470 L300 330 Q310 300 350 300 L780 300 Q820 300 850 350 L920 430 Q960 440 960 490 L960 530 L240 530 L240 490 Z" fill="${c}"/>
        <path d="M330 320 L480 320 L480 420 L300 420 Z" fill="#e0f2fe"/><path d="M500 320 L760 320 Q800 325 840 420 L500 420 Z" fill="#e0f2fe"/>
        <rect x="320" y="285" width="440" height="14" rx="7" fill="#334155"/>${wheel(380, 530, 62)}${wheel(820, 530, 62)}`;
    case "pickup":
      return `<path d="M240 400 L560 400 L560 520 L240 520 Z" fill="${c}"/><path d="M560 520 L560 320 Q560 300 590 300 L760 300 Q800 300 830 360 L940 420 Q960 430 960 470 L960 520 Z" fill="${c}"/>
        <path d="M590 320 L750 320 Q780 325 810 400 L590 400 Z" fill="#e0f2fe"/>${wheel(360, 525, 60)}${wheel(830, 525, 60)}`;
    case "motorbike":
      return `${wheel(380, 530, 80)}${wheel(820, 530, 80)}
        <path d="M380 530 L520 400 L700 400 L820 530" stroke="#334155" stroke-width="18" fill="none" stroke-linejoin="round"/>
        <path d="M500 380 Q600 330 700 380 L680 420 L520 420 Z" fill="${c}"/><path d="M700 380 L760 300 L800 300" stroke="#334155" stroke-width="14" fill="none" stroke-linecap="round"/>
        <rect x="430" y="360" width="110" height="26" rx="13" fill="#111827"/>`;
    case "tyres":
      return [380, 820]
        .map(
          (
            x,
          ) => `<circle cx="${x}" cy="450" r="170" fill="#1f2937"/><circle cx="${x}" cy="450" r="95" fill="#94a3b8"/><circle cx="${x}" cy="450" r="30" fill="#475569"/>
        <circle cx="${x}" cy="450" r="150" fill="none" stroke="#374151" stroke-width="12" stroke-dasharray="18 14"/>`,
        )
        .join("");
    case "laptop":
      return `<rect x="380" y="180" width="440" height="290" rx="18" fill="#334155"/><rect x="400" y="200" width="400" height="250" rx="8" fill="url(#screen)"/>
        <path d="M300 480 L900 480 L860 540 L340 540 Z" fill="#94a3b8"/><rect x="540" y="495" width="120" height="14" rx="7" fill="#64748b"/>`;
    case "screen":
      return `<rect x="300" y="160" width="600" height="360" rx="18" fill="#111827"/><rect x="320" y="180" width="560" height="320" rx="8" fill="url(#screen)"/>
        <rect x="570" y="520" width="60" height="80" fill="#475569"/><rect x="480" y="600" width="240" height="22" rx="11" fill="#334155"/>`;
    case "console":
      return `<rect x="330" y="200" width="200" height="380" rx="26" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><rect x="420" y="230" width="20" height="320" rx="10" fill="${c}" opacity=".7"/>
        <path d="M600 420 Q600 340 680 340 L840 340 Q920 340 920 420 L930 520 Q930 580 870 560 L820 520 L700 520 L650 560 Q590 580 590 520 Z" fill="#1f2937"/>
        <circle cx="680" cy="420" r="22" fill="#475569"/><circle cx="840" cy="400" r="12" fill="${c}"/><circle cx="870" cy="430" r="12" fill="#22c55e"/><circle cx="810" cy="430" r="12" fill="#f59e0b"/>`;
    case "camera":
      return `<rect x="340" y="260" width="520" height="320" rx="36" fill="#1f2937"/><rect x="420" y="220" width="160" height="60" rx="14" fill="#334155"/>
        <circle cx="600" cy="420" r="130" fill="#374151"/><circle cx="600" cy="420" r="95" fill="#0f172a"/><circle cx="600" cy="420" r="50" fill="url(#screen)"/><circle cx="780" cy="310" r="18" fill="${c}"/>`;
    case "printer":
      return `<rect x="440" y="200" width="320" height="120" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><rect x="340" y="300" width="520" height="220" rx="28" fill="#475569"/>
        <rect x="420" y="470" width="360" height="130" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><circle cx="790" cy="350" r="12" fill="#22c55e"/>`;
    case "speaker":
      return `<rect x="420" y="250" width="360" height="380" rx="70" fill="${c}"/><circle cx="600" cy="460" r="110" fill="#1f2937"/><circle cx="600" cy="460" r="45" fill="#475569"/>
        <rect x="540" y="290" width="120" height="16" rx="8" fill="#ffffff" opacity=".6"/>`;
    case "tablet":
      return `<rect x="360" y="170" width="480" height="560" rx="40" fill="#1f2937" transform="rotate(-8 600 450)"/><rect x="390" y="200" width="420" height="500" rx="20" fill="url(#screen)" transform="rotate(-8 600 450)"/>
        <rect x="820" y="230" width="20" height="360" rx="10" fill="${c}" transform="rotate(20 830 410)"/>`;
    case "router":
      return `<rect x="350" y="400" width="500" height="150" rx="28" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
        <rect x="420" y="220" width="18" height="190" rx="9" fill="#334155"/><rect x="762" y="220" width="18" height="190" rx="9" fill="#334155"/>
        ${[460, 520, 580, 640, 700].map((x, i) => `<circle cx="${x}" cy="475" r="10" fill="${i < 3 ? "#22c55e" : c}"/>`).join("")}`;
    case "sofa":
      return `<rect x="280" y="300" width="640" height="170" rx="40" fill="${c}"/><rect x="240" y="400" width="720" height="150" rx="40" fill="${c}" opacity=".85"/>
        <rect x="300" y="420" width="290" height="70" rx="24" fill="#ffffff" opacity=".25"/><rect x="610" y="420" width="290" height="70" rx="24" fill="#ffffff" opacity=".25"/>
        <rect x="280" y="550" width="24" height="50" fill="#475569"/><rect x="896" y="550" width="24" height="50" fill="#475569"/>`;
    case "dining":
      return `<rect x="300" y="340" width="600" height="40" rx="12" fill="#92400e"/><rect x="340" y="380" width="30" height="220" fill="#78350f"/><rect x="830" y="380" width="30" height="220" fill="#78350f"/>
        <rect x="230" y="280" width="90" height="200" rx="14" fill="${c}"/><rect x="230" y="470" width="90" height="20" fill="${c}"/><rect x="880" y="280" width="90" height="200" rx="14" fill="${c}"/>`;
    case "bed":
      return `<rect x="260" y="250" width="40" height="350" fill="#78350f"/><rect x="260" y="250" width="680" height="40" rx="12" fill="#92400e"/>
        <rect x="300" y="400" width="640" height="130" rx="20" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/><rect x="320" y="350" width="160" height="70" rx="30" fill="#e2e8f0"/>
        <rect x="500" y="380" width="440" height="150" rx="20" fill="${c}"/><rect x="300" y="530" width="640" height="30" fill="#78350f"/>`;
    case "wardrobe":
      return `<rect x="360" y="140" width="480" height="560" rx="16" fill="#f8fafc" stroke="#94a3b8" stroke-width="6"/>
        ${[480, 600, 720].map((x) => `<line x1="${x}" y1="150" x2="${x}" y2="690" stroke="#94a3b8" stroke-width="5"/>`).join("")}
        <rect x="610" y="160" width="110" height="520" fill="url(#screen)" opacity=".5"/>${[460, 500, 580, 620, 700, 740].map((x) => `<circle cx="${x}" cy="420" r="8" fill="${c}"/>`).join("")}`;
    case "shelf":
      return `<rect x="400" y="140" width="400" height="580" fill="none" stroke="#92400e" stroke-width="18"/>
        ${[250, 360, 470, 580].map((y) => `<rect x="400" y="${y}" width="400" height="14" fill="#92400e"/>`).join("")}
        ${[
          [420, 190],
          [460, 300],
          [440, 410],
          [520, 520],
        ]
          .map(
            ([x, y], i) =>
              `<rect x="${x}" y="${y}" width="${40 + i * 10}" height="${52}" fill="${PALETTE[i]}"/><rect x="${x + 70}" y="${y + 6}" width="30" height="46" fill="${PALETTE[i + 3]}"/>`,
          )
          .join("")}`;
    case "armchair":
      return `<rect x="420" y="220" width="360" height="250" rx="60" fill="${c}"/><rect x="380" y="380" width="80" height="190" rx="30" fill="${c}" opacity=".85"/><rect x="740" y="380" width="80" height="190" rx="30" fill="${c}" opacity=".85"/>
        <rect x="450" y="440" width="300" height="120" rx="30" fill="#ffffff" opacity=".3"/><rect x="420" y="570" width="20" height="60" fill="#475569"/><rect x="760" y="570" width="20" height="60" fill="#475569"/>`;
    case "rug":
      return `<rect x="270" y="230" width="660" height="440" rx="10" fill="${c}"/><rect x="310" y="270" width="580" height="360" fill="none" stroke="#fde68a" stroke-width="12"/>
        <path d="M600 330 L700 450 L600 570 L500 450 Z" fill="#fde68a"/><path d="M600 380 L660 450 L600 520 L540 450 Z" fill="${c}"/>`;
    case "coffeetable":
      return `<ellipse cx="600" cy="400" rx="280" ry="70" fill="#92400e"/><rect x="420" y="410" width="18" height="200" fill="#334155" transform="rotate(10 430 410)"/><rect x="760" y="410" width="18" height="200" fill="#334155" transform="rotate(-10 770 410)"/>
        <rect x="560" y="330" width="80" height="50" rx="10" fill="${c}"/>`;
    case "flat":
      return `<rect x="380" y="150" width="440" height="560" fill="#e2e8f0" stroke="#94a3b8" stroke-width="6"/>
        ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((col) => `<rect x="${420 + col * 130}" y="${190 + r * 120}" width="90" height="80" fill="${r === 1 && col === 1 ? c : "#bae6fd"}"/>`).join("")).join("")}
        <rect x="560" y="640" width="80" height="70" fill="#475569"/>`;
    case "villa":
      return `<path d="M300 380 L600 200 L900 380 Z" fill="${c}"/><rect x="340" y="380" width="520" height="280" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
        <rect x="400" y="440" width="100" height="90" fill="#bae6fd"/><rect x="700" y="440" width="100" height="90" fill="#bae6fd"/><rect x="560" y="520" width="80" height="140" fill="#92400e"/>
        <circle cx="980" cy="520" r="80" fill="#22c55e"/><rect x="970" y="580" width="20" height="80" fill="#78350f"/>`;
    case "shop":
      return `<rect x="300" y="250" width="600" height="400" fill="#f8fafc" stroke="#94a3b8" stroke-width="6"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${300 + i * 100} 250 L${400 + i * 100} 250 L${400 + i * 100} 320 Q${350 + i * 100} 360 ${300 + i * 100} 320 Z" fill="${i % 2 ? c : "#ffffff"}" stroke="${c}" stroke-width="3"/>`).join("")}
        <rect x="350" y="400" width="300" height="200" fill="#bae6fd"/><rect x="700" y="400" width="140" height="250" fill="#475569"/>`;
    case "land":
      return `<path d="M150 560 Q400 470 600 540 T1050 520 L1050 750 L150 750 Z" fill="#84cc16"/>
        ${[
          [350, 470],
          [520, 450],
          [760, 460],
          [900, 480],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x}" cy="${y - 70}" r="60" fill="#15803d"/><rect x="${x - 10}" y="${y - 30}" width="20" height="70" fill="#78350f"/>`,
          )
          .join("")}
        <circle cx="950" cy="220" r="60" fill="#fbbf24"/>`;
    case "office":
      return `<rect x="300" y="200" width="600" height="420" fill="#f8fafc" stroke="#94a3b8" stroke-width="6"/><rect x="340" y="240" width="250" height="200" fill="#bae6fd"/>
        <rect x="620" y="420" width="240" height="20" fill="#92400e"/><rect x="640" y="440" width="14" height="140" fill="#475569"/><rect x="830" y="440" width="14" height="140" fill="#475569"/>
        <rect x="690" y="330" width="120" height="90" rx="8" fill="#334155"/><rect x="420" y="470" width="100" height="120" rx="20" fill="${c}"/>`;
    case "jacket":
    case "coat":
      return `<path d="M480 200 L600 240 L720 200 L860 270 L820 450 L760 430 L760 700 L440 700 L440 430 L380 450 L340 270 Z" fill="${c}"/>
        <line x1="600" y1="240" x2="600" y2="700" stroke="#0f172a" stroke-width="6" opacity=".4"/>${kind === "coat" ? [330, 420, 510, 600].map((y) => `<circle cx="630" cy="${y}" r="10" fill="#0f172a" opacity=".5"/>`).join("") : `<rect x="470" y="520" width="80" height="12" rx="6" fill="#0f172a" opacity=".3"/><rect x="650" y="520" width="80" height="12" rx="6" fill="#0f172a" opacity=".3"/>`}`;
    case "shoe":
      return `<path d="M300 520 Q300 380 420 380 L520 380 Q560 430 640 440 L860 480 Q940 500 940 560 L940 590 L300 590 Z" fill="${c}"/>
        <rect x="300" y="580" width="640" height="40" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="5"/>${[440, 480, 520].map((x) => `<line x1="${x}" y1="395" x2="${x + 40}" y2="430" stroke="#ffffff" stroke-width="8"/>`).join("")}`;
    case "dress":
      return `<path d="M520 170 L680 170 L700 330 L830 720 L370 720 L500 330 Z" fill="${c}"/><rect x="500" y="320" width="200" height="26" fill="#0f172a" opacity=".3"/>
        <path d="M520 170 Q600 240 680 170" fill="none" stroke="#0f172a" stroke-width="6" opacity=".4"/>`;
    case "backpack":
      return `<rect x="420" y="220" width="360" height="460" rx="80" fill="${c}"/><rect x="470" y="440" width="260" height="190" rx="30" fill="#0f172a" opacity=".25"/>
        <path d="M520 220 Q600 140 680 220" fill="none" stroke="#334155" stroke-width="20"/><rect x="560" y="470" width="80" height="14" rx="7" fill="#f8fafc"/>`;
    case "shirts":
      return [0, 1, 2]
        .map(
          (i) =>
            `<path transform="translate(${(i - 1) * 230} ${i * 20})" d="M520 270 L600 300 L680 270 L760 320 L730 400 L690 390 L690 620 L510 620 L510 390 L470 400 L440 320 Z" fill="${PALETTE[i + 1]}"/>`,
        )
        .join("");
    case "watch":
      return `<rect x="550" y="120" width="100" height="660" rx="30" fill="#92400e"/><circle cx="600" cy="450" r="150" fill="#cbd5e1"/><circle cx="600" cy="450" r="125" fill="#f8fafc"/>
        <line x1="600" y1="450" x2="600" y2="360" stroke="#0f172a" stroke-width="10" stroke-linecap="round"/><line x1="600" y1="450" x2="670" y2="470" stroke="#0f172a" stroke-width="8" stroke-linecap="round"/><circle cx="600" cy="450" r="10" fill="${c}"/>`;
    case "kids":
      return `<path d="M330 330 L400 300 L470 330 L450 390 L430 385 L430 520 L370 520 L370 385 L350 390 Z" fill="${c}"/>
        <rect x="540" y="330" width="130" height="190" rx="20" fill="${PALETTE[3]}"/><circle cx="820" cy="420" r="80" fill="${PALETTE[4]}"/><circle cx="790" cy="400" r="10" fill="#0f172a"/><circle cx="850" cy="400" r="10" fill="#0f172a"/>`;
    case "glasses":
      return `<rect x="330" y="380" width="230" height="150" rx="70" fill="#0f172a"/><rect x="640" y="380" width="230" height="150" rx="70" fill="#0f172a"/>
        <path d="M560 430 Q600 400 640 430" stroke="#0f172a" stroke-width="16" fill="none"/><line x1="330" y1="420" x2="250" y2="380" stroke="#0f172a" stroke-width="14"/><line x1="870" y1="420" x2="950" y2="380" stroke="#0f172a" stroke-width="14"/>
        <rect x="360" y="400" width="80" height="20" rx="10" fill="#ffffff" opacity=".3"/>`;
    case "spam":
      return `<circle cx="600" cy="450" r="220" fill="#fbbf24"/><circle cx="600" cy="450" r="170" fill="#f59e0b"/>
        <path d="M600 330 L600 570 M650 370 Q600 340 560 380 Q540 430 600 450 Q660 470 640 520 Q600 560 550 530" stroke="#78350f" stroke-width="24" fill="none" stroke-linecap="round"/>`;
  }
}

/** Returns an 1200x900 SVG for one view of a listing. */
export function drawListingSvg(kind: ArtKind, view: number, seed: number): string {
  const colour = PALETTE[seed % PALETTE.length];
  const [bg1, bg2] = BACKGROUNDS[(seed + view) % BACKGROUNDS.length];
  const transforms = [
    "",
    "translate(600 450) scale(1.45) translate(-600 -430)", // close-up
    "translate(600 450) rotate(-9) scale(0.9) translate(-600 -450)", // tilted
    "translate(600 450) scale(2.1) translate(-640 -420)", // detail
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#bg)"/>
  <ellipse cx="600" cy="720" rx="${380 - view * 30}" ry="40" fill="#0f172a" opacity=".08"/>
  <g transform="${transforms[view % transforms.length]}">${object(kind, colour)}</g>
</svg>`;
}
