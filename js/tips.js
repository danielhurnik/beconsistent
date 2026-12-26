export const TIPS = [
  'Za 40 let budeš chodit po schodech bez zábradlí, zatímco vrstevníci budou čekat na výtah.',
  'Silné nohy teď = v šedesáti pořád zvládneš vstát ze země bez opírání. Investice s nejlepším úrokem.',
  'Každý dřep je vklad na účet „samostatný v 80". Žádná banka ti takový úrok nedá.',
  'Svalová hmota je nejlepší pojistka proti cukrovce. A ani tě nestojí měsíčně ani korunu navíc.',
  'Bývalý sportovec se vrací rychleji. Svalová paměť je reálná věc – tělo si vzpomíná.',
  'Silný úchop je jeden z nejlepších ukazatelů dlouhověkosti. Jo, i ty jednoručky se počítají.',
  'Modelové nemají „dobré geny" – mají 3 roky nudné konzistence. Tohle je tvůj první týden z nich.',
  'Nikdo si nevzpomene, jestli jsi byl v pondělí unavený. Ale ty si budeš pamatovat, že jsi šel.',
  'Motivace přijde a odejde. Rezervace v kalendáři zůstane.',
  'Široká ramena + úzký pas = celá ta „model" silueta. Upažování dělej s láskou.',
  'Spánek je třetí trénink v týdnu, který nemusíš rezervovat. 7–9 hodin.',
  'Bílkovina: cca 2 g na kilo. Pro tebe ~150 g denně. Tvaroh, kuře, vejce, skyr, tuňák.',
  'Nejde o to být nejlepší v gymu. Jde o to být lepší, než jsi byl minulý týden.',
  'Těžká série trvá 40 sekund. Výsledek trvá roky.',
  'Až ti bude 60, budeš nosit vnoučata na ramenou. Tyhle tlaky nad hlavu jsou trénink na to.',
  'Zdravá záda nejsou náhoda. Rumunský mrtvý tah je preventivní prohlídka, kterou si děláš sám.',
  'Face pully dnes = rovná postava za 30 let. Tvoje budoucí já ti děkuje.',
  'Kardio na tvoje srdce, činky na tvoje kosti. Obojí na tvou hlavu.',
  'Kdo trénuje silově, má statisticky nižší riziko úmrtí ze všech příčin. Tohle je doslova trénink na život.',
  'Trénuješ jako před sezónou. Rozdíl je, že tahle sezóna nikdy nekončí – a ty ji vyhráváš.',
  'Den, kdy se ti nechce, je den, který tě nejvíc posune. Ten se počítá dvakrát.',
  'Svaly rostou v posteli, ne v gymu. Tady jen dáváš signál.',
  'Progrese není lineární. Některé týdny jen držíš. To je taky výhra.',
  'Pití vody: 30–35 ml na kilo váhy denně, v tréninkové dny klidně víc.',
  'Po čtyřicítce se ztrácí ~1 % svalů ročně. Ty si teď staví rezervu na desítky let dopředu.',
  'Lehké váhy na začátku nejsou slabost. Jsou to šlachy a klouby, co se taky musí naučit nová kila.',
  'Kreatin monohydrát 3–5 g denně je nejprozkoumanější doplněk na světě. Levný a funguje.',
  'Perfektní technika s 10 kg porazí ego s 20 kg. Pokaždé.',
  'Fotka každé 4 týdny ve stejném světle řekne víc než váha.',
  'Váha na váze může stát a ty se přitom měníš. Sval je hutnější než tuk.',
  'Nikdo se nedívá. A pokud ano, tak tě respektuje, že tam jsi.',
  'Jako bývalý sportovec víš, že zápas se vyhrává na tréninku. Tohle je trénink.',
  'Trénink máš v kalendáři. Neptej se, jestli se ti chce. Prostě je čas.',
  'Každá odškrtnutá série je důkaz. Důkazy se nehádají.',
  'Pozdní kafe = horší spánek = horší trénink. Poslední kafe do 14:00.',
  'Chůze 8–10 tisíc kroků denně spálí víc než jakýkoli „fat burner".',
  'V šedesáti budeš ten děda, co na dovolené vyleze na horu jako první.',
  'Rovnováha a síla nohou = žádné zlomené kyčle ve stáří. Výpady jsou tvůj airbag.',
  'Silnější tělo = lepší nálada. Cvičení má podobný efekt jako antidepresiva, jen bez receptu.',
  'Tvoje tepová frekvence v klidu za 3 měsíce klesne. Tvoje srdce to ocení.',
  'Rest timer není doporučení. Dodrž ho – sval potřebuje doplnit energii.',
  'Kdo dělá 3 tréninky týdně rok, má 156 vyhraných dní. Začni počítat.',
  'Nedělej druhý den nic víc. Plán funguje. Důvěřuj procesu.',
  'Po tréninku se cítíš líp. Pokaždé. Ještě nikdy nikdo nelitoval odcvičeného tréninku.',
];

export function randomTip(seed) {
  const i = seed == null ? Math.floor(Math.random() * TIPS.length) : Math.abs(seed) % TIPS.length;
  return TIPS[i];
}

// Hlášky na konci série / cviku
export const HYPE = [
  'Čistě odvedeno.', 'Tak se to dělá.', 'Další kostička do zdi.', 'Body na účet.',
  'Tvoje budoucí záda děkují.', 'Bez výmluv.', 'Sezóna se vyhrává teď.', 'Solidní práce.',
];

export const RANKS = [
  { xp: 0, name: 'Rekrut' },
  { xp: 400, name: 'Kadet' },
  { xp: 1000, name: 'Vojín' },
  { xp: 1800, name: 'Svobodník' },
  { xp: 2800, name: 'Desátník' },
  { xp: 4000, name: 'Četař' },
  { xp: 5500, name: 'Rotný' },
  { xp: 7500, name: 'Poručík' },
  { xp: 10000, name: 'Kapitán' },
  { xp: 13000, name: 'Major' },
  { xp: 17000, name: 'Plukovník' },
  { xp: 22000, name: 'Generál' },
  { xp: 30000, name: 'Legenda' },
];

export function rankFor(xp) {
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].xp) idx = i;
  const cur = RANKS[idx];
  const next = RANKS[idx + 1] || null;
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { ...cur, idx, next, pct };
}
