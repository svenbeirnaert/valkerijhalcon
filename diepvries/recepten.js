// Ingebouwde receptenlijst. Hoeveelheden zijn per persoon.
// Ingrediënt: "naam;hoeveelheid;eenheid" en eventueel ";trefwoord|trefwoord".
const RECEPTEN = [];
const R = (naam, minuten, ingr, stappen) => RECEPTEN.push({
  naam, minuten, stappen,
  ingr: ingr.map(s => {
    const [n, h, e, t] = s.split(';');
    return { naam: n, hoeveel: +h || 0, eenheid: e || '', tags: t ? t.split('|') : trefwoorden(n) };
  })
});

// Gehakt, burger, worst
R('Spaghetti bolognaise', 45, ['gehakt;125;g', 'spaghetti;100;g', 'tomatenpassata;150;ml;tomatensaus', 'wortel;50;g', 'ajuin;0.5;stuk'], 'Stoof ajuin en wortel, bak het gehakt goed gaar, voeg passata toe en laat 25 minuten pruttelen. Serveer met spaghetti.');
R('Spaghetti met saus uit de diepvries', 20, ['spaghettisaus;200;g;bolognese', 'spaghetti;100;g', 'geraspte kaas;25;g'], 'Warm de saus goed door, kook de spaghetti en werk af met kaas.');
R('Lasagne', 75, ['gehakt;125;g', 'lasagnevellen;50;g', 'tomatenpassata;150;ml;tomatensaus', 'bechamelsaus;120;ml', 'geraspte kaas;40;g'], 'Maak een saus van gebakken gehakt en passata. Leg laagjes met vellen en bechamel, eindig met kaas en bak 40 minuten op 180 °C.');
R('Balletjes in tomatensaus met puree', 50, ['gehakt;150;g', 'tomatenpassata;150;ml;tomatensaus', 'aardappelpuree;250;g;puree|aardappel', 'ajuin;0.5;stuk'], 'Rol balletjes, bak ze rondom bruin en laat ze 20 minuten garen in de tomatensaus. Serveer met puree.');
R('Chili con carne', 45, ['gehakt;125;g', 'kidneybonen;80;g', 'tomatenblokjes;130;g;tomaat|tomatensaus', 'mais;40;g', 'rijst;70;g', 'paprika;0.5;stuk'], 'Bak het gehakt gaar met paprika, voeg tomaat, bonen en mais toe en laat 25 minuten sudderen. Serveer met rijst.');
R('Hachis parmentier', 60, ['gehakt;125;g', 'aardappelpuree;250;g;puree|aardappel', 'wortel;60;g', 'geraspte kaas;25;g'], 'Bak gehakt met wortel gaar, schep in een ovenschaal, dek af met puree en kaas en gratineer 25 minuten op 190 °C.');
R('Hamburgers met frietjes', 30, ['hamburger;1;stuk', 'frietjes;200;g', 'hamburgerbroodje;1;stuk;brood', 'sla en tomaat;60;g;geen'], 'Bak de frietjes, bak de hamburgers volledig gaar en beleg de broodjes.');
R('Worst met wortelstamppot', 40, ['braadworst;1;stuk;worst', 'wortel;150;g', 'aardappelen;250;g;aardappel|puree'], 'Kook wortel en aardappelen gaar en stamp ze fijn. Bak de worst langzaam gaar.');
R('Worst met erwtjes en puree', 35, ['braadworst;1;stuk;worst', 'erwtjes;150;g;erwt', 'aardappelpuree;250;g;puree|aardappel'], 'Bak de worst langzaam gaar, stoof de erwtjes en warm de puree op.');
R('Gehaktbrood met krieken', 70, ['gehakt;170;g', 'krieken;120;g', 'paneermeel;20;g;geen', 'ei;0.3;stuk'], 'Meng gehakt, ei en paneermeel, vorm een brood en bak 50 minuten op 180 °C. Warm de krieken op.');
R('Gevulde wraps met gehakt en mais', 30, ['gehakt;110;g', 'wraps;2;stuk;wrap', 'mais;50;g', 'paprika;0.5;stuk', 'geraspte kaas;25;g'], 'Bak gehakt gaar met paprika en mais, vul de wraps en werk af met kaas.');
R('Macaroni met gehakt en prei', 35, ['gehakt;110;g', 'macaroni;100;g', 'prei;120;g', 'room;50;ml'], 'Bak gehakt gaar, stoof de prei mee, voeg room toe en meng onder de macaroni.');

// Rund, varken, kalf, lam
R('Vlaamse stoofkarbonaden met frietjes', 180, ['stoofvlees;200;g;rund', 'frietjes;200;g', 'bruin bier;150;ml', 'ajuin;1;stuk', 'bruin brood met mosterd;1;snee;brood'], 'Bak het vlees bruin met ajuin, blus met bier, leg het brood met mosterd erop en laat 2,5 uur zacht stoven. Serveer met frietjes.');
R('Biefstuk met frietjes en sla', 25, ['biefstuk;180;g;steak', 'frietjes;200;g', 'sla;50;g;geen'], 'Bak de frietjes. Bak de biefstuk kort in hete boter en laat hem 5 minuten rusten.');
R('Biefstuk met boontjes en kroketten', 30, ['biefstuk;180;g;steak', 'prinsessenbonen;150;g;boontjes', 'aardappelkroketten;5;stuk;kroket'], 'Kook de boontjes beetgaar, bak de kroketten en bak de biefstuk naar smaak.');
R('Roergebakken rund met wokgroenten', 25, ['rundsreepjes;130;g;rund|steak', 'wokgroenten;200;g;wok|groentemix', 'noedels;70;g', 'sojasaus;1;el'], 'Wok het vlees kort op hoog vuur, voeg de groenten toe en meng met noedels en sojasaus.');
R('Kotelet met spruitjes en aardappelen', 40, ['kotelet;1;stuk;varken', 'spruitjes;200;g', 'aardappelen;250;g;aardappel|puree'], 'Kook spruitjes en aardappelen. Bak de koteletten goudbruin en gaar.');
R('Kotelet met bloemkool in witte saus', 40, ['kotelet;1;stuk;varken', 'bloemkool;200;g', 'melk;100;ml', 'bloem;10;g', 'aardappelen;250;g;aardappel|puree'], 'Kook bloemkool en aardappelen, maak een witte saus van boter, bloem en melk, en bak de koteletten gaar.');
R('Varkenshaasje met champignonsaus', 35, ['varkenshaasje;160;g;varken', 'champignons;120;g', 'room;60;ml', 'aardappelkroketten;5;stuk;kroket|friet|puree'], 'Bak het haasje rondom en gaar het 12 minuten in de oven. Stoof champignons, voeg room toe en serveer met kroketten.');
R('Varkensgebraad met erwtjes en wortelen', 80, ['varkensgebraad;180;g;varken', 'erwtjes;100;g;erwt', 'wortel;100;g', 'aardappelkroketten;5;stuk;kroket|aardappel|puree'], 'Braad het vlees 60 minuten op 180 °C. Stoof de groenten en bak de kroketten.');
R('Lamskoteletten met boontjes', 35, ['lamskotelet;3;stuk;lam', 'boontjes;150;g', 'aardappelen;250;g;aardappel|puree', 'look;1;teen'], 'Bak de lamskoteletten met look kort en krachtig. Serveer met boontjes en aardappelen.');
R('Kalfsblanquette', 100, ['kalfsvlees;180;g;kalf', 'wortel;80;g', 'champignons;80;g', 'room;50;ml', 'rijst;70;g'], 'Laat het vlees met wortel 75 minuten zacht garen, voeg champignons en room toe en serveer met rijst.');
R('Konijn met pruimen', 110, ['konijn;250;g', 'gedroogde pruimen;40;g;geen', 'bruin bier;150;ml', 'aardappelkroketten;5;stuk;kroket|aardappel|friet'], 'Braad het konijn bruin, blus met bier, voeg pruimen toe en laat 90 minuten stoven.');
R('Tartiflette met spekjes', 60, ['spekjes;70;g;spek', 'aardappelen;250;g;aardappel', 'reblochonkaas;70;g;geen', 'ajuin;0.5;stuk'], 'Bak spek en ajuin, meng met gekookte aardappelen, leg er kaas op en bak 25 minuten op 200 °C.');
R('Pasta carbonara', 20, ['spekjes;60;g;spek', 'spaghetti;100;g', 'eieren;1;stuk;geen', 'parmezaanse kaas;25;g;geen'], 'Bak het spek krokant. Meng de hete pasta van het vuur met ei, kaas en spek.');

// Gevogelte
R('Kip met appelmoes en frietjes', 60, ['kippenbouten;1;stuk;kip', 'frietjes;200;g', 'appelmoes;150;g;geen'], 'Braad de kip 45 minuten op 200 °C tot ze volledig gaar is. Bak de frietjes en serveer met appelmoes.');
R('Vol-au-vent', 60, ['kip;150;g', 'champignons;80;g', 'gehaktballetjes;50;g;gehakt', 'room;60;ml', 'bladerdeegkoekje;1;stuk;geen'], 'Pocheer de kip gaar, maak een roomsaus met het kookvocht en voeg kip, balletjes en champignons toe.');
R('Kipcurry met rijst', 35, ['kipfilet;140;g;kip|kalkoen', 'kokosmelk;120;ml', 'currypasta;15;g;geen', 'rijst;70;g'], 'Bak de kip aan, voeg currypasta en kokosmelk toe en laat 15 minuten garen. Serveer met rijst.');
R('Kip met broccoli en rijst', 35, ['kipfilet;140;g;kip|kalkoen', 'broccoli;180;g', 'rijst;70;g', 'sojasaus;1;el'], 'Bak de kip volledig gaar, stoom de broccoli en meng met rijst en sojasaus.');
R('Kipwok met noedels', 25, ['kipfilet;130;g;kip|kalkoen', 'wokgroenten;200;g;wok|groentemix', 'noedels;70;g', 'sojasaus;1;el'], 'Bak de kip gaar, wok de groenten kort mee en meng met noedels en sojasaus.');
R('Gentse waterzooi', 55, ['kip;160;g', 'soepgroenten;150;g;soepgroenten|prei|wortel', 'aardappelen;200;g;aardappel', 'room;60;ml'], 'Laat kip, groenten en aardappelen in bouillon garen en werk af met room.');
R('Kip met spinaziepuree', 40, ['kipfilet;150;g;kip|kalkoen', 'spinazie;150;g', 'aardappelpuree;250;g;puree|aardappel'], 'Bak de kip volledig gaar. Stoof de spinazie en meng ze onder de puree.');
R('Kippenwraps', 25, ['kipfilet;120;g;kip|kalkoen', 'wraps;2;stuk;wrap', 'paprika;0.5;stuk', 'sla;30;g;geen'], 'Bak reepjes kip gaar met paprika en rol ze in de wraps met sla.');
R('Kip-preitaart', 60, ['kipfilet;100;g;kip|kalkoen', 'prei;120;g', 'bladerdeeg;60;g;bladerdeeg|taartdeeg', 'eieren;1;stuk;geen', 'room;60;ml'], 'Bak kip gaar, stoof de prei, meng met ei en room en bak 35 minuten op 190 °C in het deeg.');
R('Kalkoen met kroketten en witloof', 45, ['kalkoenfilet;150;g;kalkoen|kip', 'witloof;2;stuk', 'aardappelkroketten;5;stuk;kroket'], 'Stoof het witloof zacht, bak de kalkoen volledig gaar en serveer met kroketten.');
R('Eendenborst met rode kool', 35, ['eendenborst;170;g;eend', 'rode kool;180;g;rodekool', 'aardappelkroketten;5;stuk;kroket|puree'], 'Bak de eend op de velkant krokant en laat rusten. Warm de rode kool op en bak de kroketten.');
R('Kipnuggets met frietjes', 25, ['kipnuggets;6;stuk;nugget', 'frietjes;200;g', 'rauwkost;80;g;geen'], 'Bak nuggets en frietjes in de oven of airfryer en serveer met rauwkost.');

// Vis
R('Zalm met spinazie en puree', 30, ['zalm;140;g', 'spinazie;180;g', 'aardappelpuree;250;g;puree|aardappel'], 'Bak de zalm 12 minuten op 190 °C, stoof de spinazie en warm de puree op.');
R('Pasta met zalm en broccoli', 25, ['zalm;110;g', 'pasta;100;g', 'broccoli;130;g', 'room;60;ml'], 'Kook pasta en broccoli samen, bak de zalm en meng alles met room.');
R('Zalm met prei uit de oven', 35, ['zalm;140;g', 'prei;150;g', 'aardappelen;250;g;aardappel|puree', 'room;50;ml'], 'Stoof de prei met room, leg de zalm erop en bak 15 minuten op 190 °C.');
R('Kabeljauw met preipuree', 35, ['kabeljauw;150;g;wittevis', 'prei;150;g', 'aardappelpuree;250;g;puree|aardappel'], 'Stoof de prei en meng met de puree. Bak de vis tot hij in vlokken uiteenvalt.');
R('Vispannetje', 40, ['witte vis;100;g;wittevis|vismix', 'garnalen;50;g;garnaal', 'room;80;ml', 'aardappelpuree;250;g;puree|aardappel', 'geraspte kaas;20;g'], 'Gaar vis en garnalen in roomsaus, schep in een ovenschaal met puree en gratineer met kaas.');
R('Witte vis met tomaat en paprika', 35, ['witte vis;150;g;wittevis', 'tomatenblokjes;130;g;tomaat|tomatensaus', 'paprika;0.5;stuk', 'rijst;70;g'], 'Stoof tomaat en paprika, leg de vis erin en laat 12 minuten garen. Serveer met rijst.');
R('Scampi in lookroomsaus', 25, ['scampi;130;g;garnaal', 'look;2;teen', 'room;80;ml', 'tagliatelle;100;g'], 'Bak de scampi met look tot ze roze zijn, voeg room toe en serveer met tagliatelle.');
R('Scampiwok met noedels', 20, ['scampi;120;g;garnaal', 'wokgroenten;200;g;wok|groentemix', 'noedels;70;g', 'sojasaus;1;el'], 'Bak de scampi, wok de groenten kort en meng met noedels en sojasaus.');
R('Paella', 50, ['zeevruchtenmix;100;g;vismix|garnaal|mossel', 'kip;80;g', 'erwtjes;50;g;erwt', 'paellarijst;80;g;geen', 'paprika;0.5;stuk'], 'Bak de kip, voeg rijst, paprika en bouillon toe en gaar de zeevruchten en erwten de laatste 8 minuten mee.');
R('Vissticks met spinazie en puree', 25, ['vissticks;4;stuk;visstick', 'spinazie;180;g', 'aardappelpuree;250;g;puree|aardappel'], 'Bak de vissticks krokant, stoof de spinazie en warm de puree op.');
R('Mosselen met frietjes', 35, ['mosselen;1;kg', 'frietjes;200;g', 'soepgroenten;100;g;soepgroenten|selder|prei'], 'Stoof de groenten, voeg de mosselen toe en kook ze tot ze open zijn. Serveer met frietjes.');
R('Pasta met tonijn en tomaat', 25, ['tonijn;90;g', 'pasta;100;g', 'tomatenblokjes;130;g;tomaat|tomatensaus', 'olijven;20;g'], 'Laat de tomatensaus pruttelen, gaar de tonijn mee en meng met pasta.');

// Groenten, brood, rest
R('Groentesoep met brood', 40, ['soepgroenten;200;g;soepgroenten|groentemix', 'groentebouillon;300;ml;geen', 'brood;2;snee'], 'Laat de groenten 20 minuten koken in bouillon, mix en serveer met brood.');
R('Erwtensoep', 45, ['erwten;180;g;erwt', 'prei;50;g', 'groentebouillon;300;ml;geen', 'spekjes;30;g;spek'], 'Kook erwten en prei 15 minuten in bouillon, mix en werk af met krokante spekjes.');
R('Pompoensoep', 40, ['pompoen;220;g', 'ajuin;0.5;stuk', 'groentebouillon;300;ml;geen', 'brood;2;snee'], 'Stoof ajuin en pompoen, kook gaar in bouillon en mix glad.');
R('Broccolisoep', 30, ['broccoli;200;g', 'groentebouillon;300;ml;geen', 'smeerkaas;25;g;geen', 'brood;2;snee'], 'Kook de broccoli gaar in bouillon, mix met de kaas en serveer met brood.');
R('Quiche met prei en spek', 60, ['prei;120;g', 'spekjes;50;g;spek|ham', 'taartdeeg;60;g;taartdeeg|bladerdeeg', 'eieren;1;stuk;geen', 'room;60;ml'], 'Stoof prei en spek, meng met ei en room en bak 35 minuten op 190 °C in het deeg.');
R('Spinazietaart met feta', 50, ['spinazie;150;g', 'bladerdeeg;60;g;bladerdeeg|taartdeeg', 'feta;50;g;geen', 'eieren;1;stuk;geen'], 'Meng uitgelekte spinazie met feta en ei, vul het deeg en bak 35 minuten op 190 °C.');
R('Pasta met spinazie en roomkaas', 20, ['spinazie;150;g', 'pasta;100;g', 'roomkaas;50;g;geen'], 'Laat de spinazie slinken, roer de roomkaas erdoor en meng met pasta.');
R('Witloof met ham en kaassaus', 60, ['witloof;2;stuk', 'ham;2;snee', 'melk;150;ml', 'bloem;12;g', 'geraspte kaas;40;g', 'aardappelpuree;250;g;puree|aardappel'], 'Stoof het witloof, rol het in ham, overgiet met kaassaus en gratineer. Serveer met puree.');
R('Bloemkoolgratin met ham', 45, ['bloemkool;250;g', 'ham;1.5;snee', 'melk;120;ml', 'bloem;10;g', 'geraspte kaas;40;g'], 'Kook de bloemkool beetgaar, overgiet met kaassaus en ham en gratineer 20 minuten op 200 °C.');
R('Groentecurry met kikkererwten', 35, ['wokgroenten;200;g;wok|groentemix|bloemkool|broccoli', 'kikkererwten;80;g;peulvrucht', 'kokosmelk;120;ml', 'currypasta;15;g;geen', 'rijst;70;g'], 'Stoof groenten met currypasta, voeg kokosmelk en kikkererwten toe en serveer met rijst.');
R('Ratatouille met rijst', 45, ['courgette;100;g', 'aubergine;100;g', 'paprika;0.5;stuk', 'tomatenblokjes;130;g;tomaat|tomatensaus', 'rijst;70;g'], 'Stoof alle groenten zacht met look en tomaat en serveer met rijst.');
R('Boontjessalade met spek en aardappel', 35, ['prinsessenbonen;170;g;boontjes', 'spekjes;60;g;spek', 'aardappelen;250;g;aardappel', 'azijn;1;el;geen'], 'Kook boontjes en aardappelen, bak het spek uit en meng alles met een scheut azijn (Luikse salade).');
R('Gebakken rijst met erwtjes en ei', 20, ['rijst;80;g', 'erwtjes;80;g;erwt|groentemix', 'eieren;1;stuk;geen', 'sojasaus;1;el'], 'Bak de gekookte rijst met de erwtjes, roer het ei erdoor en breng op smaak met sojasaus.');
R('Croque monsieur', 15, ['brood;4;snee', 'ham;2;snee', 'kaas;50;g'], 'Beleg het brood met ham en kaas en bak goudbruin.');
R('Pizza met zelfgekozen beleg', 30, ['pizzadeeg;200;g', 'tomatenpassata;60;ml;tomatensaus', 'mozzarella;80;g;geen', 'ham;1;snee'], 'Rol het deeg uit, beleg en bak 12 minuten op 230 °C.');
R('Pasta met pesto en kip', 25, ['pesto;40;g', 'pasta;100;g', 'kipfilet;110;g;kip|kalkoen'], 'Bak de kip volledig gaar en meng met pasta en pesto.');
R('Hartige pannenkoeken met ham en kaas', 20, ['pannenkoeken;2;stuk;pannenkoek', 'ham;2;snee', 'kaas;50;g'], 'Beleg de pannenkoeken, vouw dicht en warm 10 minuten in de oven tot de kaas smelt.');
