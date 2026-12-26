// Tréninkový program inspirovaný rutinou Dylana Blanca (upper/lower 4–5×
// týdně + LISS), přestavěný na 3 celotělové dny (Po / St / Pá, 90 min v GYM28)
// pro začátečníka.
//
// Každý cvik má dva rozsahy opakování:
//   reps    = začátečnický rozsah (týdny 1–6, lehčí váhy, víc opakování)
//   repsAdv = Dylanův rozsah (od týdne 7 – „teď už trénuješ jako on")
//
// unit: 'db'  = jednoručky, váha na jednu ruku
//       'kg'  = osa / stroj / kladka / jedna jednoručka, celková váha
//       'bw'  = vlastní váha (progrese přes opakování)
//       'sec' = výdrž v sekundách
// eq:   jaké závaží se nakládá (podle toho appka nabízí jen váhy, které v gymu jsou)
//       'db' = jednoručky · 'bar' = osa s kotouči · 'ez' = EZ osa · 'machine' = stroj / kladka (výchozí pro 'kg')
// need: co ke cviku potřebuješ
// alts: náhrady, když vybavení chybí nebo je obsazené (dají se ťuknutím vyměnit)
export const EXERCISES = {
  squat: {
    name: 'Dřep s osou na zádech',
    en: 'Barbell back squat',
    muscles: 'Stehna, hýždě, střed těla – král cviků',
    need: 'osa + stojan na dřepy',
    unit: 'kg', eq: 'bar', startKg: 20, inc: 2.5, reps: [8, 10], repsAdv: [5, 7], rest: 150, compound: true,
    how: [
      'Osu polož na horní část trapézů (ne na krk), úchop o něco širší než ramena.',
      'Vyndej osu ze stojanu, udělej 2 kroky vzad, chodidla na šíři ramen, špičky mírně ven.',
      'Nadechni se do břicha a zpevni ho, jako bys čekal ránu.',
      'Sedni si dolů mezi paty, kolena tlač ven ve směru špiček.',
      'Jdi aspoň do vodorovné stehen, pak se vytlač přes celé chodidlo nahoru.',
    ],
    cues: ['Hrudník nahoru', 'Kolena ven', 'Paty na zemi', 'Začni s prázdnou osou (20 kg) – fakt'],
    alts: ['gobletSquat', 'smithSquat', 'hackSquat', 'legPress'],
  },
  inclineDb: {
    name: 'Tlak s jednoručkami na šikmé lavici',
    en: 'Incline dumbbell press',
    muscles: 'Horní část hrudníku, přední ramena, triceps',
    need: 'jednoručky + polohovatelná lavice',
    unit: 'db', startKg: 10, inc: 2, reps: [8, 12], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Lavici nastav na 30° (ne víc – jinak jedou hlavně ramena).',
      'Lopatky stáhni k sobě a dolů, jako bys je chtěl dát do zadních kapes.',
      'Jednoručky spouštěj k hornímu okraji hrudníku, lokty asi 45° od těla.',
      'Dole krátká pauza, pak tlač nahoru a mírně k sobě.',
    ],
    cues: ['Lopatky celou dobu přimáčknuté', 'Spouštěj 2–3 sekundy', 'Nahoře neťukej činkami'],
    alts: ['smithIncline', 'inclineMachine', 'pushup'],
  },
  latPulldown: {
    name: 'Stahování horní kladky k hrudníku',
    en: 'Lat pulldown',
    muscles: 'Široký sval zádový (šířka zad, „V"), biceps',
    need: 'stroj s horní kladkou a širokou tyčí',
    unit: 'kg', startKg: 30, inc: 5, reps: [10, 12], repsAdv: [10, 12], rest: 90, compound: true,
    how: [
      'Úchop o něco širší než ramena.',
      'Sedni si, stehna zapři pod válce, mírně se zakloň (asi 15°).',
      'Táhni lokty dolů k bokům, tyč jde k hornímu okraji hrudníku.',
      'Nahoru pouštěj pomalu, až se ti záda natáhnou.',
    ],
    cues: ['Mysli na lokty, ne na ruce', 'Nehoupej se', 'Dole na chvilku stiskni lopatky'],
    alts: ['pullup', 'dbRow', 'dbPullover'],
  },
  ohp: {
    name: 'Tlak s osou nad hlavu ve stoji',
    en: 'Overhead press',
    muscles: 'Ramena, triceps, střed těla',
    need: 'osa + stojan',
    unit: 'kg', eq: 'bar', startKg: 20, inc: 2.5, reps: [8, 10], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Osa na předních ramenech, úchop těsně vně ramen, lokty mírně před osou.',
      'Zatni hýždě a břicho – tělo je jeden pevný sloup.',
      'Tlač osu rovně nahoru, hlavu na chvilku uhni dozadu, ať ji osa mine.',
      'Nahoře „protlač hlavu oknem" – osa je nad středem chodidla.',
      'Pomalu spusť zpět na ramena.',
    ],
    cues: ['Žádné prohnutí v bedrech', 'Hýždě zatnuté', 'Osa jde po přímce'],
    alts: ['seatedDbPress', 'machineShoulderPress'],
  },
  lateralRaise: {
    name: 'Upažování s jednoručkami',
    en: 'Dumbbell lateral raise',
    muscles: 'Boční ramena – to, co dělá „široká ramena"',
    need: 'lehké jednoručky',
    unit: 'db', startKg: 4, inc: 1, reps: [12, 15], repsAdv: [15, 20], rest: 60,
    how: [
      'Stůj rovně, jednoručky u boků, lokty mírně pokrčené.',
      'Zvedej ruce do stran, jako bys rozléval vodu ze džbánů.',
      'Zastav v úrovni ramen, ne výš.',
      'Spouštěj pomalu (3 sekundy).',
    ],
    cues: ['Lehká váha, čistý pohyb', 'Ramena nekrč k uším', 'Žádné švihání'],
    alts: ['cableLateral', 'machineLateral'],
  },
  inclineCurl: {
    name: 'Bicepsový zdvih vsedě na šikmé lavici',
    en: 'Incline dumbbell curl',
    muscles: 'Biceps – dlouhá hlava (vrchol bicepsu)',
    need: 'jednoručky + polohovatelná lavice',
    unit: 'db', startKg: 6, inc: 1, reps: [10, 12], repsAdv: [10, 12], rest: 60,
    how: [
      'Lavici nastav na 45–60°, opři se zády, ruce volně visí dolů za tělem.',
      'Dlaně dopředu, lokty se během pohybu nehýbou.',
      'Zvedej činky k ramenům, nahoře stiskni.',
      'Pomalu spusť až do úplného natažení – tady je ten efekt.',
    ],
    cues: ['Lokty zůstávají vzadu', 'Dole plné natažení', 'Lehčí než normální bicepsový zdvih'],
    alts: ['dbCurl', 'ezCurl', 'cableCurl'],
  },
  ohTriceps: {
    name: 'Francouzský tlak s jednoručkou nad hlavou',
    en: 'Overhead dumbbell triceps extension',
    muscles: 'Triceps – dlouhá hlava (2/3 objemu paže)',
    need: '1 jednoručka + lavice s opěrkou',
    unit: 'kg', eq: 'db', startKg: 10, inc: 2, reps: [10, 12], repsAdv: [12, 15], rest: 60,
    how: [
      'Sedni si s oporou zad, jednu jednoručku drž oběma rukama za horní kotouč.',
      'Zvedni ji nad hlavu.',
      'Spouštěj za hlavu, lokty míří ke stropu a drží se u sebe.',
      'Propni ruce zpět nahoru.',
    ],
    cues: ['Lokty u hlavy', 'Hluboké natažení dole', 'Žebra dolů'],
    alts: ['cableOhTriceps', 'skullCrusher', 'ropePushdown'],
  },
  rdl: {
    name: 'Rumunský mrtvý tah s jednoručkami',
    en: 'Dumbbell Romanian deadlift',
    muscles: 'Zadní stehna, hýždě, spodní záda',
    need: 'jednoručky',
    unit: 'db', startKg: 12, inc: 2, reps: [8, 12], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Stůj s jednoručkami před stehny, kolena lehce pokrčená.',
      'Posílej zadek dozadu, jako bys zavíral dveře zadkem.',
      'Činky kloužou těsně podél nohou, záda zůstávají rovná.',
      'Jdi dolů, dokud cítíš tah v zadních stehnech (obvykle pod kolena).',
      'Vrať se nahoru zatnutím hýždí.',
    ],
    cues: ['Záda rovná jako prkno', 'Kolena se skoro nehýbou', 'Nejde o hloubku, jde o tah'],
    alts: ['barbellRdl', 'slidingLegCurl', 'backExtension', 'singleLegRdl'],
  },
  dbBench: {
    name: 'Tlak s jednoručkami na rovné lavici',
    en: 'Flat dumbbell bench press',
    muscles: 'Hrudník, přední ramena, triceps',
    need: 'jednoručky + rovná lavice',
    unit: 'db', startKg: 12, inc: 2, reps: [8, 12], repsAdv: [8, 10], rest: 120, compound: true,
    how: [
      'Lehni si, chodidla pevně na zemi, lopatky stažené.',
      'Jednoručky nad hrudníkem, dlaně směrem k nohám.',
      'Spouštěj k hrudníku, lokty asi 45° od těla.',
      'Vytlač nahoru, ruce skoro propnuté.',
    ],
    cues: ['Lopatky do kapes', 'Kontrola dolů, síla nahoru', 'Zadek zůstává na lavici'],
    alts: ['barbellBench', 'machineChestPress', 'pushup'],
  },
  chestRow: {
    name: 'Přítah jednoruček vleže na šikmé lavici',
    en: 'Chest-supported dumbbell row',
    muscles: 'Střed zad, zadní ramena – tloušťka zad bez zátěže beder',
    need: 'jednoručky + polohovatelná lavice',
    unit: 'db', startKg: 10, inc: 2, reps: [10, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Lavici nastav na 30–45°, lehni si na ni břichem, hrudník opřený.',
      'Jednoručky visí pod rameny.',
      'Táhni lokty nahoru a dozadu ke kyčlím, nahoře stiskni lopatky.',
      'Pomalu spusť do natažení.',
    ],
    cues: ['Hrudník se nezvedá z lavice', 'Lokty ke kapsám', 'Pauza nahoře'],
    alts: ['dbRow', 'machineRow', 'cableRow'],
  },
  hamCurl: {
    name: 'Zakopávání vleže na stroji',
    en: 'Lying leg curl',
    muscles: 'Zadní stehna',
    need: 'stroj na zakopávání',
    unit: 'kg', startKg: 20, inc: 5, reps: [10, 12], repsAdv: [10, 12], rest: 75,
    how: [
      'Nastav stroj tak, aby osa otáčení byla u kolen a válec nad patami.',
      'Přitáhni paty k zadku, nahoře 1 s pauza.',
      'Pomalu (3 s) zpět, ale nepouštěj závaží úplně dolů.',
    ],
    cues: ['Kyčle zůstávají na sedáku', 'Pomalé spouštění', 'Bez trhání'],
    alts: ['seatedHamCurl', 'singleLegRdl', 'slidingLegCurl'],
  },
  hammerCurl: {
    name: 'Kladivové zdvihy s jednoručkami',
    en: 'Hammer curl',
    muscles: 'Biceps, brachialis, předloktí – tloušťka paže',
    need: 'jednoručky',
    unit: 'db', startKg: 8, inc: 1, reps: [10, 12], repsAdv: [12, 15], rest: 60,
    how: [
      'Jednoručky u boků, dlaně k sobě (jako bys držel kladivo).',
      'Zvedej k rameni, lokty se nehýbou.',
      'Pomalu dolů.',
    ],
    cues: ['Dlaně celou dobu k sobě', 'Bez švihu'],
    alts: ['cableHammer', 'dbCurl'],
  },
  ropePushdown: {
    name: 'Tricepsové stahování kladky s lanem',
    en: 'Rope pushdown',
    muscles: 'Triceps',
    need: 'horní kladka + lano',
    unit: 'kg', startKg: 15, inc: 2.5, reps: [12, 15], repsAdv: [12, 15], rest: 60,
    how: [
      'Lano na horní kladce.',
      'Lokty přilep k bokům – během pohybu se nehýbou.',
      'Propni ruce dolů, dole lano roztáhni od sebe.',
      'Pomalu zpět, až jsou předloktí nad vodorovnou.',
    ],
    cues: ['Lokty jsou pant', 'Trup se nehýbe', 'Dole roztáhni a stiskni'],
    alts: ['barPushdown', 'ohTriceps', 'skullCrusher', 'benchDip'],
  },
  cableCrunch: {
    name: 'Zkracovačky v kleku s horní kladkou',
    en: 'Cable crunch',
    muscles: 'Přímý sval břišní – „pekáč"',
    need: 'horní kladka + lano',
    unit: 'kg', startKg: 20, inc: 2.5, reps: [10, 12], repsAdv: [12, 15], rest: 60,
    how: [
      'Lano na horní kladce, klekni si čelem ke kladce.',
      'Lano drž u čela/spánků, boky se během pohybu nehýbou.',
      'Stoč se dolů – lokty míří ke kolenům, páteř se kulatí.',
      'Pomalu zpět nahoru.',
    ],
    cues: ['Pohyb jde z břicha, ne z kyčlí', 'Výdech dole', 'Zadek nesedá na paty'],
    alts: ['floorCrunch', 'legRaise'],
  },
  calfRaise: {
    name: 'Výpony na lýtka ve stoji',
    en: 'Standing calf raise',
    muscles: 'Lýtka',
    need: 'stroj na výpony nebo Smith',
    unit: 'kg', startKg: 20, inc: 5, reps: [12, 15], repsAdv: [15, 20], rest: 45,
    how: [
      'Na stroji na výpony nebo na Smithu, špičky na vyvýšeném okraji.',
      'Spusť paty co nejníž – cítíš natažení.',
      'Vytlač se co nejvýš na špičky, nahoře 1 s pauza.',
    ],
    cues: ['Celý rozsah', 'Dole se nenechávej odrážet', 'Pauza nahoře'],
    alts: ['legPressCalf', 'dbCalf', 'seatedDbCalf'],
  },
  legPress: {
    name: 'Legpres',
    en: 'Leg press',
    muscles: 'Stehna, hýždě',
    need: 'legpres',
    unit: 'kg', startKg: 60, inc: 10, reps: [10, 12], repsAdv: [10, 12], rest: 120, compound: true,
    how: [
      'Záda i zadek celou dobu na opěrce.',
      'Chodidla na šíři ramen uprostřed plošiny.',
      'Spouštěj, dokud se ti nezačne zvedat zadek (cca 90° v kolenou).',
      'Tlač přes paty, nahoře kolena nezamykej.',
    ],
    cues: ['Kolena ve směru špiček', 'Nahoře nepropínat do zámku', 'Pomalu dolů'],
    alts: ['hackSquat', 'gobletSquat', 'heelGoblet', 'squat'],
  },
  bulgarian: {
    name: 'Bulharský dřep',
    en: 'Bulgarian split squat',
    muscles: 'Stehna, hýždě, rovnováha – symetrie nohou',
    need: 'jednoručky + lavice',
    unit: 'db', startKg: 6, inc: 2, reps: [8, 10], repsAdv: [8, 10], rest: 90, perSide: true, compound: true,
    how: [
      'Postav se zády k lavici, nárt zadní nohy polož na lavici.',
      'Přední noha je asi metr před lavicí.',
      'Spouštěj se rovně dolů, zadní koleno míří k zemi.',
      'Vytlač se přední patou nahoru. Dodělej všechna opakování, pak druhá noha.',
    ],
    cues: ['Trup mírně v předklonu', 'Váha na přední noze', 'Opakování = na každou nohu'],
    alts: ['walkingLunge', 'stepUp'],
  },
  pullup: {
    name: 'Shyby nadhmatem',
    en: 'Pull-up',
    muscles: 'Široký sval zádový, biceps – hlavní cvik na „V"',
    need: 'hrazda (+ odporová guma)',
    unit: 'bw', startKg: null, reps: [3, 8], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Chyť hrazdu nadhmatem o něco šířeji než ramena, vis s nataženými pažemi.',
      'Stáhni lopatky dolů, pak táhni lokty k bokům, dokud brada nepřejde hrazdu.',
      'Pomalu (2–3 s) spusť zpět do plného visu.',
      'Nezvládneš 3? Použij gumu přes hrazdu nebo dělej jen negativy: vyskoč nahoru a 5 s se spouštěj.',
    ],
    cues: ['Žádné kopání nohama', 'Celý rozsah', 'Až dáš 3×8 → přidej zátěž na opasek (jako Dylan)'],
    alts: ['latPulldown', 'invertedRow'],
  },
  cableRow: {
    name: 'Přítah spodní kladky vsedě',
    en: 'Seated cable row',
    muscles: 'Střed zad, tloušťka zad',
    need: 'spodní kladka + úzké madlo (V)',
    unit: 'kg', startKg: 30, inc: 5, reps: [10, 12], repsAdv: [10, 12], rest: 90, compound: true,
    how: [
      'Sedni si, chodidla na opěrky, kolena lehce pokrčená.',
      'Úzký úchop (V-madlo), záda rovná, hrudník nahoru.',
      'Táhni madlo k pupíku, lokty podél těla.',
      'Pomalu pusť dopředu, ale trup se nehoupe.',
    ],
    cues: ['Nejdřív lopatky, pak ruce', 'Hrudník k madlu', 'Bez houpání trupem'],
    alts: ['machineRow', 'dbRow', 'chestRow'],
  },
  legExt: {
    name: 'Předkopávání na stroji',
    en: 'Leg extension',
    muscles: 'Přední stehna – detail nad kolenem',
    need: 'stroj na předkopávání',
    unit: 'kg', startKg: 20, inc: 5, reps: [12, 15], repsAdv: [12, 15], rest: 60,
    how: [
      'Nastav opěrku tak, aby kolena byla u osy otáčení stroje, válec nad kotníky.',
      'Propni nohy nahoru, nahoře 1 s stiskni stehna.',
      'Pomalu (3 s) zpět.',
    ],
    cues: ['Drž se madel, zadek na sedáku', 'Nahoře stisk', 'Bez kopání'],
    alts: ['heelGoblet', 'sissySquat', 'gobletSquat'],
  },
  legRaise: {
    name: 'Zvedání nohou ve visu',
    en: 'Hanging leg raise',
    muscles: 'Spodní břicho, flexory kyčle, úchop',
    need: 'hrazda nebo „kapitánská židle"',
    unit: 'bw', startKg: null, reps: [8, 12], repsAdv: [12, 15], rest: 60,
    how: [
      'Vis na hrazdě (nebo opora o lokty v „kapitánské židli").',
      'Začátečník: zvedej pokrčená kolena k hrudníku. Až dáš 3×12, natahuj nohy.',
      'Nahoře podsaď pánev – tím pracuje břicho, ne jen kyčle.',
      'Pomalu spusť, bez houpání.',
    ],
    cues: ['Podsadit pánev', 'Výdech nahoře', 'Bez švihu'],
    alts: ['lyingLegRaise', 'floorCrunch'],
  },
  plank: {
    name: 'Prkno (plank)',
    en: 'Plank',
    muscles: 'Břicho, střed těla',
    need: 'podložka',
    unit: 'sec', startKg: null, reps: [30, 60], repsAdv: [45, 60], rest: 45, step: 5,
    how: [
      'Opři se o předloktí, lokty pod rameny.',
      'Tělo v jedné rovině od hlavy po paty.',
      'Zatni hýždě a stáhni pupík k páteři.',
      'Dýchej klidně. Na 60 s? Zkus boční prkno nebo prkno s nadzvednutou nohou.',
    ],
    cues: ['Zadek ani nahoru, ani dolů', 'Raději kratší a perfektní'],
    alts: ['deadBug', 'sidePlank'],
  },

  // ---------- náhrady (v plánu nejsou, nabízí se přes „Vyměnit") ----------
  gobletSquat: {
    name: 'Dřep s jednoručkou u hrudníku (goblet)',
    en: 'Goblet squat',
    muscles: 'Stehna, hýždě, střed těla',
    need: '1 jednoručka',
    unit: 'kg', eq: 'db', startKg: 12, inc: 2, reps: [10, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Jednoručku drž svisle u hrudníku za horní kotouč, lokty míří dolů.',
      'Chodidla o něco šířeji než ramena, špičky mírně ven.',
      'Sedni si hluboko mezi paty, lokty jdou dovnitř kolen.',
      'Vytlač se přes celé chodidlo nahoru, hrudník zůstává vzpřímený.',
    ],
    cues: ['Hrudník nahoru', 'Kolena ven', 'Paty na zemi'],
  },
  smithSquat: {
    name: 'Dřep na Smithově stroji',
    en: 'Smith machine squat',
    muscles: 'Stehna, hýždě',
    need: 'Smithův stroj',
    unit: 'kg', eq: 'bar', startKg: 20, inc: 2.5, reps: [8, 10], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Osu nastav do výšky ramen, podlez ji a polož na horní část trapézů.',
      'Chodidla dej kousek před osu, na šíři ramen.',
      'Odjisti osu otočením zápěstí a sedni si dolů aspoň do vodorovné stehen.',
      'Vytlač se nahoru, po sérii osu zase zajisti na háky.',
    ],
    cues: ['Chodidla mírně před osou', 'Kolena ve směru špiček', 'Na konci zajistit háky'],
  },
  hackSquat: {
    name: 'Hack dřep na stroji',
    en: 'Hack squat',
    muscles: 'Přední stehna, hýždě',
    need: 'stroj na hack dřep',
    unit: 'kg', startKg: 20, inc: 5, reps: [10, 12], repsAdv: [8, 10], rest: 120, compound: true,
    how: [
      'Opři se zády a rameny do polštářů, chodidla na šíři ramen uprostřed plošiny.',
      'Odjisti stroj a pomalu se spouštěj, dokud nejsou stehna aspoň vodorovně.',
      'Vytlač se přes celé chodidlo nahoru, kolena nahoře nezamykej.',
      'Po poslední sérii stroj zase zajisti.',
    ],
    cues: ['Záda celou dobu na opěrce', 'Pomalu dolů', 'Kolena nezamykat'],
  },
  smithIncline: {
    name: 'Tlak na šikmé lavici na Smithově stroji',
    en: 'Smith machine incline press',
    muscles: 'Horní část hrudníku, přední ramena, triceps',
    need: 'Smithův stroj + polohovatelná lavice',
    unit: 'kg', eq: 'bar', startKg: 20, inc: 2.5, reps: [8, 12], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Lavici nastav na 30° pod osu tak, aby osa šla k hornímu okraji hrudníku.',
      'Úchop o něco širší než ramena, lopatky stáhni k sobě a dolů.',
      'Odjisti osu a pomalu ji spouštěj k hrudníku.',
      'Vytlač nahoru, po sérii osu zase zajisti.',
    ],
    cues: ['Lopatky přimáčknuté', 'Spouštěj 2–3 sekundy', 'Lokty asi 45° od těla'],
  },
  inclineMachine: {
    name: 'Tlak na horní hrudník na stroji',
    en: 'Incline chest press machine',
    muscles: 'Horní část hrudníku, přední ramena, triceps',
    need: 'stroj na šikmý tlak',
    unit: 'kg', startKg: 20, inc: 5, reps: [10, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Sedák nastav tak, aby madla byla zhruba v úrovni horního okraje hrudníku.',
      'Záda a lopatky celou dobu opřené.',
      'Tlač madla dopředu a nahoru, ruce skoro propnuté.',
      'Pomalu zpět, až cítíš natažení v hrudníku.',
    ],
    cues: ['Lopatky na opěrce', 'Pomalý návrat', 'Lokty nezamykat'],
  },
  pushup: {
    name: 'Kliky',
    en: 'Push-up',
    muscles: 'Hrudník, přední ramena, triceps',
    need: 'nic',
    unit: 'bw', startKg: null, reps: [8, 15], repsAdv: [12, 20], rest: 90, compound: true,
    how: [
      'Dlaně o něco šířeji než ramena, tělo v jedné rovině od hlavy po paty.',
      'Spouštěj hrudník k zemi, lokty asi 45° od těla.',
      'Vytlač se nahoru do propnutých paží.',
      'Moc těžké? Ruce na lavici. Moc lehké? Nohy na lavici (víc zabere horní hrudník).',
    ],
    cues: ['Zadek ani nahoru, ani dolů', 'Hrudník až k zemi', 'Břicho zpevněné'],
  },
  dbRow: {
    name: 'Přítah jednoručky v předklonu jednoruč',
    en: 'One-arm dumbbell row',
    muscles: 'Široký sval zádový, střed zad, biceps',
    need: '1 jednoručka + lavice',
    unit: 'kg', eq: 'db', startKg: 12, inc: 2, reps: [10, 12], repsAdv: [8, 10], rest: 90, perSide: true, compound: true,
    how: [
      'Opři se kolenem a dlaní o lavici, záda rovná, skoro vodorovně.',
      'Jednoručka visí pod ramenem.',
      'Táhni loket nahoru a dozadu ke kyčli, nahoře stiskni lopatku.',
      'Pomalu spusť do natažení. Dodělej všechna opakování, pak druhá ruka.',
    ],
    cues: ['Loket ke kapse', 'Trup se netočí', 'Opakování = na každou ruku'],
  },
  dbPullover: {
    name: 'Přetahování jednoručky vleže (pullover)',
    en: 'Dumbbell pullover',
    muscles: 'Široký sval zádový, hrudník',
    need: '1 jednoručka + lavice',
    unit: 'kg', eq: 'db', startKg: 10, inc: 2, reps: [10, 12], repsAdv: [10, 12], rest: 75,
    how: [
      'Lehni si zády na lavici, jednoručku drž oběma rukama nad hrudníkem.',
      'Lokty lehce pokrčené, pomalu spouštěj činku obloukem za hlavu.',
      'Jdi dolů, dokud cítíš natažení pod pažemi, žebra drž dole.',
      'Stejným obloukem ji přetáhni zpět nad hrudník.',
    ],
    cues: ['Lokty zůstávají stejně pokrčené', 'Žebra dolů', 'Pomalu, bez švihu'],
  },
  seatedDbPress: {
    name: 'Tlak s jednoručkami nad hlavu vsedě',
    en: 'Seated dumbbell shoulder press',
    muscles: 'Ramena, triceps',
    need: 'jednoručky + lavice s opěrkou',
    unit: 'db', startKg: 8, inc: 2, reps: [8, 12], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Opěrku nastav skoro svisle (75–90°), sedni si zády k ní.',
      'Jednoručky v úrovni ramen, dlaně dopředu, lokty mírně před tělem.',
      'Tlač nahoru, až se činky nahoře skoro dotknou.',
      'Pomalu spusť zpět k ramenům.',
    ],
    cues: ['Záda na opěrce', 'Žádné prohnutí v bedrech', 'Kontrola dolů'],
  },
  machineShoulderPress: {
    name: 'Tlak nad hlavu na stroji',
    en: 'Machine shoulder press',
    muscles: 'Ramena, triceps',
    need: 'stroj na tlaky na ramena',
    unit: 'kg', startKg: 20, inc: 5, reps: [8, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Sedák nastav tak, aby madla byla v úrovni ramen.',
      'Záda opřená, chodidla pevně na zemi.',
      'Tlač madla nahoru, ruce skoro propnuté.',
      'Pomalu zpět dolů k ramenům.',
    ],
    cues: ['Záda na opěrce', 'Lokty nezamykat', 'Pomalu dolů'],
  },
  cableLateral: {
    name: 'Upažování na spodní kladce jednoruč',
    en: 'Cable lateral raise',
    muscles: 'Boční ramena',
    need: 'spodní kladka + madlo',
    unit: 'kg', startKg: 2.5, inc: 2.5, reps: [12, 15], repsAdv: [15, 20], rest: 45, perSide: true,
    how: [
      'Postav se bokem ke spodní kladce, madlo drž rukou, která je dál od kladky.',
      'Loket mírně pokrčený, druhou rukou se přidrž stroje.',
      'Zvedej ruku do strany do úrovně ramene.',
      'Pomalu (3 s) spusť. Dodělej opakování, pak druhá ruka.',
    ],
    cues: ['Ramena nekrč k uším', 'Lehká váha, čistý pohyb', 'Opakování = na každou ruku'],
  },
  machineLateral: {
    name: 'Upažování na stroji',
    en: 'Machine lateral raise',
    muscles: 'Boční ramena',
    need: 'stroj na upažování',
    unit: 'kg', startKg: 10, inc: 2.5, reps: [12, 15], repsAdv: [15, 20], rest: 60,
    how: [
      'Sedák nastav tak, aby osa otáčení byla v úrovni ramen.',
      'Polštáře opři zvenku o paže nad lokty.',
      'Zvedej paže do stran do úrovně ramen.',
      'Pomalu (3 s) zpět.',
    ],
    cues: ['Ramena dolů', 'Bez trhání', 'Pauza nahoře'],
    alts: ['lateralRaise', 'cableLateral'],
  },
  dbCurl: {
    name: 'Bicepsový zdvih s jednoručkami ve stoji',
    en: 'Dumbbell curl',
    muscles: 'Biceps',
    need: 'jednoručky',
    unit: 'db', startKg: 8, inc: 1, reps: [10, 12], repsAdv: [10, 12], rest: 60,
    how: [
      'Stůj rovně, jednoručky u boků, dlaně dopředu.',
      'Lokty přilep k bokům, během pohybu se nehýbou.',
      'Zvedej činky k ramenům, nahoře stiskni.',
      'Pomalu spusť až do natažení.',
    ],
    cues: ['Bez houpání trupem', 'Lokty u těla', 'Dole plné natažení'],
  },
  cableCurl: {
    name: 'Bicepsový zdvih na spodní kladce',
    en: 'Cable curl',
    muscles: 'Biceps',
    need: 'spodní kladka + tyč',
    unit: 'kg', startKg: 10, inc: 2.5, reps: [10, 12], repsAdv: [10, 12], rest: 60,
    how: [
      'Rovnou nebo EZ tyč dej na spodní kladku, postav se čelem ke kladce.',
      'Lokty u boků, dlaně nahoru.',
      'Zvedej tyč k ramenům, nahoře stiskni.',
      'Pomalu zpět do natažení.',
    ],
    cues: ['Lokty se nehýbou', 'Bez záklonu', 'Pomalý návrat'],
  },
  cableOhTriceps: {
    name: 'Francouzský tlak s lanem na kladce',
    en: 'Cable overhead triceps extension',
    muscles: 'Triceps – dlouhá hlava',
    need: 'kladka + lano',
    unit: 'kg', startKg: 10, inc: 2.5, reps: [10, 12], repsAdv: [12, 15], rest: 60,
    how: [
      'Lano na kladku zhruba do výšky hlavy, otoč se ke kladce zády.',
      'Lano drž za hlavou, udělej malý výpad, trup lehce v předklonu.',
      'Propni ruce dopředu nad hlavu, lokty zůstávají u hlavy.',
      'Pomalu zpět za hlavu do natažení.',
    ],
    cues: ['Lokty u hlavy', 'Hluboké natažení', 'Žebra dolů'],
  },
  barbellRdl: {
    name: 'Rumunský mrtvý tah s osou',
    en: 'Barbell Romanian deadlift',
    muscles: 'Zadní stehna, hýždě, spodní záda',
    need: 'osa + kotouče',
    unit: 'kg', eq: 'bar', startKg: 30, inc: 2.5, reps: [8, 12], repsAdv: [6, 8], rest: 120, compound: true,
    how: [
      'Osu drž nadhmatem na šíři ramen před stehny, kolena lehce pokrčená.',
      'Posílej zadek dozadu, osa klouže těsně po stehnech.',
      'Záda rovná, jdi dolů, dokud cítíš tah v zadních stehnech.',
      'Vrať se nahoru zatnutím hýždí.',
    ],
    cues: ['Osa u těla', 'Záda rovná', 'Kolena se skoro nehýbou'],
    alts: ['rdl', 'backExtension', 'singleLegRdl'],
  },
  backExtension: {
    name: 'Záklony na hyperextenzi',
    en: '45° back extension',
    muscles: 'Hýždě, zadní stehna, spodní záda',
    need: 'lavice na hyperextenze',
    unit: 'bw', startKg: null, reps: [10, 15], repsAdv: [12, 15], rest: 75,
    how: [
      'Polštář nastav pod kyčle, aby ses mohl volně předklonit.',
      'Ruce zkřiž na hrudníku, záda rovná.',
      'Předkloň se v kyčlích, dokud cítíš tah v zadních stehnech.',
      'Zvedni se zatnutím hýždí do rovné linie, ne do záklonu. Lehké? Drž kotouč na hrudníku.',
    ],
    cues: ['Pohyb z kyčlí', 'Nahoře neprohýbat', 'Hýždě zatnout'],
  },
  barbellBench: {
    name: 'Bench press s osou',
    en: 'Barbell bench press',
    muscles: 'Hrudník, přední ramena, triceps',
    need: 'osa + lavice se stojanem',
    unit: 'kg', eq: 'bar', startKg: 30, inc: 2.5, reps: [8, 10], repsAdv: [6, 8], rest: 150, compound: true,
    how: [
      'Lehni si tak, aby oči byly pod osou, chodidla pevně na zemi.',
      'Úchop o něco širší než ramena, lopatky stáhni k sobě a dolů.',
      'Vyndej osu a pomalu ji spouštěj na spodní část hrudníku.',
      'Vytlač ji nahoru nad ramena. Těžké série jen s jištěním nebo s bezpečnostními zarážkami.',
    ],
    cues: ['Lopatky do kapes', 'Lokty asi 45°', 'Zadek na lavici'],
    alts: ['dbBench', 'machineChestPress', 'pushup'],
  },
  machineChestPress: {
    name: 'Tlak na hrudník na stroji',
    en: 'Machine chest press',
    muscles: 'Hrudník, přední ramena, triceps',
    need: 'stroj na tlak na hrudník',
    unit: 'kg', startKg: 25, inc: 5, reps: [10, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Sedák nastav tak, aby madla byla ve výšce středu hrudníku.',
      'Záda a lopatky celou dobu opřené.',
      'Tlač madla dopředu, ruce skoro propnuté.',
      'Pomalu zpět, až cítíš natažení hrudníku.',
    ],
    cues: ['Lopatky na opěrce', 'Pomalý návrat', 'Lokty nezamykat'],
  },
  machineRow: {
    name: 'Přítah na stroji vsedě',
    en: 'Machine row',
    muscles: 'Střed zad, zadní ramena',
    need: 'stroj na přítahy s opěrkou hrudníku',
    unit: 'kg', startKg: 30, inc: 5, reps: [10, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Sedák nastav tak, aby madla byla ve výšce spodní části hrudníku, hrudník opři o opěrku.',
      'Chyť madla, ruce natažené, lopatky povolené dopředu.',
      'Táhni lokty dozadu podél těla, vzadu stiskni lopatky.',
      'Pomalu zpět do natažení.',
    ],
    cues: ['Hrudník na opěrce', 'Nejdřív lopatky, pak ruce', 'Pauza vzadu'],
  },
  seatedHamCurl: {
    name: 'Zakopávání vsedě na stroji',
    en: 'Seated leg curl',
    muscles: 'Zadní stehna',
    need: 'stroj na zakopávání vsedě',
    unit: 'kg', startKg: 20, inc: 5, reps: [10, 12], repsAdv: [10, 12], rest: 75,
    how: [
      'Opěrku nastav tak, aby kolena byla u osy otáčení, válec nad patami.',
      'Horní polštář zajisti těsně nad koleny.',
      'Přitáhni paty pod sedák, dole 1 s pauza.',
      'Pomalu (3 s) zpět.',
    ],
    cues: ['Zadek na sedáku', 'Pomalé vracení', 'Bez trhání'],
  },
  singleLegRdl: {
    name: 'Rumunský mrtvý tah na jedné noze',
    en: 'Single-leg Romanian deadlift',
    muscles: 'Zadní stehna, hýždě, rovnováha',
    need: '1 jednoručka',
    unit: 'kg', eq: 'db', startKg: 10, inc: 2, reps: [8, 10], repsAdv: [8, 10], rest: 75, perSide: true,
    how: [
      'Stůj na jedné noze, koleno lehce pokrčené, jednoručku drž v opačné ruce.',
      'Předkloň se v kyčli, volná noha jde dozadu v jedné linii s trupem.',
      'Jdi dolů, dokud cítíš tah v zadním stehně stojné nohy.',
      'Vrať se nahoru zatnutím hýždě. Dodělej opakování, pak druhá noha.',
    ],
    cues: ['Boky rovně, netočit', 'Klidně se přidrž stroje', 'Opakování = na každou nohu'],
    alts: ['slidingLegCurl', 'rdl', 'barbellRdl'],
  },
  cableHammer: {
    name: 'Kladivové zdvihy s lanem na kladce',
    en: 'Cable rope hammer curl',
    muscles: 'Biceps, brachialis, předloktí',
    need: 'spodní kladka + lano',
    unit: 'kg', startKg: 10, inc: 2.5, reps: [10, 12], repsAdv: [12, 15], rest: 60,
    how: [
      'Lano na spodní kladku, postav se čelem ke kladce, dlaně k sobě.',
      'Lokty u boků.',
      'Zvedej lano k ramenům, nahoře stiskni.',
      'Pomalu dolů.',
    ],
    cues: ['Dlaně k sobě', 'Lokty se nehýbou', 'Bez švihu'],
  },
  barPushdown: {
    name: 'Tricepsové stahování kladky s tyčí',
    en: 'Straight bar pushdown',
    muscles: 'Triceps',
    need: 'horní kladka + rovná tyč',
    unit: 'kg', startKg: 15, inc: 2.5, reps: [12, 15], repsAdv: [12, 15], rest: 60,
    how: [
      'Tyč na horní kladce, úchop nadhmatem na šíři ramen.',
      'Lokty přilep k bokům.',
      'Propni ruce dolů, dole stiskni triceps.',
      'Pomalu zpět, až jsou předloktí nad vodorovnou.',
    ],
    cues: ['Lokty jsou pant', 'Trup se nehýbe', 'Zápěstí rovně'],
  },
  benchDip: {
    name: 'Tricepsové kliky o lavici',
    en: 'Bench dip',
    muscles: 'Triceps, přední ramena',
    need: 'lavice',
    unit: 'bw', startKg: null, reps: [10, 15], repsAdv: [12, 20], rest: 60,
    how: [
      'Sedni si na kraj lavice, dlaně vedle boků, prsty dopředu.',
      'Posuň zadek před lavici, nohy pokrčené (těžší: natažené).',
      'Spouštěj se dolů, dokud nejsou nadloktí zhruba vodorovně.',
      'Vytlač se nahoru do propnutých paží.',
    ],
    cues: ['Zadek těsně u lavice', 'Ramena dolů od uší', 'Nechoď moc hluboko'],
  },
  floorCrunch: {
    name: 'Zkracovačky na zemi s nohama na lavici',
    en: 'Crunch',
    muscles: 'Přímý sval břišní',
    need: 'podložka + lavice',
    unit: 'bw', startKg: null, reps: [12, 20], repsAdv: [15, 25], rest: 45,
    how: [
      'Lehni si na záda, lýtka polož na lavici (kolena i boky v 90°).',
      'Ruce zkřiž na hrudníku nebo dej prsty ke spánkům.',
      'Stoč trup nahoru – lopatky se zvednou od země, bedra zůstávají dole.',
      'Pomalu zpět. Lehké? Drž kotouč na hrudníku.',
    ],
    cues: ['Netahej se za hlavu', 'Výdech nahoře', 'Pomalu dolů'],
  },
  legPressCalf: {
    name: 'Výpony na legpresu',
    en: 'Leg press calf raise',
    muscles: 'Lýtka',
    need: 'legpres',
    unit: 'kg', startKg: 40, inc: 10, reps: [12, 15], repsAdv: [15, 20], rest: 45,
    how: [
      'Sedni si do legpresu, špičky dej na spodní okraj plošiny, paty visí volně.',
      'Nohy propni, kolena nech mírně povolená (ne do zámku).',
      'Spusť špičky co nejníž – cítíš natažení lýtek.',
      'Vytlač plošinu špičkami co nejdál, nahoře 1 s pauza.',
    ],
    cues: ['Celý rozsah', 'Kolena se nehýbou', 'Pauza nahoře'],
  },
  dbCalf: {
    name: 'Výpony na jedné noze s jednoručkou',
    en: 'Single-leg dumbbell calf raise',
    muscles: 'Lýtka',
    need: '1 jednoručka + schod nebo kotouč',
    unit: 'kg', eq: 'db', startKg: 10, inc: 2, reps: [12, 15], repsAdv: [15, 20], rest: 45, perSide: true,
    how: [
      'Postav se špičkou jedné nohy na schod nebo kotouč, jednoručku drž ve stejné ruce.',
      'Druhou rukou se přidrž zdi nebo stroje.',
      'Spusť patu co nejníž, pak se vytlač co nejvýš na špičku.',
      'Nahoře 1 s pauza. Dodělej opakování, pak druhá noha.',
    ],
    cues: ['Celý rozsah', 'Neodrážej se', 'Opakování = na každou nohu'],
    alts: ['seatedDbCalf'],
  },
  walkingLunge: {
    name: 'Výpady v chůzi s jednoručkami',
    en: 'Dumbbell walking lunge',
    muscles: 'Stehna, hýždě',
    need: 'jednoručky + pár metrů místa',
    unit: 'db', startKg: 6, inc: 2, reps: [8, 10], repsAdv: [8, 10], rest: 90, perSide: true, compound: true,
    how: [
      'Jednoručky drž u boků, stůj rovně.',
      'Udělej dlouhý krok dopředu a spusť zadní koleno těsně nad zem.',
      'Vytlač se přední patou a rovnou udělej krok druhou nohou.',
      'Počítej opakování na každou nohu.',
    ],
    cues: ['Trup vzpřímený', 'Přední koleno nad kotníkem', 'Opakování = na každou nohu'],
  },
  stepUp: {
    name: 'Výstupy na lavici s jednoručkami',
    en: 'Dumbbell step-up',
    muscles: 'Stehna, hýždě',
    need: 'jednoručky + pevná lavice nebo bedna',
    unit: 'db', startKg: 6, inc: 2, reps: [8, 10], repsAdv: [8, 10], rest: 90, perSide: true, compound: true,
    how: [
      'Postav se čelem k lavici, celé chodidlo jedné nohy polož na lavici.',
      'Vytlač se nahoru přes patu horní nohy, spodní noha pomáhá co nejmíň.',
      'Pomalu se spusť zpátky dolů stejnou nohou.',
      'Dodělej opakování, pak druhá noha.',
    ],
    cues: ['Tlač patou', 'Neodrážej se spodní nohou', 'Opakování = na každou nohu'],
  },
  invertedRow: {
    name: 'Přítahy pod osou (australské shyby)',
    en: 'Inverted row',
    muscles: 'Záda, zadní ramena, biceps',
    need: 'osa ve stojanu nebo Smith',
    unit: 'bw', startKg: null, reps: [8, 12], repsAdv: [10, 15], rest: 90, compound: true,
    how: [
      'Osu nastav do výšky pasu (Smith nebo stojan), lehni si pod ni.',
      'Chyť ji o něco šířeji než ramena, tělo rovné od hlavy po paty.',
      'Přitáhni hrudník k ose, lopatky stáhni k sobě.',
      'Pomalu spusť. Těžší: osa níž nebo nohy na lavici.',
    ],
    cues: ['Tělo jako prkno', 'Hrudník k ose', 'Pauza nahoře'],
  },
  sissySquat: {
    name: 'Sissy dřep s oporou',
    en: 'Assisted sissy squat',
    muscles: 'Přední stehna',
    need: 'něco na přidržení',
    unit: 'bw', startKg: null, reps: [10, 15], repsAdv: [12, 20], rest: 60,
    how: [
      'Přidrž se rukou stroje nebo stojanu, stoupni si na špičky.',
      'Kolena posílej dopředu a dolů, trup se zaklání, boky zůstávají propnuté.',
      'Jdi dolů jen tak hluboko, jak kolena dovolí.',
      'Vrať se nahoru silou předních stehen.',
    ],
    cues: ['Boky propnuté', 'Pomalu dolů', 'Bolí koleno? Přestaň'],
  },
  lyingLegRaise: {
    name: 'Zvedání nohou vleže na lavici',
    en: 'Lying leg raise',
    muscles: 'Spodní břicho, flexory kyčle',
    need: 'lavice nebo podložka',
    unit: 'bw', startKg: null, reps: [10, 15], repsAdv: [12, 20], rest: 60,
    how: [
      'Lehni si na lavici, rukama se chyť za hlavou jejího okraje.',
      'Nohy natažené nebo lehce pokrčené.',
      'Zvedej nohy nahoru, nahoře podsaď pánev od lavice.',
      'Pomalu spusť, bedra zůstávají přitisknutá.',
    ],
    cues: ['Bedra dole', 'Pomalu dolů', 'Bez švihu'],
    alts: ['legRaise', 'floorCrunch', 'deadBug'],
  },
  deadBug: {
    name: 'Mrtvý brouk (dead bug)',
    en: 'Dead bug',
    muscles: 'Břicho, střed těla',
    need: 'podložka',
    unit: 'bw', startKg: null, reps: [8, 12], repsAdv: [10, 15], rest: 45, perSide: true,
    how: [
      'Lehni si na záda, ruce nahoru ke stropu, kolena a boky v 90°.',
      'Bedra přitiskni k zemi.',
      'Pomalu natáhni opačnou ruku a nohu těsně nad zem.',
      'Vrať se a vystřídej strany.',
    ],
    cues: ['Bedra celou dobu na zemi', 'Výdech při natažení', 'Opakování = na každou stranu'],
  },
  sidePlank: {
    name: 'Boční prkno',
    en: 'Side plank',
    muscles: 'Šikmé svaly břicha, střed těla',
    need: 'podložka',
    unit: 'sec', startKg: null, reps: [20, 45], repsAdv: [30, 60], rest: 45, step: 5, perSide: true,
    how: [
      'Lehni si na bok, opři se o předloktí, loket pod ramenem.',
      'Zvedni boky, tělo v jedné rovině od hlavy po paty.',
      'Drž a dýchej klidně.',
      'Pak druhá strana – čas platí pro každou stranu.',
    ],
    cues: ['Boky nahoru', 'Hlava v prodloužení páteře', 'Čas = na každou stranu'],
    alts: ['plank', 'mountainClimber', 'woodchop', 'deadBug'],
  },

  // ---- cviky pro gym bez strojů na nohy ----
  hipThrust: {
    name: 'Hip thrust s osou',
    en: 'Barbell hip thrust',
    muscles: 'Hýždě, zadní stehna',
    need: 'osa + kotouče + lavice (a něco měkkého pod osu)',
    unit: 'kg', eq: 'bar', startKg: 30, inc: 5, reps: [10, 12], repsAdv: [8, 10], rest: 90, compound: true,
    how: [
      'Sedni si na zem, spodek lopatek opři o hranu lavice, osu dej do ohybu kyčlí (podlož ji ručníkem).',
      'Chodidla na šíři boků tak, aby nahoře byly holeně svisle.',
      'Zatlač přes paty a zvedni boky do roviny s trupem.',
      'Nahoře 1 s zatni hýždě, pak pomalu dolů.',
    ],
    cues: ['Brada k hrudníku', 'Neprohýbej bedra', 'Tlač patami'],
    alts: ['gluteBridge', 'stepUp'],
  },
  gluteBridge: {
    name: 'Zvedání boků s jednoručkou',
    en: 'Dumbbell glute bridge',
    muscles: 'Hýždě, zadní stehna',
    need: '1 jednoručka + podložka',
    unit: 'kg', eq: 'db', startKg: 14, inc: 2, reps: [12, 15], repsAdv: [12, 15], rest: 75,
    how: [
      'Lehni si na záda, kolena pokrčená, jednoručku polož na boky a drž ji.',
      'Přes paty zvedni boky, dokud tělo není rovné od ramen po kolena.',
      'Nahoře 1–2 s zatni hýždě, pak pomalu spusť.',
    ],
    cues: ['Paty blízko zadku', 'Nahoře zatnout', 'Bedra neprohýbat'],
  },
  heelGoblet: {
    name: 'Goblet dřep s patami na kotoučích',
    en: 'Heel elevated goblet squat',
    muscles: 'Přední stehna (náhrada za předkopávání)',
    need: '1 jednoručka + 2 malé kotouče pod paty',
    unit: 'kg', eq: 'db', startKg: 12, inc: 2, reps: [12, 15], repsAdv: [10, 12], rest: 90, compound: true,
    how: [
      'Paty polož na dva malé kotouče, chodidla o něco blíž u sebe.',
      'Jednoručku drž svisle u hrudníku.',
      'Jdi rovně dolů, kolena klidně přes špičky, trup vzpřímený.',
      'Nahoru vytlač předními stehny, nahoře nohy úplně nepropínej.',
    ],
    cues: ['Trup svisle', 'Dolů 3 sekundy', 'Bolí koleno? Jdi míň hluboko'],
    alts: ['gobletSquat', 'walkingLunge', 'stepUp', 'sissySquat'],
  },
  slidingLegCurl: {
    name: 'Zakopávání na zemi s ručníkem',
    en: 'Sliding leg curl',
    muscles: 'Zadní stehna (náhrada za zakopávání na stroji)',
    need: 'ručník na hladké podlaze',
    unit: 'bw', startKg: null, reps: [6, 10], repsAdv: [8, 12], rest: 75,
    how: [
      'Lehni si na záda, paty na ručník, boky zvedni.',
      'Pomalu odsouvej paty od sebe, boky drž nahoře.',
      'Přitáhni paty zpátky k zadku.',
      'Moc těžké? Dělej jen pomalé odsouvání a zpátky se vrať s boky na zemi.',
    ],
    cues: ['Boky nahoře', 'Od sebe 3 sekundy', 'Bedra neprohýbat'],
  },
  seatedDbCalf: {
    name: 'Výpony vsedě s jednoručkami',
    en: 'Seated dumbbell calf raise',
    muscles: 'Lýtka (hlubší sval)',
    need: 'jednoručky + lavice + kotouč pod špičky',
    unit: 'db', startKg: 12, inc: 2, reps: [15, 20], repsAdv: [15, 20], rest: 45,
    how: [
      'Sedni si na lavici, špičky na kotouč, jednoručky postav na kolena.',
      'Spusť paty co nejníž.',
      'Zvedni se co nejvýš na špičky, nahoře 1 s vydrž.',
    ],
    cues: ['Celý rozsah', 'Dole krátká pauza', 'Neodrážej se'],
  },
  ezCurl: {
    name: 'Bicepsový zdvih s EZ osou',
    en: 'EZ bar curl',
    muscles: 'Biceps, předloktí',
    need: 'EZ osa (ta zahnutá)',
    unit: 'kg', eq: 'ez', startKg: 15, inc: 2.5, reps: [10, 12], repsAdv: [8, 10], rest: 60,
    how: [
      'Stůj rovně, osu chyť podhmatem na šikmých částech, zhruba na šíři ramen.',
      'Lokty drž u těla.',
      'Zvedni osu k hrudníku, nahoře stiskni biceps.',
      'Spouštěj 2–3 sekundy až do natažení.',
    ],
    cues: ['Lokty u těla', 'Žádné houpání', 'Dole natažené ruce'],
    alts: ['dbCurl', 'inclineCurl', 'cableCurl', 'hammerCurl'],
  },
  skullCrusher: {
    name: 'Francouzský tlak s EZ osou vleže',
    en: 'EZ bar skull crusher',
    muscles: 'Triceps',
    need: 'EZ osa + rovná lavice',
    unit: 'kg', eq: 'ez', startKg: 15, inc: 2.5, reps: [10, 12], repsAdv: [8, 10], rest: 75,
    how: [
      'Lehni si na lavici, osu drž nad rameny, ruce natažené.',
      'Ohýbej jen lokty a spouštěj osu kousek za čelo.',
      'Lokty míří ke stropu a nejdou od sebe.',
      'Propni ruce zpátky nahoru.',
    ],
    cues: ['Pomalu dolů', 'Lokty u sebe', 'Lehká váha, je to nad hlavou'],
  },
  facePull: {
    name: 'Přítah lana k obličeji (face pull)',
    en: 'Cable face pull',
    muscles: 'Zadní ramena, horní záda, držení těla',
    need: 'kladka ve výšce obličeje + lano',
    unit: 'kg', startKg: 10, inc: 2.5, reps: [12, 15], repsAdv: [15, 20], rest: 60,
    how: [
      'Kladku nastav zhruba do výšky očí, lano chyť tak, že palce míří k tobě.',
      'Ustup o krok, ruce natažené.',
      'Táhni lano k čelu, lokty jdou do stran a nahoru.',
      'Na konci stáhni lopatky k sobě, pak pomalu zpátky.',
    ],
    cues: ['Lokty vysoko', 'Nezaklánět se', 'Lehká váha, čistý pohyb'],
    alts: ['rearDeltFly', 'chestRow'],
  },
  rearDeltFly: {
    name: 'Rozpažování v předklonu',
    en: 'Bent-over rear delt fly',
    muscles: 'Zadní ramena, horní záda',
    need: 'lehké jednoručky',
    unit: 'db', startKg: 4, inc: 1, reps: [12, 15], repsAdv: [15, 20], rest: 60,
    how: [
      'Předkloň se v kyčlích s rovnými zády, jednoručky visí pod rameny.',
      'Lokty lehce pokrčené, zvedej ruce do stran.',
      'Nahoře krátce vydrž, pak pomalu spusť.',
    ],
    cues: ['Záda rovná', 'Bez švihu', 'Táhni lokty do stran'],
  },
  pallofPress: {
    name: 'Pallof press na kladce',
    en: 'Pallof press',
    muscles: 'Střed těla, šikmé břicho (brání rotaci a chrání záda)',
    need: 'kladka ve výšce hrudníku + madlo',
    unit: 'kg', startKg: 7.5, inc: 2.5, reps: [10, 12], repsAdv: [12, 15], rest: 45, perSide: true,
    how: [
      'Stůj bokem ke kladce, madlo drž oběma rukama u hrudníku.',
      'Udělej krok od kladky, ať tě lanko tahá do strany.',
      'Zpevni břicho a natáhni ruce před sebe, trup se nesmí otočit.',
      '1–2 s vydrž, vrať ruce k hrudníku. Pak druhá strana.',
    ],
    cues: ['Trup se netočí', 'Hýždě zatnuté', 'Opakování = na každou stranu'],
    alts: ['woodchop', 'deadBug', 'sidePlank'],
  },
  woodchop: {
    name: 'Dřevorubec na kladce',
    en: 'Cable woodchop',
    muscles: 'Šikmé břicho, střed těla',
    need: 'horní kladka + madlo',
    unit: 'kg', startKg: 7.5, inc: 2.5, reps: [10, 12], repsAdv: [12, 15], rest: 45, perSide: true,
    how: [
      'Stůj bokem ke kladce, madlo drž oběma rukama nad ramenem.',
      'Táhni šikmo dolů k opačnému koleni, otáčí se trup i boky.',
      'Ruce skoro natažené, pracuje břicho.',
      'Pomalu zpátky nahoru. Pak druhá strana.',
    ],
    cues: ['Otáčej se v bocích, ne v bedrech', 'Pomalu zpátky', 'Opakování = na každou stranu'],
  },
  superman: {
    name: 'Superman (zvedání trupu vleže)',
    en: 'Superman hold',
    muscles: 'Spodní záda, hýždě',
    need: 'podložka',
    unit: 'bw', startKg: null, reps: [10, 15], repsAdv: [12, 20], rest: 45,
    how: [
      'Lehni si na břicho, ruce natažené před sebe nebo podél těla.',
      'Zvedni hrudník a nohy pár centimetrů nad zem.',
      '2 s vydrž, dívej se do země.',
      'Pomalu spusť.',
    ],
    cues: ['Jen malý pohyb', 'Hýždě zatnuté', 'Píchne v zádech? Přestaň a dej bird dog'],
    alts: ['birdDog', 'backExtension'],
  },
  birdDog: {
    name: 'Bird dog (protilehlá ruka a noha)',
    en: 'Bird dog',
    muscles: 'Spodní záda, střed těla, hýždě',
    need: 'podložka',
    unit: 'bw', startKg: null, reps: [8, 12], repsAdv: [10, 15], rest: 45, perSide: true,
    how: [
      'Klekni si na všechny čtyři, záda rovná.',
      'Natáhni pravou ruku dopředu a levou nohu dozadu.',
      '2 s vydrž, boky zůstávají rovně.',
      'Vrať se a dodělej opakování, pak druhá strana.',
    ],
    cues: ['Boky se nenaklání', 'Břicho zpevněné', 'Opakování = na každou stranu'],
  },
  mountainClimber: {
    name: 'Horolezec (mountain climbers)',
    en: 'Mountain climbers',
    muscles: 'Břicho, ramena a hlavně kondice',
    need: 'nic',
    unit: 'sec', startKg: null, reps: [20, 40], repsAdv: [30, 45], rest: 45, step: 5,
    how: [
      'Pozice jako na klik, ruce pod rameny.',
      'Střídavě přitahuj kolena k hrudníku.',
      'Začni pomalu, tempo přidej, až když boky zůstávají dole.',
    ],
    cues: ['Boky dole', 'Břicho zpevněné', 'Dýchej'],
    alts: ['plank', 'deadBug'],
  },
};

// ss: true = supersérie s následujícím cvikem (střídáš je bez pauzy, pauza až po dvojici).
// buildPlus = série navíc od fáze Stavba.
// Dylanův režim: pro gym se všemi stroji.
export const DAYS = {
  A: {
    key: 'A',
    weekday: 1, // pondělí
    title: 'Den A – Šířka & síla',
    short: 'Po',
    focus: 'Dřep, horní hrudník, záda do V, ramena, paže',
    items: [
      { id: 'squat', sets: 3, buildPlus: 1 },
      { id: 'inclineDb', sets: 3 },
      { id: 'latPulldown', sets: 3 },
      { id: 'ohp', sets: 3 },
      { id: 'lateralRaise', sets: 4 },
      { id: 'inclineCurl', sets: 3, ss: true },
      { id: 'ohTriceps', sets: 3 },
    ],
  },
  B: {
    key: 'B',
    weekday: 3, // středa
    title: 'Den B – Zadní řetězec & detail',
    short: 'St',
    focus: 'Zadní stehna, hrudník, tloušťka zad, paže, břicho',
    items: [
      { id: 'rdl', sets: 3 },
      { id: 'dbBench', sets: 3 },
      { id: 'chestRow', sets: 3 },
      { id: 'hamCurl', sets: 3 },
      { id: 'hammerCurl', sets: 3, ss: true },
      { id: 'ropePushdown', sets: 3 },
      { id: 'cableCrunch', sets: 3 },
      { id: 'calfRaise', sets: 4 },
    ],
  },
  C: {
    key: 'C',
    weekday: 5, // pátek
    title: 'Den C – Nohy & V-taper',
    short: 'Pá',
    focus: 'Nohy & symetrie, shyby, záda, boční ramena, střed těla',
    items: [
      { id: 'legPress', sets: 3 },
      { id: 'bulgarian', sets: 3 },
      { id: 'pullup', sets: 3 },
      { id: 'cableRow', sets: 3 },
      { id: 'lateralRaise', sets: 4 },
      { id: 'legExt', sets: 3 },
      { id: 'legRaise', sets: 3, ss: true },
      { id: 'plank', sets: 3 },
    ],
  },
};

// Můj gym: jedna část těla na den, bez legpresu, předkopávání, zakopávání a stroje na lýtka.
// Kostra a rozsahy opakování zůstávají z Dylanova plánu.
// cardio = kardio po vahách (min se počítají do týdenního cíle)
export const GYM_DAYS = {
  A: {
    key: 'A',
    weekday: 1,
    title: 'Den A – Horní tělo',
    short: 'Po',
    focus: 'Bench press, horní záda, ramena, paže',
    cardio: { min: 15, text: 'Kardio: 15 min chůze do kopce na pásu (sklon 8–12 %, svižně, ale ať můžeš mluvit)' },
    items: [
      { id: 'barbellBench', sets: 3 },
      { id: 'latPulldown', sets: 3 },
      { id: 'ohp', sets: 3 },
      { id: 'chestRow', sets: 3 },
      { id: 'machineLateral', sets: 4 },
      { id: 'facePull', sets: 3 },
      { id: 'ezCurl', sets: 3, ss: true },
      { id: 'ropePushdown', sets: 3 },
    ],
  },
  B: {
    key: 'B',
    weekday: 3,
    title: 'Den B – Core & spodní záda',
    short: 'St',
    focus: 'Spodní záda, střed těla, hrudník podruhé + nejvíc kardia',
    cardio: { min: 20, text: 'Intervaly 20 min na kole, veslu nebo pásu: 4 min volně, pak 8× 30 s rychle + 90 s volně. Nemáš den? Dej 20 min svižné chůze do kopce.' },
    items: [
      { id: 'barbellRdl', sets: 3, buildPlus: 1 },
      { id: 'inclineDb', sets: 3 },
      { id: 'superman', sets: 3 },
      { id: 'cableCrunch', sets: 3 },
      { id: 'pallofPress', sets: 3 },
      { id: 'lyingLegRaise', sets: 3, ss: true },
      { id: 'sidePlank', sets: 3 },
    ],
  },
  C: {
    key: 'C',
    weekday: 5,
    title: 'Den C – Nohy',
    short: 'Pá',
    focus: 'Přední a zadní stehna, hýždě, lýtka – jen s osou a jednoručkami',
    cardio: { min: 10, text: 'Kardio: 10 min volně na kole nebo chůze po rovině. Nohy už mají dost.' },
    items: [
      { id: 'squat', sets: 3, buildPlus: 1 },
      { id: 'hipThrust', sets: 3 },
      { id: 'bulgarian', sets: 3 },
      { id: 'rdl', sets: 3 },
      { id: 'heelGoblet', sets: 3 },
      { id: 'dbCalf', sets: 4 },
    ],
  },
};

// Krátká rozcvička, ať se trénink i s kardiem vejde do 90minutové rezervace.
// Rozcvičkové série u prvního cviku nevynechávat – ty chrání nejvíc.
const GYM_WARMUP = [
  '3 min svižně kolo, veslo nebo pás – lehce se zahřát',
  '10× kroužení pažemi dopředu i dozadu + 10× dřep s vlastní vahou',
  'První cvik: 2 lehké série (prázdná osa, pak asi polovina váhy)',
];

// Přepíná se v Nastavení → Tréninkový plán.
// overhead = minuty na rozcvičku a protažení (kardio má každý den svoje)
export const PLANS = {
  gym: { name: 'Můj gym', days: GYM_DAYS, warmup: GYM_WARMUP, warmupNote: 'Stačí 5 minut. Rozcvičkové série u prvního cviku ale nevynechávej.', overhead: 7 },
  dylan: { name: 'Dylanův režim', days: DAYS, warmup: null, warmupNote: '5–8 minut tě ochrání před zraněním.', overhead: 10 },
};

// Stroje, které v mém gymu nejsou – v plánu „Můj gym" se nenabízí ani jako náhrada.
export const NOT_IN_GYM = new Set(['legPress', 'hackSquat', 'hamCurl', 'seatedHamCurl', 'legExt', 'calfRaise', 'legPressCalf']);

// Týdenní cíl kardia v minutách (doporučení WHO: 150 min středně svižně).
export const CARDIO_GOAL = 150;

export const DAY_ORDER = ['A', 'B', 'C'];

export const WARMUP = [
  '5 min kolo / veslo / rychlá chůze do kopce – lehce se zpotit',
  '10× kroužení pažemi dopředu i dozadu',
  '2× 15 face pull s lehkou vahou (zdravá ramena pro všechny ty tlaky)',
  '10× hluboký dřep s vlastní vahou',
  'První cvik: 1–2 rozcvičkové série s polovičkou váhy',
];

export const COOLDOWN = [
  'LISS: 10–15 min chůze do kopce na pásu (sklon 8–12 %, svižně, dýchat nosem)',
  'Protažení hrudníku ve futrech dveří – 30 s na stranu',
  'Protažení zadních stehen a flexorů kyčle – 30 s na stranu',
  'Doplň vodu a do 2 hodin dej jídlo s bílkovinou',
];

// Volné dny (Út / Čt / So / Ne): aktivní regenerace jako v Dylanově plánu.
export const REST_DAY = {
  title: 'Aktivní regenerace (LISS)',
  desc: '30–45 min svižné chůze venku nebo do kopce. Podpoří spalování tuku a regeneraci bez únavy nohou.',
  minutes: 40,
};

// Sezóna = 12 týdnů. Pak začíná další sezóna, váhy zůstávají.
export const SEASON_WEEKS = 12;

export function phaseFor(week) {
  const w = ((week - 1) % SEASON_WEEKS) + 1;
  if (w <= 2) return {
    key: 'acclim', name: 'Aklimatizace', w, adv: false,
    desc: 'Tělo si zvyká. Lehké váhy, perfektní technika, nech si 3–4 opakování v rezervě.',
    setDelta: -1, rir: '3–4',
  };
  if (w <= 6) return {
    key: 'base', name: 'Základní výcvik', w, adv: false,
    desc: 'Plný počet sérií. Každý trénink zkus přidat opakování nebo váhu. 2–3 opakování v rezervě. Připravuješ se na Dylanovy rozsahy.',
    setDelta: 0, rir: '2–3',
  };
  if (w <= 10) return {
    key: 'build', name: 'Těžké týdny', w, adv: true,
    desc: 'Přecházíš na Dylanovy rozsahy: těžší váhy, méně opakování na hlavních cvicích, dřep 4×5. 1–2 opakování v rezervě.',
    setDelta: 0, rir: '1–2', buildPlus: true,
  };
  if (w === 11) return {
    key: 'peak', name: 'Ostrý týden', w, adv: true,
    desc: 'Test formy. Překonej své rekordy – ale technika má pořád přednost.',
    setDelta: 0, rir: '1', buildPlus: true,
  };
  return {
    key: 'deload', name: 'Regenerace', w, adv: false,
    desc: 'Deload: méně sérií, o 15 % lehčí váhy. Tělo teď dohání, co jsi natrénoval.',
    setDelta: -1, rir: '4', deload: true,
  };
}

export function setsFor(item, phase) {
  const n = item.sets + phase.setDelta + (phase.buildPlus && item.buildPlus ? item.buildPlus : 0);
  return Math.max(1, Math.min(5, n));
}

export function repsFor(ex, phase) {
  return phase.adv && ex.repsAdv ? ex.repsAdv : ex.reps;
}

export function unitLabel(ex) {
  switch (ex.unit) {
    case 'db': return 'kg / ruka';
    case 'kg': return 'kg';
    case 'bw': return 'vlastní váha';
    case 'sec': return 's';
  }
  return '';
}

export function roundTo(x, step) {
  return Math.round(x / step) * step;
}
