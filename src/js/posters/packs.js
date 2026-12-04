// Curated offline field-guide packs and hand-inked SVG specimen drawings
// (HAR-37). Inspired by classic encyclopedic plates: warm paper, dark ink
// linework, subtle natural washes, and Australian field-hunt hints. Zero
// network requests and zero third-party links.

const INK = '#2e2a24';

function plateFrame(inner) {
  return `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${inner}</svg>`;
}

// Hand-inked specimen illustrations (warm natural washes + crisp linework).
const SPECIMEN_ART = {
  // ---- Geology: Australian Rocks & Minerals ----
  granite: plateFrame(`<path d="M22 66 L32 28 L66 20 L95 36 L98 68 L62 76 Z" fill="#dfd7c8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 28 L56 44 L95 36 M56 44 L62 76" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".55"/><circle cx="42" cy="48" r="2.2" fill="${INK}"/><circle cx="50" cy="58" r="1.8" fill="#8a6412"/><circle cx="72" cy="48" r="2.4" fill="${INK}"/><circle cx="80" cy="60" r="2" fill="#a4473a"/><circle cx="64" cy="32" r="1.8" fill="${INK}"/><circle cx="44" cy="36" r="1.6" fill="#fff"/>`),
  basalt: plateFrame(`<polygon points="26,68 34,26 52,22 60,64" fill="#6f6d6a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><polygon points="52,22 72,26 78,68 60,64" fill="#595754" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><polygon points="72,26 94,34 92,70 78,68" fill="#7d7b77" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="44" cy="40" r="1.5" fill="#2e2a24"/><circle cx="66" cy="48" r="1.7" fill="#2e2a24"/><circle cx="84" cy="52" r="1.4" fill="#2e2a24"/>`),
  sandstone: plateFrame(`<path d="M20 62 C22 36, 36 26, 62 24 C86 24, 100 38, 98 64 C94 74, 28 74, 20 62 Z" fill="#e6c494" stroke="${INK}" stroke-width="2.2"/><path d="M24 44 Q60 39 95 45 M22 54 Q60 50 97 55 M26 64 Q60 61 93 65" fill="none" stroke="#a66c36" stroke-width="1.6"/>`),
  quartz: plateFrame(`<polygon points="36,74 36,34 48,16 60,34 60,74" fill="#f6f4ee" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/><polygon points="56,74 62,30 74,14 84,32 80,74" fill="#ebe7dc" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/><polygon points="24,74 26,48 34,38 40,48 38,74" fill="#fffdf8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M48 16 L48 72 M74 14 L70 72" stroke="${INK}" stroke-width="1.2" opacity=".45"/>`),
  limestone: plateFrame(`<path d="M22 60 L30 30 L88 26 L98 58 L82 72 L32 72 Z" fill="#ebe3cf" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M48 48 C48 42, 58 40, 60 46 C62 52, 52 58, 46 53 C42 49, 44 39, 54 37 C65 36, 70 46, 66 56" fill="none" stroke="#8a7a62" stroke-width="1.8" stroke-linecap="round"/>`),
  slate: plateFrame(`<polygon points="20,60 48,44 98,52 72,72" fill="#7c8791" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/><polygon points="22,49 50,33 98,41 72,60" fill="#8f9aa4" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/><polygon points="24,38 52,22 98,30 72,49" fill="#a2adb7" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/>`),
  ironstone: plateFrame(`<path d="M24 58 C20 34, 42 20, 68 24 C92 28, 102 46, 94 64 C84 76, 32 74, 24 58 Z" fill="#9c4a35" stroke="${INK}" stroke-width="2.2"/><ellipse cx="48" cy="44" rx="14" ry="8" fill="#c26b48" opacity=".6"/><ellipse cx="74" cy="54" rx="11" ry="7" fill="#6b2f20" opacity=".45"/>`),
  conglomerate: plateFrame(`<path d="M22 64 C18 38, 38 22, 64 22 C88 22, 102 40, 96 64 C88 76, 30 76, 22 64 Z" fill="#cfc3ac" stroke="${INK}" stroke-width="2.2"/><ellipse cx="42" cy="46" rx="10" ry="7" fill="#a9c9a0" stroke="${INK}" stroke-width="1.6"/><ellipse cx="66" cy="38" rx="9" ry="6" fill="#d99a74" stroke="${INK}" stroke-width="1.6"/><ellipse cx="74" cy="57" rx="11" ry="7" fill="#8f9aa4" stroke="${INK}" stroke-width="1.6"/><ellipse cx="48" cy="61" rx="8" ry="5" fill="#ebe3cf" stroke="${INK}" stroke-width="1.6"/>`),
  mica: plateFrame(`<polygon points="26,64 40,34 86,28 96,56 76,72" fill="#d9d2c0" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/><polygon points="32,54 44,28 84,22 92,46" fill="#f3efe2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M44 36 L76 32 M40 46 L82 40" stroke="#fff" stroke-width="2.2" opacity=".8"/>`),
  feldspar: plateFrame(`<polygon points="28,62 34,26 76,22 94,38 88,70 46,74" fill="#e9c4b8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M34 26 L54 40 L94 38 M54 40 L46 74" fill="none" stroke="${INK}" stroke-width="1.5"/>`),
  obsidian: plateFrame(`<path d="M24 62 L38 24 L74 20 L96 42 L84 72 L36 72 Z" fill="#323136" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M44 32 Q58 40 50 56 M66 28 Q78 38 72 52" fill="none" stroke="#cfd8e3" stroke-width="2" stroke-linecap="round" opacity=".75"/>`),
  opal: plateFrame(`<ellipse cx="60" cy="48" rx="34" ry="24" fill="#e3eff6" stroke="${INK}" stroke-width="2.2"/><polygon points="38,44 54,32 62,48" fill="#a9c9a0" opacity=".75"/><polygon points="56,34 78,38 68,54" fill="#d6caea" opacity=".8"/><polygon points="44,54 66,52 56,64" fill="#f2c14e" opacity=".75"/><polygon points="68,46 84,52 72,62" fill="#f3b7a8" opacity=".75"/>`),

  // ---- Backyard Minibeasts & Pollinators ----
  bee: plateFrame(`<ellipse cx="52" cy="30" rx="14" ry="8" fill="#e3eff6" stroke="${INK}" stroke-width="1.8" transform="rotate(-18 52 30)"/><ellipse cx="68" cy="30" rx="13" ry="8" fill="#e3eff6" stroke="${INK}" stroke-width="1.8" transform="rotate(18 68 30)"/><ellipse cx="60" cy="52" rx="24" ry="15" fill="#f2c14e" stroke="${INK}" stroke-width="2.2"/><path d="M48 39 V65 M60 37 V67 M72 39 V65" stroke="#2f6285" stroke-width="4.5"/><circle cx="34" cy="50" r="8" fill="${INK}"/><path d="M28 43 Q22 36 18 38 M32 42 Q28 33 24 34" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
  ladybird: plateFrame(`<ellipse cx="60" cy="52" rx="22" ry="20" fill="#c94b3b" stroke="${INK}" stroke-width="2.2"/><path d="M60 32 V72" stroke="${INK}" stroke-width="2"/><circle cx="60" cy="28" r="10" fill="${INK}"/><circle cx="48" cy="48" r="3.2" fill="${INK}"/><circle cx="72" cy="48" r="3.2" fill="${INK}"/><circle cx="50" cy="60" r="2.8" fill="${INK}"/><circle cx="70" cy="60" r="2.8" fill="${INK}"/><path d="M54 20 Q50 14 46 15 M66 20 Q70 14 74 15" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
  earthworm: plateFrame(`<path d="M20 56 C30 34, 48 36, 56 50 C64 64, 82 62, 98 40" fill="none" stroke="#c98574" stroke-width="11" stroke-linecap="round"/><path d="M20 56 C30 34, 48 36, 56 50 C64 64, 82 62, 98 40" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 7"/><ellipse cx="47" cy="42" rx="6" ry="5" fill="#e5b3a6" stroke="${INK}" stroke-width="1.6"/>`),
  slater: plateFrame(`<ellipse cx="60" cy="50" rx="28" ry="17" fill="#9aa0a6" stroke="${INK}" stroke-width="2.2"/><path d="M42 36 V64 M51 34 V66 M60 33 V67 M69 34 V66 M78 36 V64" stroke="${INK}" stroke-width="1.6"/><path d="M32 48 L22 42 M32 52 L22 56" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
  snail: plateFrame(`<path d="M22 66 Q58 64 96 64 Q102 64 100 58 Q96 52 84 54 L30 56 Z" fill="#d9c6a3" stroke="${INK}" stroke-width="2"/><circle cx="54" cy="44" r="20" fill="#c79e6b" stroke="${INK}" stroke-width="2.2"/><path d="M54 44 C54 38, 62 38, 62 44 C62 52, 48 52, 46 44 C44 33, 64 30, 68 42" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/><path d="M90 54 L96 40 M95 55 L103 44" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><circle cx="96" cy="39" r="1.8" fill="${INK}"/><circle cx="103" cy="43" r="1.8" fill="${INK}"/>`),
  spider: plateFrame(`<circle cx="60" cy="38" r="10" fill="#8f6b4e" stroke="${INK}" stroke-width="2"/><ellipse cx="60" cy="58" rx="13" ry="15" fill="#a8805e" stroke="${INK}" stroke-width="2.2"/><path d="M50 36 L26 24 L18 36 M50 42 L22 42 L16 54 M50 48 L24 60 L20 72 M52 54 L34 72 L30 82 M70 36 L94 24 L102 36 M70 42 L98 42 L104 54 M70 48 L96 60 L100 72 M68 54 L86 72 L90 82" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`),
  mantis: plateFrame(`<ellipse cx="68" cy="56" rx="22" ry="9" fill="#89b879" stroke="${INK}" stroke-width="2" transform="rotate(-14 68 56)"/><path d="M50 56 L36 32 L30 46 L42 46" fill="none" stroke="#3f6b3b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><polygon points="28,24 40,26 34,36" fill="#89b879" stroke="${INK}" stroke-width="1.8"/><path d="M62 60 L54 78 M74 58 L78 78" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
  cicada: plateFrame(`<ellipse cx="60" cy="52" rx="12" ry="22" fill="#859e68" stroke="${INK}" stroke-width="2.1"/><path d="M52 38 C32 46, 30 70, 48 76 Z" fill="#e3eff6" fill-opacity=".8" stroke="${INK}" stroke-width="1.8"/><path d="M68 38 C88 46, 90 70, 72 76 Z" fill="#e3eff6" fill-opacity=".8" stroke="${INK}" stroke-width="1.8"/><circle cx="51" cy="30" r="3" fill="#a4473a"/><circle cx="69" cy="30" r="3" fill="#a4473a"/>`),
  ant: plateFrame(`<circle cx="34" cy="46" r="8" fill="#593c2e" stroke="${INK}" stroke-width="2"/><ellipse cx="54" cy="48" rx="9" ry="7" fill="#593c2e" stroke="${INK}" stroke-width="2"/><ellipse cx="80" cy="50" rx="14" ry="10" fill="#593c2e" stroke="${INK}" stroke-width="2"/><path d="M48 54 L38 72 M54 55 L54 74 M60 54 L72 72 M28 40 L18 32 M32 39 L24 28" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
  dragonfly: plateFrame(`<rect x="57" y="22" width="6" height="54" rx="3" fill="#2f6285" stroke="${INK}" stroke-width="1.8"/><ellipse cx="36" cy="36" rx="22" ry="6" fill="#bfdcec" stroke="${INK}" stroke-width="1.6" transform="rotate(-8 36 36)"/><ellipse cx="84" cy="36" rx="22" ry="6" fill="#bfdcec" stroke="${INK}" stroke-width="1.6" transform="rotate(8 84 36)"/><ellipse cx="38" cy="46" rx="20" ry="5.5" fill="#e3eff6" stroke="${INK}" stroke-width="1.6" transform="rotate(8 38 46)"/><ellipse cx="82" cy="46" rx="20" ry="5.5" fill="#e3eff6" stroke="${INK}" stroke-width="1.6" transform="rotate(-8 82 46)"/><circle cx="60" cy="20" r="5" fill="#2f6285" stroke="${INK}" stroke-width="1.8"/>`),
  butterfly: plateFrame(`<path d="M60 44 C44 18, 18 22, 24 44 C28 54, 46 52, 60 48 Z" fill="#e69138" stroke="${INK}" stroke-width="2"/><path d="M60 44 C76 18, 102 22, 96 44 C92 54, 74 52, 60 48 Z" fill="#e69138" stroke="${INK}" stroke-width="2"/><path d="M60 48 C44 52, 30 68, 42 74 C52 78, 58 64, 60 54 Z" fill="#f2c14e" stroke="${INK}" stroke-width="2"/><path d="M60 48 C76 52, 90 68, 78 74 C68 78, 62 64, 60 54 Z" fill="#f2c14e" stroke="${INK}" stroke-width="2"/><rect x="57.5" y="30" width="5" height="36" rx="2.5" fill="${INK}"/>`),
  cricket: plateFrame(`<ellipse cx="62" cy="52" rx="22" ry="10" fill="#7d6748" stroke="${INK}" stroke-width="2"/><circle cx="38" cy="48" r="7" fill="#7d6748" stroke="${INK}" stroke-width="2"/><path d="M68 50 L82 28 L94 64 M34 42 Q20 24 14 26 M38 41 Q26 18 18 18" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),

  // ---- Leaves, Seeds & Gum Nuts ----
  gumleaf: plateFrame(`<path d="M30 74 C28 42, 46 18, 78 16 C84 44, 66 72, 30 74 Z" fill="#a9c9a0" stroke="${INK}" stroke-width="2.2"/><path d="M24 78 Q54 48 76 18" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
  gumnut: plateFrame(`<path d="M40 34 H80 L76 62 C74 74, 46 74, 44 62 Z" fill="#b59469" stroke="${INK}" stroke-width="2.2"/><ellipse cx="60" cy="34" rx="20" ry="7" fill="#d9c3a0" stroke="${INK}" stroke-width="2"/><path d="M60 34 V20 M52 34 L68 34" stroke="${INK}" stroke-width="1.8"/>`),
  wattle: plateFrame(`<path d="M24 74 Q54 52 84 22" fill="none" stroke="#3f6b3b" stroke-width="2.4" stroke-linecap="round"/><circle cx="44" cy="46" r="8" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/><circle cx="60" cy="34" r="9" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/><circle cx="76" cy="26" r="7.5" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/><circle cx="68" cy="48" r="8" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/><circle cx="52" cy="60" r="7" fill="#f2c14e" stroke="${INK}" stroke-width="1.6"/>`),
  banksia: plateFrame(`<ellipse cx="60" cy="46" rx="18" ry="28" fill="#c79e52" stroke="${INK}" stroke-width="2.2"/><path d="M45 34 H75 M43 44 H77 M44 54 H76 M48 64 H72" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M60 74 V84" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  fern: plateFrame(`<path d="M24 74 Q58 46 92 18" fill="none" stroke="#3f6b3b" stroke-width="2.2" stroke-linecap="round"/><path d="M36 64 L26 52 M36 64 L50 66 M48 54 L36 42 M48 54 L62 56 M60 44 L48 32 M60 44 L74 46 M72 34 L62 24 M72 34 L84 36" stroke="#3f6b3b" stroke-width="3.2" stroke-linecap="round"/>`),
  pinecone: plateFrame(`<ellipse cx="60" cy="48" rx="20" ry="26" fill="#9c734b" stroke="${INK}" stroke-width="2.2"/><path d="M44 36 L60 44 L76 36 M42 48 L60 56 L78 48 M46 60 L60 68 L74 60" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`),
  seedpod: plateFrame(`<path d="M22 54 C36 28, 76 26, 98 46 C84 68, 42 70, 22 54 Z" fill="#a9c9a0" stroke="${INK}" stroke-width="2.2"/><circle cx="44" cy="50" r="5" fill="#3f6b3b"/><circle cx="60" cy="48" r="5.5" fill="#3f6b3b"/><circle cx="76" cy="47" r="5" fill="#3f6b3b"/>`),
  clover: plateFrame(`<circle cx="60" cy="32" r="12" fill="#89b879" stroke="${INK}" stroke-width="2"/><circle cx="46" cy="48" r="12" fill="#89b879" stroke="${INK}" stroke-width="2"/><circle cx="74" cy="48" r="12" fill="#89b879" stroke="${INK}" stroke-width="2"/><path d="M60 46 V78" stroke="#3f6b3b" stroke-width="2.4" stroke-linecap="round"/>`),
  dandelion: plateFrame(`<path d="M60 42 V80" stroke="#3f6b3b" stroke-width="2.2" stroke-linecap="round"/><circle cx="60" cy="36" r="20" fill="#fffdf8" stroke="${INK}" stroke-width="1.6" stroke-dasharray="2 3"/><path d="M60 36 L44 24 M60 36 L76 24 M60 36 L42 44 M60 36 L78 44 M60 36 L60 16" stroke="${INK}" stroke-width="1.3"/><circle cx="60" cy="36" r="4" fill="#8a6412"/>`),
  bark: plateFrame(`<rect x="30" y="18" width="60" height="56" rx="6" fill="#b89872" stroke="${INK}" stroke-width="2.2"/><path d="M44 20 Q48 46 42 72 M62 20 Q56 48 64 72 M78 20 Q74 44 80 72" fill="none" stroke="${INK}" stroke-width="1.8"/>`),
  moss: plateFrame(`<path d="M20 66 C22 44, 38 40, 48 48 C54 34, 72 34, 78 48 C90 42, 100 50, 98 66 Z" fill="#6d9c5e" stroke="${INK}" stroke-width="2.2"/><circle cx="42" cy="54" r="2" fill="#cfe0c6"/><circle cx="62" cy="46" r="2" fill="#cfe0c6"/><circle cx="80" cy="56" r="2" fill="#cfe0c6"/>`),
  acorn: plateFrame(`<path d="M42 42 H78 V54 C78 68, 42 68, 42 54 Z" fill="#c7955d" stroke="${INK}" stroke-width="2.2"/><path d="M38 42 C38 26, 82 26, 82 42 Z" fill="#8c6239" stroke="${INK}" stroke-width="2.2"/><path d="M60 28 V18" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`),
};

export function renderSpecimenSvg(artKey) {
  if (artKey && SPECIMEN_ART[artKey]) return SPECIMEN_ART[artKey];
  // Blank hand-drawing frame for custom parent-composed specimens.
  return plateFrame(`<rect x="12" y="10" width="96" height="70" rx="8" fill="#fffdf8" stroke="#c9b994" stroke-width="1.8" stroke-dasharray="5 4"/><text x="60" y="49" text-anchor="middle" font-size="11" fill="#8c8172" font-family="sans-serif">Draw here</text>`);
}

export const CURATED_PACKS = [
  {
    id: 'geology-rocks',
    title: 'Australian Rocks & Minerals',
    subtitle: 'Field-guide plate · Common stones to spot and compare',
    regionDefault: 'Melbourne & Victoria',
    keywords: ['rock', 'mineral', 'geology', 'earth', 'soil', 'fossil', 'volcano', 'weathering', 'erosion', 'crust', 'stone'],
    safety: 'Walk on marked tracks, leave rare stones where you find them, and wash hands after handling soil.',
    steps: [
      'Check creek beds, gravel paths, and rocky outcrops where fresh faces show clearly.',
      'Hold each stone in sunlight: look for shiny flecks (mica or quartz), layers (sandstone), or tiny holes (basalt).',
      'Test hardness gently with a fingernail or copper coin and notice whether it feels heavy or light.',
      'Sketch your favourite find in the observation box and note exactly where you spotted it.',
    ],
    specimens: [
      { name: 'Granite', art: 'granite', caption: 'Speckled crystals of quartz, feldspar and mica', hint: 'Creek pebbles, hills and park boulders' },
      { name: 'Basalt', art: 'basalt', caption: 'Dark grey volcanic rock, often with tiny gas holes', hint: 'Victorian lava plains and creek ledges' },
      { name: 'Sandstone', art: 'sandstone', caption: 'Warm sandy grains pressed in flat layers', hint: 'Cliffs, coastal headlands and bush tracks' },
      { name: 'Quartz', art: 'quartz', caption: 'Milky white or glassy crystal, very hard', hint: 'White pebbles in gravel paths and dry gullies' },
      { name: 'Limestone', art: 'limestone', caption: 'Pale creamy rock that can hold tiny shell fossils', hint: 'Coastal cliffs and weathered garden edging' },
      { name: 'Slate', art: 'slate', caption: 'Smooth grey sheets that split into flat plates', hint: 'Old stone paths and hilly bush trails' },
      { name: 'Ironstone', art: 'ironstone', caption: 'Rusty red-brown stone rich in iron oxide', hint: 'Reddish coastal rock and iron-rich dirt tracks' },
      { name: 'Conglomerate', art: 'conglomerate', caption: 'Rounded pebbles cemented inside natural rock', hint: 'Riverbanks and eroded creek cuttings' },
      { name: 'Mica', art: 'mica', caption: 'Silvery-gold flaky mineral that glints in sun', hint: 'Sparkling specks inside granite or wet sand' },
      { name: 'Feldspar', art: 'feldspar', caption: 'Blocky pale pink or cream mineral with flat faces', hint: 'Inside speckled granite boulders' },
      { name: 'Obsidian', art: 'obsidian', caption: 'Glossy black volcanic glass with curved edges', hint: 'Museum trays and volcanic rock kits' },
      { name: 'Opal', art: 'opal', caption: 'Australia’s national gemstone with rainbow flashes', hint: 'Outback sandstone country and rock collections' },
    ],
  },
  {
    id: 'minibeasts',
    title: 'Backyard Minibeasts & Pollinators',
    subtitle: 'Field-guide plate · Small creatures of gardens and parks',
    regionDefault: 'Local garden & park',
    keywords: ['insect', 'bug', 'minibeast', 'animal', 'living', 'habitat', 'ecosystem', 'food chain', 'pollinat', 'spider', 'life cycle'],
    safety: 'Look with your eyes first—never pick up unfamiliar spiders, bees or wasps with bare hands.',
    steps: [
      'Check sunny flowers in the morning for bees, butterflies and hoverflies.',
      'Gently lift a damp pot or fallen log to spot slaters, snails and earthworms, then place it back carefully.',
      'Count legs and body parts: insects have 6 legs and 3 body parts; spiders have 8 legs.',
      'Tick each creature you spot and draw one detail you noticed.',
    ],
    specimens: [
      { name: 'Blue-banded Bee', art: 'bee', caption: 'Australian native bee with bright blue stripes', hint: 'Purple and blue garden flowers in sunshine' },
      { name: 'Ladybird', art: 'ladybird', caption: 'Spotted beetle that eats tiny plant aphids', hint: 'Undersides of rose and vegetable leaves' },
      { name: 'Earthworm', art: 'earthworm', caption: 'Soft segmented tunneller that enriches soil', hint: 'Damp garden beds after rain' },
      { name: 'Slater (Pill Bug)', art: 'slater', caption: 'Armoured crustacean that rolls into a ball', hint: 'Under damp bark, bricks and flowerpots' },
      { name: 'Garden Snail', art: 'snail', caption: 'Spiral-shelled mollusc with eye stalks', hint: 'Shady leafy corners in the early morning' },
      { name: 'Garden Spider', art: 'spider', caption: 'Eight-legged web weaver (look, don’t touch)', hint: 'Between shrubs and fence posts at dusk' },
      { name: 'Praying Mantis', art: 'mantis', caption: 'Camouflaged green hunter with folded forelegs', hint: 'Sunny bushes and tall herbs' },
      { name: 'Cicada', art: 'cicada', caption: 'Loud summer singer that leaves shed shells on bark', hint: 'Eucalyptus trunks on warm afternoons' },
      { name: 'Black Ant', art: 'ant', caption: 'Busy social insect following scent trails', hint: 'Warm footpaths and tree bases' },
      { name: 'Dragonfly', art: 'dragonfly', caption: 'Fast four-winged flyer that hovers mid-air', hint: 'Near ponds, creeks and sunny clearings' },
      { name: 'Butterfly', art: 'butterfly', caption: 'Scaly-winged pollinator with curled tongue', hint: 'Open flowering meadows and garden borders' },
      { name: 'Field Cricket', art: 'cricket', caption: 'Long-antennaed jumper that chirps at dusk', hint: 'Long grass and warm mulch' },
    ],
  },
  {
    id: 'leaves-seeds',
    title: 'Leaves, Seeds & Gum Nuts',
    subtitle: 'Field-guide plate · Australian botanical specimens',
    regionDefault: 'Local park & bushland',
    keywords: ['plant', 'leaf', 'leaves', 'seed', 'tree', 'botany', 'flower', 'forest', 'photosynthesis', 'nature', 'bush'],
    safety: 'Collect only fallen leaves, nuts and pods from the ground; never taste wild berries or seeds.',
    steps: [
      'Gather fallen specimens from beneath different trees along a park path.',
      'Sort leaves by shape, edge (smooth or toothed) and vein pattern.',
      'Smell a crushed fallen gum leaf—the oil gives eucalyptus its fresh scent.',
      'Press your favourites flat inside a heavy book or sketch them on your hunt sheet.',
    ],
    specimens: [
      { name: 'Gum Leaf', art: 'gumleaf', caption: 'Long curved eucalyptus leaf with fragrant oil', hint: 'Fallen beneath gum trees' },
      { name: 'Gum Nut', art: 'gumnut', caption: 'Woody seed capsule with tiny valves on top', hint: 'Paths beneath flowering gums' },
      { name: 'Wattle Blossom', art: 'wattle', caption: 'Fluffy golden puffball clusters in winter–spring', hint: 'Native parklands and creek reserves' },
      { name: 'Banksia Cone', art: 'banksia', caption: 'Woody spike with little seed follicles', hint: 'Coastal heath and native gardens' },
      { name: 'Fern Frond', art: 'fern', caption: 'Feathery green leaflets uncurling from a spiral', hint: 'Cool shady gullies and damp corners' },
      { name: 'Pine Cone', art: 'pinecone', caption: 'Layered woody scales that open in dry weather', hint: 'Under tall conifers in older parks' },
      { name: 'Seed Pod', art: 'seedpod', caption: 'Curved pod that splits to scatter dry seeds', hint: 'Beneath wattles, peas and garden beans' },
      { name: 'Clover Leaf', art: 'clover', caption: 'Three rounded leaflets—hunt for a rare four!', hint: 'Sunny lawn edges and ovals' },
      { name: 'Dandelion Clock', art: 'dandelion', caption: 'Feathery parachute seeds carried by wind', hint: 'Open grassy verges' },
      { name: 'Stringybark Strip', art: 'bark', caption: 'Fibrous textured outer bark protecting the trunk', hint: 'Fallen strips at the base of bush gums' },
      { name: 'Moss Cushion', art: 'moss', caption: 'Velvety green carpet that holds rainwater', hint: 'Shady bricks, rocks and tree roots' },
      { name: 'Acorn', art: 'acorn', caption: 'Smooth nut tucked inside a scaly cup', hint: 'Under oak trees in autumn' },
    ],
  },
];

export function matchPackForTopic(topic) {
  if (!topic) return null;
  const hay = `${topic.subject || ''} ${topic.domain || ''} ${topic.name || ''} ${topic.description || ''}`.toLowerCase();
  for (const pack of CURATED_PACKS) {
    if (pack.keywords.some(kw => hay.includes(kw))) return pack;
  }
  return null;
}

export function customTemplateForTopic(topic) {
  const title = topic?.name ? `${topic.name} — Field Guide` : 'Topic Field Guide';
  return {
    id: 'custom',
    title,
    subtitle: topic ? `${topic.subject || 'Field guide'} · ${topic.domain || 'Observation sheet'}` : 'Parent-composed sheet',
    regionDefault: 'Our local area',
    safety: 'Stay with a grown-up, look carefully before touching, and leave nature as you found it.',
    steps: [
      `Look around your home, garden or neighbourhood for real examples of ${topic?.name || 'this topic'}.`,
      'Compare two examples side by side: what is the same and what is different?',
      'Draw one clear detail and share three describing words.',
    ],
    specimens: [
      { name: 'Example 1', art: '', caption: 'Describe what to look for', hint: 'Where to spot it' },
      { name: 'Example 2', art: '', caption: 'Notice shape, size or colour', hint: 'Where to spot it' },
      { name: 'Example 3', art: '', caption: 'Compare with Example 1', hint: 'Where to spot it' },
      { name: 'Example 4', art: '', caption: 'Find a surprising example', hint: 'Where to spot it' },
      { name: 'Example 5', art: '', caption: 'Measure or count a feature', hint: 'Where to spot it' },
      { name: 'Example 6', art: '', caption: 'Your own discovery!', hint: 'Anywhere nearby' },
    ],
  };
}

// Parse parent-edited lines (`Name — caption | hint` or just `Name`) into specimen objects.
export function parseSpecimensText(text, fallbackArt = new Map()) {
  const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 30);
  return lines.map((line) => {
    const [left, hint = ''] = line.split('|').map(s => s.trim());
    const dashMatch = left.match(/^([^—–-]+?)\s*[—–-]\s*(.+)$/);
    const name = dashMatch ? dashMatch[1].trim() : left;
    const caption = dashMatch ? dashMatch[2].trim() : '';
    const art = fallbackArt.get(name.toLowerCase()) || '';
    return { name, caption, hint, art };
  });
}

export function formatSpecimensText(specimens) {
  return (specimens || []).map(s => {
    const base = s.caption ? `${s.name} — ${s.caption}` : s.name;
    return s.hint ? `${base} | ${s.hint}` : base;
  }).join('\n');
}
