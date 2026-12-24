// Productgroepen, bewaartijden en herkenning op naam.
// Bewaartijden zijn richtwaarden voor de beste kwaliteit bij -18 °C.
// Bronnen: VRT NWS (28/11/2023), Testaankoop "Invriezen", Voedingscentrum via Radar, BORA (room).
const GROEPEN = {
  bereid:    { naam: 'Bereid gerecht',      kort: 'Bereid',      maanden: 3,  schuif: [1, 2], kleur: '#c4622d' },
  soep:      { naam: 'Soep & saus',         kort: 'Soep & saus', maanden: 3,  schuif: [1], kleur: '#d39a2a' },
  vlees:     { naam: 'Vlees',               kort: 'Vlees',       maanden: 4,  schuif: [6], kleur: '#a8323e' },
  gevogelte: { naam: 'Gevogelte',           kort: 'Gevogelte',   maanden: 9,  schuif: [6], kleur: '#d9857b' },
  vis:       { naam: 'Vis & zeevruchten',   kort: 'Vis',         maanden: 3,  schuif: [6], kleur: '#2f6f9f' },
  groenten:  { naam: 'Groenten & kruiden',  kort: 'Groenten',    maanden: 12, schuif: [4], kleur: '#3f7f46' },
  fruit:     { naam: 'Fruit',               kort: 'Fruit',       maanden: 12, schuif: [7], kleur: '#8c3f7d' },
  brood:     { naam: 'Brood & gebak',       kort: 'Brood',       maanden: 1,  schuif: [3], kleur: '#9a6b3b' },
  snacks:    { naam: 'Snacks',              kort: 'Snacks',      maanden: 6,  schuif: [3], kleur: '#b8860b' },
  aardappel: { naam: 'Aardappel & friet',   kort: 'Aardappel',   maanden: 6,  schuif: [5], kleur: '#c9a227' },
  ijsblok:   { naam: 'IJsblokjes',          kort: 'IJsblokjes',  maanden: 12, schuif: [2], kleur: '#7fb7c9' },
  ijs:       { naam: 'IJs & dessert',       kort: 'IJs',         maanden: 12, schuif: [7], kleur: '#4d9aa8' },
  andere:    { naam: 'Andere',              kort: 'Andere',      maanden: 3,  schuif: [3], kleur: '#6a7478' }
};
const AANTAL_SCHUIVEN = 7;

const plat = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Eerste regel die past, wint. [patroon, groep, maanden, omschrijving]
const REGELS = [
  [/(vlees|kip|vis|zalm|bal|worst|konijn|rosbief).* (met|in) .*(saus|puree|rijst|frit|friet|aardappel)/, 'bereid', 3, 'Bereide gerechten'],
  [/visstick|fishstick/, 'vis', 6, 'Vissticks'],
  [/groenteburger|veggie|vegetarisch/, 'snacks', 6, 'Snacks'],
  [/(kaas|garnaal|garnalen|vlees|kip|kippen|kalfs|groente)[ -]?kroket|nugget|frikandel|bitterbal|loempia|mini.?snack|snack|kaasbal|onion ring|uienring/, 'snacks', 6, 'Snacks'],
  [/kroket|\bfriet|\bfrit|patat|aardappel|rosti|pommes|wedges|\bpuree\b/, 'aardappel', 6, 'Aardappelproducten'],
  [/soep(?!groente|bal)|bouillon|bisque|\bfond\b/, 'soep', 3, 'Soep'],
  [/stoof(?!vlees)|stoverij|carbonade|lasagne|lasagna|vol.?au.?vent|videe|koninginnenhapje|blanquette|curry|chili|ovenschotel|goulash|moussaka|cannelloni|ravioli|tortellini|hutsepot|waterzooi|gebakken rijst|nasi|bami|paella|couscous|quiche|bal(len|letjes)? in|bereid|maaltijd|restje|kliekje|hachis|parmentier|stamppot|macaroni|spaghetti met|pasta met|tajine|ragout|risotto/, 'bereid', 3, 'Bereide gerechten'],
  [/bolognaise|bolognese|spaghettisaus|pastasaus|saus|pesto|tomatensaus/, 'soep', 3, 'Saus'],
  [/pizzadeeg|brooddeeg/, 'brood', 3, 'Rauw brood- of pizzadeeg'],
  [/bladerdeeg|kruimeldeeg|taartdeeg|filodeeg|deeg/, 'brood', 6, 'Deeg'],
  [/pizza|flammkuchen|tarte flambee/, 'bereid', 3, 'Bereide gerechten'],
  [/ijsblok/, 'ijsblok', 12, 'IJsblokjes'],
  [/ijsbergsla/, 'groenten', 12, 'Groenten'],
  [/\bijs\b|ijsje|roomijs|ijstaart|sorbet|frisco|magnum|ijslolly|waterijs/, 'ijs', 12, 'IJs'],
  [/slagroomtaart|roomtaart|boterroom|eclair|soes|tiramisu|bavarois/, 'ijs', 1, 'Gebak met room'],
  [/fruittaart|appeltaart/, 'brood', 3, 'Fruittaart'],
  [/pannenkoek|pannekoek|koekje|wafel/, 'brood', 6, 'Koekjes en pannenkoeken'],
  [/brood|pistolet|baguette|stokbrood|croissant|sandwich|bagel|ciabatta|focaccia|toast|cake|taart|muffin|brownie|koffiekoek|wrap|tortilla|\bpita|naan/, 'brood', 1, 'Brood'],
  [/mossel/, 'vis', 4, 'Mosselen'],
  [/garnaal|garnalen|scampi|gamba/, 'vis', 3, 'Garnalen en scampi'],
  [/zalm|makreel|haring|tonijn|sardien|paling|forel|heilbot/, 'vis', 3, 'Vette vis'],
  [/kabeljauw|koolvis|\bschol|\btong\b|pladijs|tilapia|pangasius|zeebaars|\brog\b|tarbot|schelvis|wijting|heek|zeeduivel|dorade|victoriabaars/, 'vis', 6, 'Magere vis'],
  [/inktvis|calamar|octopus|krab|kreeft|coquille|jakobs|schelp|zeevrucht/, 'vis', 6, 'Schaaldieren'],
  [/\bvis|vis\b/, 'vis', 3, 'Vis'],
  [/kipgehakt|kippengehakt|kippenworst|kipworst|kippenburger|kipburger/, 'gevogelte', 3, 'Gemalen kip'],
  [/gehakt|hamburger|burger|worst|merguez|chipolata|slavink|balletjes|vogelnest|cordon/, 'vlees', 3, 'Gehakt, worst en hamburgers'],
  [/kalkoen|\bkip|kippe|\bhaan|parelhoen|eend|fazant|kwartel|gevogelte|duif/, 'gevogelte', 9, 'Kip en gevogelte'],
  [/spek|buikspek|ribbetje|spare.?rib|bacon/, 'vlees', 2, 'Vet varkensvlees'],
  [/\blam|lams/, 'vlees', 3, 'Lamsvlees'],
  [/\bham\b|varken|kotelet|orloff|mignonette/, 'vlees', 4, 'Varkensvlees'],
  [/kalf|kalfs|entrecote|cote a l.?os/, 'vlees', 6, 'Kalfsvlees en entrecote'],
  [/rund|stoofvlees|steak|biefstuk|rosbief|carpaccio|filet pur|chateaubriand/, 'vlees', 9, 'Rundvlees'],
  [/paard|\bhert|\bree\b|everzwijn|\bwild|konijn|\bhaas/, 'vlees', 4, 'Wild en konijn'],
  [/vlees/, 'vlees', 4, 'Vlees'],
  [/framboos|frambozen|aardbei|braam|bramen|blauwe bes|bosbes|\bbes|kriek|\bkers|kersen|mango|ananas|banaan|bananen|\bappel|\bpeer|\bperen|perzik|pruim|rabarber|fruit|abrikoos|druif|druiven|meloen|citroen|limoen|avocado|smoothie/, 'fruit', 12, 'Fruit'],
  [/kikkererwt|linzen|kidneybo|bruine bonen|witte bonen|peulvrucht/, 'groenten', 3, 'Gekookte peulvruchten'],
  [/spinazie|erwt|wortel|broccoli|bloemkool|prei|ajuin|\bui\b|\buien|sjalot|look|paprika|boon|bonen|boontjes|spruit|witloof|kool|champignon|paddenstoel|courgette|aubergine|tomaat|tomaten|mais|pompoen|selder|venkel|schorseneer|asperge|sla\b|groente|wok|peterselie|basilicum|kruiden|bieslook|dille|koriander|gember|chilipeper|biet|andijvie|knolselder|pastinaak|artisjok|edamame/, 'groenten', 12, 'Groenten'],
  [/rijst/, 'bereid', 3, 'Gekookte rijst'],
  [/pasta|noedel|gnocchi/, 'bereid', 3, 'Bereide pasta'],
  [/\broom\b|slagroom/, 'andere', 3, 'Room'],
  [/kaas|boter|melk|\bei\b|eiwit|yoghurt|gist/, 'andere', 3, 'Zuivel en andere']
];
function herken(naam) {
  const n = plat(naam);
  if (n.trim().length < 2) return null;
  for (const [re, groep, maanden, wat] of REGELS) if (re.test(n)) return { groep, maanden, wat };
  return null;
}
function bewaartijd(naam, groep) {
  const h = herken(naam);
  if (h && h.groep === groep) return { maanden: h.maanden, wat: h.wat };
  return { maanden: GROEPEN[groep].maanden, wat: GROEPEN[groep].naam };
}

// Trefwoorden waarmee recepten en diepvriesproducten elkaar vinden.
const TREFWOORDEN = {
  gehakt: /gehakt|balletjes/, burger: /burger/, worst: /worst|chipolata|merguez/,
  kip: /\bkip|kippe/, kalkoen: /kalkoen/, eend: /eend/,
  rund: /rund|stoofvlees/, steak: /steak|biefstuk|entrecote|filet pur|cote a l/, varken: /varken|kotelet|mignonette/, spek: /spek|bacon/, ham: /\bham\b/, lam: /\blam|lams/, kalf: /kalf/, konijn: /konijn/,
  zalm: /zalm/, wittevis: /kabeljauw|koolvis|schelvis|tilapia|pangasius|wijting|heek|zeebaars|pladijs|\btong\b|\bschol|visfilet|witte vis/, tonijn: /tonijn/, garnaal: /garnaal|garnalen|scampi|gamba/, mossel: /mossel/, visstick: /visstick|fishstick/, vismix: /vismix|zeevrucht|vispannetje/,
  spinazie: /spinazie/, erwt: /(^|[^r])erwt|doperwt/, wortel: /wortel/, broccoli: /broccoli/, bloemkool: /bloemkool/, prei: /prei/, ajuin: /ajuin|\bui\b|\buien|sjalot/, look: /\blook\b/, paprika: /paprika/, boontjes: /prinsess|sperzie|boontjes|snijbo/, spruit: /spruit/, witloof: /witloof/, rodekool: /rode ?kool/, champignon: /champignon|paddenstoel/, courgette: /courgette/, aubergine: /aubergine/, tomaat: /tomaat|tomaten(?!s)/, mais: /mais/, pompoen: /pompoen/, wok: /wok|roerbak/, soepgroenten: /soepgroente/, groentemix: /groentemix|gemengde groente|^groenten?$/, peulvrucht: /kikkererwt|linzen/, bonen: /kidneybo|bruine bonen|rode bonen/, kruiden: /peterselie|basilicum|kruiden|bieslook|dille|koriander/, selder: /selder/,
  friet: /\bfriet|\bfrit/, kroket: /aardappelkroket|^kroket/, puree: /puree/, aardappel: /aardappel(?!kroket)|\bpatat/, nugget: /nugget/,
  brood: /brood|pistolet|baguette|ciabatta|toast|sandwich/, wrap: /wrap|tortilla/, pita: /\bpita|naan/, bladerdeeg: /bladerdeeg/, taartdeeg: /kruimeldeeg|taartdeeg|quichedeeg/, pizzadeeg: /pizzadeeg/, pannenkoek: /pannenkoek|pannekoek/,
  bolognese: /bolog|spaghettisaus/, tomatensaus: /tomatensaus|pastasaus/, pesto: /pesto/, rijst: /rijst/, kaas: /kaas/, room: /\broom\b/,
  roodfruit: /framb|aardbei|bosbes|braam|bramen|blauwe bes|rood fruit|bosvruchten/, krieken: /kriek|\bkers|kersen/, banaan: /banaan|bananen/, mango: /mango/, appel: /\bappel/, vanilleijs: /vanille-?ijs|roomijs/
};
function trefwoorden(naam, groep) {
  const n = plat(naam), uit = [];
  // Een kant-en-klaar gerecht is geen ingrediënt: "kippensoep" is geen kip.
  if (groep === 'bereid' && !/^(gekookte )?rijst/.test(n)) return uit;
  if (groep === 'soep') return ['bolognese', 'tomatensaus', 'pesto'].filter(t => TREFWOORDEN[t].test(n));
  if (groep === 'snacks' || groep === 'aardappel') return ['friet', 'kroket', 'puree', 'aardappel', 'nugget'].filter(t => TREFWOORDEN[t].test(n));
  for (const t in TREFWOORDEN) if (TREFWOORDEN[t].test(n)) uit.push(t);
  return uit;
}
// Deze alleen zijn te weinig om een maaltijd op te bouwen.
const BIJROL = new Set(['ajuin', 'look', 'kruiden', 'room', 'selder']);
