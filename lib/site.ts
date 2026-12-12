/* Everything the shop owner may want to change lives here. */

export const SITE = {
  name: "Barber Shop Kreshniku",
  short: "Kreshniku",
  // phone + hours + rating: Google Maps listing "BarberShop Kreshniku" (checked 2026-12-12)
  phone: "+383 49 244 405",
  phoneLocal: "049 244 405",
  tel: "tel:+38349244405",
  instagram: "https://www.instagram.com/barber_shop_kreshniku/",
  instagramDm: "https://ig.me/m/barber_shop_kreshniku",
  handle: "@barber_shop_kreshniku",
  threads: "https://www.threads.com/@barber_shop_kreshniku",
  street: "Rr. Adem Jashari",
  city: "Pejë",
  landmark: "Përballë Furrës Flamuri",
  maps: "https://www.google.com/maps?cid=8060439862694433954",
  directions: "https://www.google.com/maps/dir/?api=1&destination=42.6659255,20.301123",
  geo: { lat: 42.6659255, lng: 20.301123 },
  rating: { value: "5.0", count: 33 },
} as const;

/** Opening hours per weekday (0 = Sunday), [open, close] in hours, Europe/Belgrade time. */
export const HOURS: ReadonlyArray<readonly [number, number] | null> = [
  null,
  [9, 20],
  [9, 20],
  [9, 20],
  [9, 20],
  [9, 20],
  [9, 20],
];

export const DAYS = ["E diel", "E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë"] as const;
/** "hapet të hënën" — accusative forms for "opens on …" */
export const DAYS_ON = ["të dielën", "të hënën", "të martën", "të mërkurën", "të enjten", "të premten", "të shtunën"] as const;

export const NAV = [
  { id: "prerjet", label: "Prerjet" },
  { id: "si-punojme", label: "Si punojmë" },
  { id: "cmimet", label: "Çmimet" },
  { id: "ku-jemi", label: "Ku jemi" },
] as const;

/* Lookbook — every photo is a real client, from the shop's Instagram. */
export const CUTS = [
  {
    slug: "skin-fade",
    name: "Skin fade",
    line: "Nga lëkura lart, pa asnjë vijë.",
    detail: "Anët shkojnë deri në zero dhe kalimi bëhet aq i butë sa s'e dallon ku mbaron makina.",
    care: "Rifreskim çdo 2–3 javë",
  },
  {
    slug: "crop-fade",
    name: "Crop fade",
    line: "E shkurtër sipër, e pastër anash.",
    detail: "Balluke e drejtë dhe teksturë sipër. Rregullohet me gishta, pa tharëse.",
    care: "Rifreskim çdo 3 javë",
  },
  {
    slug: "tekstura",
    name: "Teksturë",
    line: "Lëvizje sipër, taper i butë poshtë.",
    detail: "Flokët lihen më të gjata sipër dhe punohen me gërshërë, që të bien vetë.",
    care: "Rifreskim çdo 4 javë",
  },
  {
    slug: "buzz",
    name: "Buzz + fade",
    line: "Makina në gjithë kokën, fade anash.",
    detail: "Më e thjeshta për t'u mbajtur: zgjohesh dhe je gati.",
    care: "Rifreskim çdo 2 javë",
  },
  {
    slug: "side-part",
    name: "Side part",
    line: "Vijë anash. Klasike që s'vjetrohet.",
    detail: "Vija hapet me brisk dhe anët lidhen me një fade të ulët.",
    care: "Rifreskim çdo 3 javë",
  },
  {
    slug: "femije",
    name: "Për fëmijë",
    line: "Me durim. Edhe për ata që s'rrinë rehat.",
    detail: "Prerje të pastra edhe për më të vegjlit, pa nxitim dhe pa lot.",
    care: "Deri në 12 vjeç",
  },
  {
    slug: "mjeker",
    name: "Fade + mjekër",
    line: "Fade-i vazhdon në mjekër pa ndërprerje.",
    detail: "Kalimi nga flokët te mjekra punohet si një e tërë, me kontur të pastër në fund.",
    care: "Mjekra: çdo javë",
  },
] as const;

/* "Si ndërtohet një fade" — zones are in % of /img/anatomy.webp (after crop). */
export const STEPS = [
  {
    key: "0",
    unit: "krehëri",
    title: "Zero",
    text: "Makina pa krehër, vetëm poshtë: rreth veshit dhe te qafa. Këtu fillon gjithçka.",
    band: [48, 70] as const,
    cam: { x: 0.42, y: 0.6, s: 1.55 },
  },
  {
    key: "0.5–1",
    unit: "krehëri",
    title: "Kalimi",
    text: "Pjesa që e dallon berberin. Kalim i butë, pa asnjë vijë dhe pa hije të prerë.",
    band: [37, 48] as const,
    cam: { x: 0.45, y: 0.43, s: 1.75 },
  },
  {
    key: "2–3",
    unit: "krehëri",
    title: "Trupi",
    text: "Anët marrin volum dhe lidhen me flokët sipër, që forma të duket e plotë.",
    band: [28, 37] as const,
    cam: { x: 0.45, y: 0.33, s: 1.6 },
  },
  {
    key: "Gërshërë",
    unit: "sipër",
    title: "Teksturë",
    text: "Sipër punohet me dorë. Teksturë që rri vetë, edhe pa produkt.",
    band: [11, 28] as const,
    cam: { x: 0.42, y: 0.2, s: 1.45 },
  },
  {
    key: "Brisk",
    unit: "në fund",
    title: "Konturi",
    text: "Në fund, me brisk: rreth veshit, te qafa dhe te balli. Detaji që e mbyll prerjen.",
    band: null,
    cam: { x: 0.3, y: 0.62, s: 1.9 },
  },
] as const;

/* TODO(client): prices are placeholders until the shop confirms them. */
export const PRICES = [
  { name: "Prerje klasike", note: "Makinë dhe gërshërë, sipas formës së kokës.", eur: 5 },
  { name: "Fade / skin fade", note: "Kalim i butë nga lëkura, pa vija.", eur: 6 },
  { name: "Mjekër", note: "Formë, kontur dhe brisk.", eur: 3 },
  { name: "Prerje + mjekër", note: "E plota, në një ulje.", eur: 8 },
  { name: "Fëmijë", note: "Deri në 12 vjeç.", eur: 4 },
  { name: "Larje + stilim", note: "Me produktin që i shkon flokut tënd.", eur: 2 },
] as const;

export const REELS = [
  { src: "atwork", title: "Prapa karriges", meta: "0:07" },
  { src: "curly", title: "Kaçurrela + fade, nga çdo kënd", meta: "0:11" },
  { src: "lambo", title: "Makina e re në tavolinë", meta: "JRL · Lamborghini" },
] as const;
