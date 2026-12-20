/* =========================================================
   FILMPJES OP DE PAGINA "GESCHIEDENIS"
   =========================================================
   Dit is het enige bestand dat je moet aanpassen.

   - Er staat elke 14 dagen een ander filmpje op de pagina,
     in de volgorde van deze lijst. Na het laatste filmpje
     begint de lijst weer van voren.
   - Een filmpje toevoegen: kopieer een regel, plak ze waar
     je wilt en vervang de link, de titel en het kanaal.
     Een gewone YouTube-link, een youtu.be-link of een
     shorts-link: alles werkt.
   - Een filmpje weghalen: verwijder de hele regel.
   - Elke regel eindigt met een komma.
   ========================================================= */

const FILMPJES_START = "2027-01-04";   // de dag waarop filmpje 1 verschijnt (jaar-maand-dag)
const FILMPJES_DAGEN = 14;             // om de hoeveel dagen het filmpje wisselt

const FILMPJES = [
  // [ "link",                                       "titel",                                                   "kanaal" ],
  [ "https://youtu.be/NI3Fbm20Bkg",                  "Falconry Through the Ages",                               "English Heritage" ],
  [ "https://youtu.be/BDDofIemWWg",                  "Erfgoed in Vlaanderen: Valkerij (lange versie)",          "Vlaamse Unesco Commissie" ],
  [ "https://youtu.be/_O9i1d1qhZY",                  "The History of British Falconry",                         "Owl Adventures" ],
  [ "https://youtu.be/1T9FRUVImjw",                  "De valkerij",                                             "Team geschiedenis" ],
  [ "https://youtu.be/tDEfX4nByYM",                  "A Short History of Falconry with Chris Davis",            "UMass Amherst Libraries" ],
  [ "https://youtu.be/kirCU3UImsA",                  "The Art of Falconry",                                     "Outdoor Idaho" ],
  [ "https://youtu.be/M_HDNMlCauo",                  "Erik De Bruyn: Valkerij als hobby",                       "Aansteker Zuidrand" ],
  [ "https://youtu.be/5BJD9S7o5cg",                  "Wat doet een valkenier?",                                 "Mijnzzp" ],
  [ "https://youtube.com/shorts/Z_ESis0wIVc",        "Falconry History and Cultural Impact",                    "MinatLeo" ],
  [ "https://youtu.be/rg4LRfih-Uk",                  "What Do You Know of Falconry?",                           "journomedia" ],
  [ "https://youtu.be/GJzO4utJKK0",                  "How To Become a Falconer",                                "International Raptor & Falconry Center" ],
  [ "https://youtube.com/shorts/QQi4c2TnwRM",        "One Day in the Life of a Medieval Falconer",              "A Day in the Past" ],
  [ "https://www.youtube.com/watch?v=WSSJIb20m3U",   "Falconry, a living human heritage",                       "UNESCO" ],
];
