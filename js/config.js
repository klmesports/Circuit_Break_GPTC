/**
 * CIRCUIT BREAK: GPTC PUNALUR - Configuration & Story Data
 * KLM Esports | Version 2.2.0
 */

const ASSET_VERSION = "v2.2.0";
const CACHE_NAME = "klm-gptc-" + ASSET_VERSION;
const RESOURCE_CACHE_NAME = "klm-gptc-resources-" + ASSET_VERSION;

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzIO_OflELs60nanvAcjOlsjuEMUVbq0JTGM-UsF2Ou63V4BmoE1u6zkywsiyUubJLBQg/exec";
const ALLOWED_ORIGINS = [
  "https://klmesports.github.io",
  "https://klm-esports.github.io",
  window.location.origin
];

// Optional external heavy assets (if uploaded to /assets/ in GitHub Pages)
const RESOURCE_MANIFEST = [
  // Example entries once GLB/texture packs are uploaded:
  // { url: "./assets/models/campus_building.glb", label: "Campus Building (Varenga Style)", sizeMB: 12.5 },
  // { url: "./assets/models/coconut_tree.glb", label: "Coconut Trees Pack", sizeMB: 3.2 }
];

const LOADING_TIPS = [
  "ടിപ്പ്: അധ്യാപകരുടെ കണ്ണുവെട്ടിക്കാൻ C ബട്ടൺ അമർത്തി കുനിഞ്ഞു നടക്കുക.",
  "ടിപ്പ്: ലാബിലെത്തുന്നതിന് മുൻപ് കാന്റീനിൽ നിന്ന് കട്ടൻ ചായ കുടിച്ചാൽ സ്പീഡ് കൂടും!",
  "ടിപ്പ്: [2] അമർത്തി സ്മാർട്ട്ഫോൺ വഴി CCTV 15 സെക്കൻഡ് ജാം ചെയ്യാം.",
  "ടിപ്പ്: [1] കൂട്ടുകാരുടെ സഹായം അല്ലെങ്കിൽ [3] ബസർ ഉപയോഗിച്ച് അധ്യാപകരുടെ ശ്രദ്ധ തിരിക്കുക.",
  "ടിപ്പ്: മഴയുള്ളപ്പോൾ തറയിൽ തെന്നാൻ സാധ്യതയുണ്ട്—സൂക്ഷിച്ച് നീങ്ങുക.",
  "ടിപ്പ്: 4GB RAM ഫോണുകളിൽ മികച്ച വേഗതയ്ക്ക് Settings -> Graphics-ൽ Smooth തിരഞ്ഞെടുക്കുക."
];

const CAST = [
  ["Shreyas", 2, 0xa7c7d9],
  ["Aliyar", 3, 0xe8dfc8],
  ["Ajayan", 3, 0xb54b30],
  ["Haris (K Mon)", 4, 0x184b48],
  ["Sabu", 5, 0x36312e],
  ["Keshu", 5, 0x36312e]
];

// Photo-accurate character appearance profiles (Adarsh = default)
const DEFAULT_LOOK = {
  skinTone: 0xb87c56,
  hairStyle: "wavyMessy",
  hairColor: 0x141210,
  mustache: "thin",
  beardStyle: "none",
  hasGlasses: false,
  hasBraces: true,
  hasScar: false,
  shirtColor: 0x36312e,
  shirtPattern: "darkCheckered",
  collarStyle: "open",
  sleeveLength: "threeQuarter",
  pantColor: 0x1f2126,
  pantPattern: "fadedBlack",
  shoeColor: 0x1c1e22,
  heightScale: 1.02,
  buildScale: 0.94,
  hasBackpack: true,
  hasIdCard: true,
  hasWatch: false,
  hasChain: false
};

const LOOKS = {
  default: { ...DEFAULT_LOOK },
  "Abin": {
    skinTone: 0xbd825a,
    hairStyle: "sideSweptThick",
    hairColor: 0x12100f,
    mustache: "medium",
    beardStyle: "stubble",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0x5a5042,
    shirtPattern: "corduroy",
    collarStyle: "buttoned",
    sleeveLength: "long",
    pantColor: 0x22262d,
    pantPattern: "darkTrouser",
    shoeColor: 0x202226,
    heightScale: 1.0,
    buildScale: 1.0,
    hasBackpack: false,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false
  },
  "Bibin Raj": {
    skinTone: 0x8a5638,
    hairStyle: "curlyAfro",
    hairColor: 0x111010,
    mustache: "thin",
    beardStyle: "none",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0x9bc0d9,
    shirtPattern: "linenBlue",
    collarStyle: "open",
    sleeveLength: "long",
    pantColor: 0xe8e2d2,
    pantPattern: "creamMundu",
    shoeColor: 0x3a2c22,
    heightScale: 1.0,
    buildScale: 0.90,
    hasBackpack: false,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false
  },
  "Muhammed Ishaque": {
    skinTone: 0x8f593c,
    hairStyle: "taperFade",
    hairColor: 0x131110,
    mustache: "thin",
    beardStyle: "none",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0xdccbb0,
    shirtPattern: "creamUniform",
    collarStyle: "buttoned",
    sleeveLength: "short",
    pantColor: 0x1c2026,
    pantPattern: "darkTrouser",
    shoeColor: 0x16181c,
    heightScale: 0.99,
    buildScale: 0.95,
    hasBackpack: false,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false
  },
  "Akshay": {
    skinTone: 0x88543a,
    hairStyle: "shortCurly",
    hairColor: 0x121010,
    mustache: "medium",
    beardStyle: "jawTrim",
    hasGlasses: false,
    hasBraces: false,
    hasScar: true,
    shirtColor: 0xd6d4ce,
    shirtPattern: "greyPattern",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: 0x1e2128,
    pantPattern: "darkTrouser",
    shoeColor: 0x1b1d22,
    heightScale: 0.98,
    buildScale: 1.15,
    hasBackpack: false,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false
  },
  "Shreyas": {
    skinTone: 0x9b6344,
    hairStyle: "shortWavy",
    hairColor: 0x131110,
    mustache: "none",
    beardStyle: "none",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0xa7c7d9,
    shirtPattern: "blueStripe",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: 0x1c222a,
    pantPattern: "darkTrouser",
    shoeColor: 0x22262e,
    heightScale: 1.01,
    buildScale: 1.10,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: false,
    hasChain: false
  },
  "Aliyar": {
    skinTone: 0xa9714d,
    hairStyle: "sideSweptNeat",
    hairColor: 0x121010,
    mustache: "thick",
    beardStyle: "stubble",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0xe8dfc8,
    shirtPattern: "creamUniform",
    collarStyle: "buttoned",
    sleeveLength: "short",
    pantColor: 0x191d24,
    pantPattern: "darkTrouser",
    shoeColor: 0x181a1f,
    heightScale: 1.03,
    buildScale: 0.89,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: true,
    hasChain: false
  },
  "Ajayan": {
    skinTone: 0xb67b54,
    hairStyle: "curtains",
    hairColor: 0x141210,
    mustache: "medium",
    beardStyle: "goatee",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0xb54b30,
    shirtPattern: "grungePlaid",
    collarStyle: "open",
    sleeveLength: "threeQuarter",
    pantColor: 0x6c8fb2,
    pantPattern: "blueJeans",
    shoeColor: 0xd8d5cc,
    heightScale: 1.02,
    buildScale: 0.94,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: true,
    hasChain: false
  },
  "Haris (K Mon)": {
    skinTone: 0xcfa07a,
    hairStyle: "shortWavy",
    hairColor: 0x111010,
    mustache: "medium",
    beardStyle: "goatee",
    hasGlasses: false,
    hasBraces: false,
    hasScar: false,
    shirtColor: 0x184b48,
    shirtPattern: "tealStripe",
    collarStyle: "open",
    sleeveLength: "short",
    pantColor: 0x1a1e24,
    pantPattern: "darkTrouser",
    shoeColor: 0x1c1f24,
    heightScale: 1.0,
    buildScale: 1.0,
    hasBackpack: true,
    hasIdCard: true,
    hasWatch: false,
    hasChain: true
  },
  "Sabu": { ...DEFAULT_LOOK },
  "Keshu": { ...DEFAULT_LOOK }
};

const MOODS = [
  [0x6c7882, 0xb4bec3, 0xdbe3ec, 0.95], // S1: Overcast monsoon
  [0x35558f, 0xffb27a, 0xffb066, 1.45], // S2: Evening sunset
  [0x4a5866, 0xaab4bc, 0xcfd8e6, 0.85], // S3: Rainy tech fest
  [0x2b2a55, 0xe0786a, 0xff9466, 1.2],  // S4: Dusk operation
  [0x0b1630, 0x49618c, 0x9db8ff, 0.9]   // S5: Night finale
];

const S1 = [
  {
    num: 1,
    title: "ആക്ട് 1 &bull; ഘട്ടം 1 / 16 &bull; പോർട്ടിക്കോ അലാം",
    objective: "വൈവയ്ക്ക് മുൻപ് കിറ്റ് കാണാതായ വിവരം അറിയാൻ മെയിൻ പോർട്ടിക്കോയിലെ അബിനെയും ബിബിൻ രാജിനെയും കാണുക.",
    target: { x: 0, y: 0, z: -6.5 },
    speaker: "അബിൻ & ബിബിൻ രാജ്",
    dialogue: "അളിയാ! പ്രോജക്റ്റ് ബോക്സിൽ ESP32 മൈക്രോകൺട്രോളർ മാത്രമേയുള്ളൂ—സെൻസർ മൊഡ്യൂളും പവർ റിലേയും ആരോ മാറ്റിയിട്ടുണ്ട്! ആദ്യം പടിഞ്ഞാറേ വരാന്തയിലെ അക്ഷയിയെ കണ്ട് CCTV ലോക്ക് ചെക്ക് ചെയ്യാം."
  },
  {
    num: 2,
    title: "ആക്ട് 1 &bull; ഘട്ടം 2 / 16 &bull; പടിഞ്ഞാറേ വരാന്തയിലെ സൂചന",
    objective: "സെൻസർ മൊഡ്യൂൾ എവിടെയാണെന്ന സൂചനയ്ക്കായി പടിഞ്ഞാറേ വരാന്തയിലുള്ള അക്ഷയിയുടെ അടുത്തേക്ക് ചെല്ലുക.",
    target: { x: -18.5, y: 0, z: 4.5 },
    speaker: "അക്ഷയ്",
    dialogue: "രാവിലെ ആരോ ഒരു പ്രോജക്റ്റ് പാക്കറ്റുമായി കിഴക്കേ കാന്റീൻ ഭാഗത്തേക്ക് പോയിട്ടുണ്ട്. പക്ഷേ അവിടെ Jayan P Vijayam സാർ പട്രോൾ ചെയ്യുന്നുണ്ട്—സൂക്ഷിച്ച് പോയി ഇസ്ഹാക്കിനെ കാണൂ!"
  },
  {
    num: 3,
    title: "ആക്ട് 1 &bull; ഘട്ടം 3 / 16 &bull; കാന്റീൻ വിവരശേഖരണം",
    objective: "കട്ടൻ ചായ ബൂസ്റ്റിനും സെൻസർ ലൊക്കേഷനുമായി കിഴക്കുഭാഗത്തുള്ള കാന്റീനിൽ മുഹമ്മദ് ഇസ്ഹാക്കിനെ കാണുക.",
    target: { x: 23.5, y: 0, z: 13.5 },
    speaker: "മുഹമ്മദ് ഇസ്ഹാക്ക്",
    dialogue: "ഈ ചൂട് കട്ടൻ ചായ കുടിക്കൂ! സെൻസർ ബോക്സ് തെക്കേ മുറ്റത്തെ വലിയ മരത്തിനടുത്തുള്ള ബെഞ്ചിൽ വെച്ചിട്ടുണ്ടെന്ന് കേട്ടു. ആദ്യം അവിടെ പോയി സെൻസർ കിറ്റ് എടുക്കുക."
  },
  {
    num: 4,
    title: "ആക്ട് 1 &bull; ഘട്ടം 4 / 16 &bull; തെക്കേ മുറ്റത്തെ സെൻസർ വീണ്ടെടുക്കൽ",
    objective: "തെക്കേ മുറ്റത്തേക്ക് (x: 10, z: 24) നടന്ന് സെൻസർ മൊഡ്യൂൾ കിറ്റ് സുരക്ഷിതമായി എടുക്കുക.",
    target: { x: 10, y: 0, z: 24 },
    speaker: "അറിയിപ്പ്",
    dialogue: "സെൻസർ മൊഡ്യൂൾ കിറ്റ് കൈക്കലാക്കി! ഇനി പടിഞ്ഞാറേ മുറ്റത്തേക്ക് (x: -11, z: 23) നീങ്ങി പവർ റിലേ എവിടെയാണെന്ന് ഉറപ്പാക്കുക."
  },
  {
    num: 5,
    title: "ആക്ട് 1 &bull; ഘട്ടം 5 / 16 &bull; പടിഞ്ഞാറേ മുറ്റത്തെ തിരച്ചിൽ",
    objective: "പടിഞ്ഞാറേ മുറ്റത്തെ മരച്ചുവട്ടിൽ (x: -11, z: 23) എത്തി അടുത്ത സിഗ്നൽ ട്രാക്ക് ചെയ്യുക.",
    target: { x: -11, y: 0, z: 23 },
    speaker: "അബിൻ (റേഡിയോ)",
    dialogue: "പവർ റിലേ ഒന്നാം നിലയിലെ റൗണ്ട് ബാൽക്കണിക്ക് സമീപമാണ്! കിഴക്കേ സ്റ്റെയർകേസ് വഴി മുകളിലേക്ക് കയറാൻ തയ്യാറാകൂ—Viswajith S സാർ മുറ്റത്ത് ശ്രദ്ധിക്കുന്നുണ്ട്."
  },
  {
    num: 6,
    title: "ആക്ട് 2 &bull; ഘട്ടം 6 / 16 &bull; കിഴക്കേ സ്റ്റെയർകേസ് കയറ്റം",
    objective: "കിഴക്കുഭാഗത്തെ സ്റ്റെയർകേസ് (x: 19.4, z: -17.2) കയറി ഒന്നാം നിലയിലേക്ക് പ്രവേശിക്കുക.",
    target: { x: 19.4, y: 2.2, z: -17.2 },
    speaker: "അറിയിപ്പ്",
    dialogue: "സ്റ്റെയർകേസിലൂടെ ഒന്നാം നിലയിലേക്ക് കയറുന്നു! മുകളിൽ Bini B Tr നടക്കുന്നുണ്ട്—ശബ്ദമുണ്ടാക്കാതെ നീങ്ങുക."
  },
  {
    num: 7,
    title: "ആക്ട് 2 &bull; ഘട്ടം 7 / 16 &bull; ഒന്നാം നിലയിലെ കോറിഡോർ",
    objective: "ഒന്നാം നിലയിലെ കിഴക്കേ കോറിഡോറിലൂടെ (x: 14, y: 4.4, z: -15.2) മുന്നോട്ട് നീങ്ങുക.",
    target: { x: 14, y: 4.4, z: -15.2 },
    speaker: "അറിയിപ്പ്",
    dialogue: "കോറിഡോർ കടന്നു! ഇനി ഇടനാഴിയിലൂടെ ഒന്നാം നിലയിലെ ബാൽക്കണിയിലേക്ക് കടക്കണം."
  },
  {
    num: 8,
    title: "ആക്ട് 2 &bull; ഘട്ടം 8 / 16 &bull; ബാൽക്കണിയിൽ നിന്ന് പവർ റിലേ",
    objective: "ഒന്നാം നിലയിലെ ബാൽക്കണിയിൽ (x: -15, y: 4.4, z: -12.7) എത്തി പവർ റിലേ എടുക്കുക.",
    target: { x: -15, y: 4.4, z: -12.7 },
    speaker: "അറിയിപ്പ്",
    dialogue: "പവർ റിലേയും ESP32 ചിപ്പും പൂർണ്ണമായി തിരിച്ചുകിട്ടി! എന്നാൽ എക്സ്റ്റേണൽ വൈവയ്ക്ക് മുൻപ് കോഡ് ഫ്ലാഷ് ചെയ്യാൻ Rafeek Sirajudeen സാറിന്റെ സഹായം വേണം."
  },
  {
    num: 9,
    title: "ആക്ട് 2 &bull; ഘട്ടം 9 / 16 &bull; മഴയും താഴേക്കുള്ള തിരിച്ചിറക്കവും",
    objective: "മഴ പെയ്യാൻ തുടങ്ങിയിരിക്കുന്നു! സ്റ്റെയർകേസ് വഴി താഴെയിറങ്ങി പോർട്ടിക്കോയ്ക്ക് അടുത്തേക്ക് (x: 8, y: 0, z: -9) എത്തുക.",
    target: { x: 8, y: 0, z: -9 },
    speaker: "കാലാവസ്ഥാ മുന്നറിയിപ്പ്",
    dialogue: "പെട്ടെന്ന് മഴ പെയ്യുന്നു! തറയിൽ തെന്നാൻ സാധ്യതയുണ്ട്—സൂക്ഷിച്ച് താഴെയിറങ്ങി Rafeek Sirajudeen സാർ എവിടെയാണെന്ന് നോക്കുക."
  },
  {
    num: 10,
    title: "ആക്ട് 2 &bull; ഘട്ടം 10 / 16 &bull; വാട്ടർ ടാങ്ക് ഭാഗത്തെ രഹസ്യ ചെക്ക്",
    objective: "വടക്കുപടിഞ്ഞാറുള്ള വാട്ടർ ടാങ്ക് ഭാഗത്ത് (x: -32, y: 0, z: -22) പോയി ബാറ്ററി പായ്ക്ക് സുരക്ഷിതമാണോ എന്ന് പരിശോധിക്കുക.",
    target: { x: -32, y: 0, z: -22 },
    speaker: "അറിയിപ്പ്",
    dialogue: "ലിഥിയം ബാറ്ററി പായ്ക്ക് കേടുപാടുകളില്ലാതെ ഇരിക്കുന്നു! ഇനി താഴത്തെ നിലയിലെ സ്റ്റാഫ് ബേയിലേക്ക് മടങ്ങാം."
  },
  {
    num: 11,
    title: "ആക്ട് 3 &bull; ഘട്ടം 11 / 16 &bull; Rafeek Sirajudeen സാറിനെ കാണുക",
    objective: "താഴത്തെ നിലയിലെ മധ്യഭാഗത്തുള്ള (x: -2, y: 0.3, z: -20.5) Rafeek Sirajudeen സാറിനെ കാണുക.",
    target: { x: -2, y: 0.3, z: -20.5 },
    speaker: "Rafeek Sirajudeen",
    dialogue: "നീ എല്ലാ ഭാഗങ്ങളും വീണ്ടെടുത്തല്ലോ! എക്സ്റ്റേണൽ എക്സാമിനർ അടുത്തുവരുന്നുണ്ട്—നമുക്ക് വേഗം ഇലക്ട്രോണിക്സ് ലാബിലേക്ക് നീങ്ങാം."
  },
  {
    num: 12,
    title: "ആക്ട് 3 &bull; ഘട്ടം 12 / 16 &bull; ലാബ് യാത്ര - ആദ്യ ഘട്ടം",
    objective: "Rafeek Sirajudeen സാറിനൊപ്പം പടിഞ്ഞാറേ ഇടനാഴിയിലേക്ക് (x: -22, y: 0, z: -4) നടക്കുക.",
    target: { x: -22, y: 0, z: -4 },
    speaker: "Rafeek Sirajudeen",
    dialogue: "സൂക്ഷിച്ച് നടക്കൂ! Namya മാഡവും Lijo സാറും അടുത്തുള്ള ഇടനാഴികളിൽ നിരീക്ഷിക്കുന്നുണ്ട്. ലാബിന്റെ വാതിലിലേക്ക് വേഗം എത്താം."
  },
  {
    num: 13,
    title: "ആക്ട് 3 &bull; ഘട്ടം 13 / 16 &bull; ഇലക്ട്രോണിക്സ് ലാബ് പ്രവേശനം",
    objective: "ഇലക്ട്രോണിക്സ് ലാബ് വാതിലിനടുത്ത് (x: -25.5, y: 0.3, z: 9.0) എത്തി വാതിൽ തുറന്ന് അകത്തേക്ക് കടക്കുക.",
    target: { x: -25.5, y: 0.3, z: 9.0 },
    speaker: "Rafeek Sirajudeen",
    dialogue: "ലാബ് വാതിൽ തുറന്നു! ഇനി അകത്തേക്ക് കയറി വർക്ക്ബെഞ്ചിലേക്ക് ചെല്ലൂ, ഞാൻ സർക്യൂട്ട് ടെസ്റ്റ് മോഡ് സജ്ജമാക്കാം."
  },
  {
    num: 14,
    title: "ആക്ട് 3 &bull; ഘട്ടം 14 / 16 &bull; സർക്യൂട്ട് കാലിബ്രേഷൻ & വൈവ ക്വിസ്",
    objective: "ലാബ് ബെഞ്ചിൽ (x: -25.5, y: 0.3, z: 16.0) എത്തി Rafeek Sirajudeen സാറിനൊപ്പം ESP32 സർക്യൂട്ട് കാലിബ്രേറ്റ് ചെയ്യുക!",
    target: { x: -25.5, y: 0.3, z: 16.0 },
    speaker: "Rafeek Sirajudeen",
    dialogue: "നമ്മൾ ലാബിൽ എത്തിക്കഴിഞ്ഞു! ഇനി നമുക്ക് ഒരുമിച്ച് 3.3 വോൾട്ട് സർക്യൂട്ട് കാലിബ്രേറ്റ് ചെയ്യാം."
  },
  {
    num: 15,
    title: "ആക്ട് 3 &bull; ഘട്ടം 15 / 16 &bull; സിഗ്നൽ വേരിഫിക്കേഷൻ",
    objective: "ഓസിലോസ്കോപ്പിൽ PWM വേവ്‌ഫോം സ്ഥിരീകരിക്കാൻ ബെഞ്ചിന്റെ വശത്തേക്ക് (x: -25.5, y: 0.3, z: 21.0) നീങ്ങുക.",
    target: { x: -25.5, y: 0.3, z: 21.0 },
    speaker: "Rafeek Sirajudeen",
    dialogue: "PWM ഫ്രീക്വൻസി കൃത്യമാണ്! അവസാന പടിയായി മെയിൻ പവർ സ്വിച്ച് ഓൺ ചെയ്ത് എക്സ്റ്റേണൽ വൈവ പൂർത്തിയാക്കാം."
  },
  {
    num: 16,
    title: "ആക്ട് 3 &bull; ഘട്ടം 16 / 16 &bull; ഫൈനൽ വൈവ പവർ ഓൺ",
    objective: "മെയിൻ പവർ ബെഞ്ചിൽ (x: -23.5, y: 0.3, z: 21.5) എത്തി പ്രോജക്റ്റ് പവർ ഓൺ ആക്കി വൈവ പൂർത്തിയാക്കുക!",
    target: { x: -23.5, y: 0.3, z: 21.5 },
    speaker: "Rafeek Sirajudeen",
    dialogue: "അടിപൊളി! ഓസിലോസ്കോപ്പിൽ കൃത്യമായ സിഗ്നൽ തെളിഞ്ഞു. എക്സ്റ്റേണൽ എക്സാമിനർക്ക് പ്രോജക്റ്റ് നന്നായി ഇഷ്ടപ്പെട്ടു—S+ ഗ്രേഡ് ഉറപ്പ്!"
  }
];

const SEASONS = {
  2: ["സീസൺ 2: കാണാതായ കോഡ്", [1, 0, 3, 2, 4, 5, 6, 7, 8, 9, 3, 10, 11, 12, 13, 15], [
    ["Shreyas", "അളിയാ, ഫേംവെയർ ഫയൽ ആരോ ഡിലീറ്റ് ചെയ്തു! മുറ്റത്തെ സൂചനകൾ നോക്കാം."],
    ["Shreyas", "ബാക്കപ്പ് ഒന്നാം നിലയിലാണെന്ന് അബിൻ പറഞ്ഞു."],
    ["Akshay", "പെൻഡ്രൈവിന്റെ ഒരു ഭാഗം ടാങ്കിനടുത്ത് കണ്ടവരുണ്ട്."],
    ["Shreyas", "കോഡ് കിട്ടി! ഇനി ലാബിൽ ഫ്ലാഷ് ചെയ്യാം."]]],
  3: ["സീസൺ 3: മഴക്കാല ടെക് ഫെസ്റ്റ്", [3, 4, 9, 8, 5, 6, 7, 2, 0, 1, 12, 11, 10, 13, 14, 15], [
    ["Aliyar", "ടെക് ഫെസ്റ്റ് ഇന്നാണ്, മഴയിൽ നമ്മുടെ സ്റ്റാളിലെ പാർട്സ് ചിതറി!"],
    ["Ajayan", "ബാക്കി പാർട്സ് മുകളിലെ ബാൽക്കണി വഴിയിലാണ്."],
    ["Aliyar", "പോർട്ടിക്കോ വഴി ലാബ് ഭാഗത്തേക്ക് നീങ്ങാം."],
    ["Ajayan", "എല്ലാം കിട്ടി! റോബോട്ട് ഓൺ ചെയ്യാം."]]],
  4: ["സീസൺ 4: K Mon ഓപ്പറേഷൻ", [2, 1, 12, 11, 9, 8, 5, 6, 7, 3, 4, 0, 10, 12, 13, 15], [
    ["Haris (K Mon)", "K Mon എത്തി മക്കളേ! നമ്മുടെ ഡ്രോൺ സ്റ്റാഫ് റൂമിൽ പോകും മുൻപ് ഭാഗങ്ങൾ എടുക്കണം."],
    ["Haris (K Mon)", "ശബ്ദമില്ലാതെ ടാങ്ക് വഴി മുകളിലേക്ക്."],
    ["Muhammed Ishaque", "ചായ കുടിച്ചിട്ട് മുറ്റത്തെ ബാറ്ററി നോക്ക്."],
    ["Haris (K Mon)", "ഡ്രോൺ റെഡി! ലാബിൽ ടെസ്റ്റ് ഫ്ലൈറ്റ്."]]],
  5: ["സീസൺ 5: അവസാന പ്രദർശനം", [0, 2, 4, 9, 5, 7, 8, 3, 1, 6, 10, 12, 11, 13, 14, 15], [
    ["Sabu", "അവസാന വർഷ എക്സിബിഷൻ! പവർ ബോർഡിന്റെ ഭാഗങ്ങൾ ക്യാമ്പസിൽ പലയിടത്താണ്."],
    ["Keshu", "ഞാൻ മുകളിൽ സിഗ്നൽ കണ്ടു, വാ!"],
    ["Sabu", "മഴ വരുന്നു, വേഗം ലാബ് ഭാഗത്തേക്ക്."],
    ["Keshu", "നമ്മൾ ഒരുമിച്ച് ജയിച്ചു! അവസാന സ്വിച്ച് ഓൺ ചെയ്യൂ."]]]
};

const QUIZ = {
  2: ["ESP32-ലേക്ക് കോഡ് ഫ്ലാഷ് ചെയ്യാൻ അമർത്തുന്ന ബട്ടൺ?", ["BOOT", "VOL+", "CAPS"]],
  3: ["നനഞ്ഞ സർക്യൂട്ട് കണ്ടാൽ ആദ്യം?", ["പവർ ഓഫ് ചെയ്യുക", "വെള്ളം ഒഴിക്കുക", "വോൾട്ടേജ് കൂട്ടുക"]],
  4: ["ഡ്രോൺ മോട്ടോർ വേഗം നിയന്ത്രിക്കുന്നത്?", ["PWM", "HDMI", "ഫ്യൂസ്"]],
  5: ["LED-ക്കൊപ്പം സീരീസിൽ വേണ്ടത്?", ["റെസിസ്റ്റർ", "സ്പീക്കർ", "ആന്റിന"]]
};

function buildSeason(n) {
  if (n === 1) return S1;
  const [title, route, beats] = SEASONS[n];
  return route.map((w, i) => {
    const [speaker, line] = beats[i >> 2];
    const t = S1[w].target;
    const meet = i % 4 === 0;
    return {
      target: t,
      speaker,
      dialogue: meet ? line : `സൂചന ${i + 1}/16 കിട്ടി. അടുത്ത മഞ്ഞ ബീക്കണിലേക്ക് പോകൂ.`,
      title: `${title} &bull; ഘട്ടം ${i + 1} / 16`,
      objective: `${meet ? speaker + "-നെ കാണുക" : "അടുത്ത സൂചന എടുക്കുക"} (x: ${t.x}, z: ${t.z}${t.y >= 3 ? ", ഒന്നാം നില" : ""})`
    };
  });
}
