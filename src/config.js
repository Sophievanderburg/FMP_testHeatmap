export const BAUD_RATE = 115200;

// =====================================================================
//  DE MAT — vorm en maten (alles in centimeters)
// =====================================================================
//  De mat bestaat uit panelen (van boven naar beneden). In elk paneel
//  zitten horizontale stroken van 32 x 4 cm. De ruimte tussen de stroken
//  wordt automatisch gelijk verdeeld over de hoogte van de mat.
export const MAT = {
  widthCm: 40, // totale breedte van de mat
  heightCm: 93, // totale hoogte van de mat
  stripWidthCm: 32, // breedte van één strook
  stripHeightCm: 4, // hoogte van één strook
  cornerRadiusCm: 4, // hoe rond de hoeken van de panelen zijn
  panelGapCm: 0.3, // naad tussen rug en zitting

  // Panelen van BOVEN naar BENEDEN, met het aantal stroken erin.
  panels: [
    { name: "Rug", strips: 10 },
    { name: "Zitting", strips: 7 },
  ],
};

// =====================================================================
//  SENSOREN — waar ligt elke sensor op de mat?
// =====================================================================
//  channel -> kanaal op de multiplexer (C0 = 0, C1 = 1, ...)
//  panel   -> in welk paneel ("Rug" of "Zitting", zie MAT.panels)
//  strip   -> welke strook in dat paneel, geteld van BOVEN (1 = bovenste)
//  xCm     -> afstand vanaf de LINKERKANT van de strook, in cm (0 t/m 32)
//
//  Deze posities zijn geschat uit je schets. Meet ze na op je echte
//  stroken en vul de juiste waarden in.
export const SENSORS = [
  // --- Zitting ---
  { channel: 0, panel: "Zitting", strip: 6, xCm: 7.5 },
  { channel: 1, panel: "Zitting", strip: 6, xCm: 24.5 },
  { channel: 2, panel: "Zitting", strip: 4, xCm: 4.8 },
  { channel: 3, panel: "Zitting", strip: 4, xCm: 11.1 },
  { channel: 4, panel: "Zitting", strip: 4, xCm: 20.9 },
  { channel: 5, panel: "Zitting", strip: 4, xCm: 27.2 },
  { channel: 6, panel: "Zitting", strip: 2, xCm: 8.6 },
  { channel: 7, panel: "Zitting", strip: 2, xCm: 13.5 },
  { channel: 8, panel: "Zitting", strip: 2, xCm: 18.5 },
  { channel: 9, panel: "Zitting", strip: 2, xCm: 23.4 },
  // --- Rug ---
  { channel: 10, panel: "Rug", strip: 9, xCm: 11.8 },
  { channel: 11, panel: "Rug", strip: 9, xCm: 20.2 },
  { channel: 12, panel: "Rug", strip: 7, xCm: 11.8 },
  { channel: 13, panel: "Rug", strip: 7, xCm: 20.2 },
  { channel: 14, panel: "Rug", strip: 4, xCm: 9.4 },
  { channel: 15, panel: "Rug", strip: 4, xCm: 22.6 },
];

export const LEVELS = [
  { max: 30, color: "#144656", label: "Geen druk" }, // blauw
  { max: 125, color: "#519CA8", label: "Weinig druk" }, // groen
  { max: 300, color: "#F1896F", label: "Meer druk" }, // geel
  { max: Infinity, color: "#F04D23", label: "Veel druk" }, // rood
];

// Instellingen voor de heatmap.
export const HEATMAP = {
  pxPerCm: 20, // tekenresolutie: hoeveel pixels per cm (scherpte)
  cellSize: 8, // grootte van één tegeltje in pixels (kleiner = gladder, maar trager)
  power: 2, // hoe sterk een dichtbije sensor meetelt

  // Hoe de druk tussen de sensoren geschat wordt (uitleg: interpolate.js):
  //  "kernel"  -> elke sensor is een zachte vlek; vlekken die dicht bij
  //               elkaar liggen lopen in elkaar over (aanrader)
  //  "fade"    -> tussen sensoren gewone overgang, pas BUITEN de sensoren
  //               zakt de druk naar 0 (geeft soms rare vormen)
  //  "falloff" -> druk zakt naar 0 als je verder van een sensor af komt,
  //               ook tussen twee ingedrukte sensoren
  //  "idw"     -> gemiddelde van alle sensoren, ook ver weg (oude manier)
  interpolation: "kernel",
  // Alleen voor "kernel":
  //  kernelSpreadCm       -> hoe breed één vlek is, per paneel en per
  //                          richting (x = links-rechts, y = boven-onder).
  //                          Groter = vloeiender, kleiner = scherper.
  //                          Verschillende x en y = ovale vlekken, passend
  //                          bij hoe iemand zit:
  //                           Zitting: bovenbenen lopen van achter naar
  //                             voren (boven-onder in beeld) -> y groter.
  //                             Smal in x, zodat linker- en rechterbeen
  //                             apart blijven.
  //                           Rug: rug en schouderbladen drukken breed
  //                             tegen de leuning -> x groter.
  //                          Zelfde getal voor x en y = ronde vlekken.
  //  kernelHalfDistanceCm -> op hoeveel cm van één losse sensor de druk de
  //                          helft is. Groter = vlekken lopen verder uit.
  kernelSpreadCm: {
    Rug: { x: 6, y: 4 },
    Zitting: { x: 4, y: 6 },
  },
  kernelHalfDistanceCm: 11,
  // Alleen voor "fade": tot hoeveel cm van de dichtstbijzijnde sensor geen
  // verzwakking, en op hoeveel cm de druk helemaal 0 is.
  // 9 cm = net iets meer dan de halve afstand tussen de verst uit elkaar
  // liggende buren (C0 en C1, 17 cm), zodat het midden daartussen niet wegzakt.
  fadeStartCm: 9,
  fadeEndCm: 15,
  // Alleen voor "falloff": op hoeveel cm van een sensor is de druk gehalveerd?
  // Groter = vlekken lopen verder uit. Kleiner = kleinere, scherpere vlekken.
  halfDistanceCm: 5,
  // Rug en zitting apart berekenen? (true = een sensor in de zitting
  // beïnvloedt de rug niet, en andersom)
  separatePanels: true,
  // Gevoeligheid per paneel (alleen voor de heatmap): de meetwaarde wordt
  // hiermee vermenigvuldigd voordat de kleur bepaald wordt.
  // Tegen de rugleuning druk je veel minder hard dan op de zitting, dus
  // zonder dit blijft de rug bijna altijd blauw.
  //  1   = gewoon (zoals gemeten)
  //  2   = 2× zo gevoelig: een rugsensor die 150 meet, kleurt als 300
  // De grafiek en het label gebruiken nog steeds de echte meetwaarden.
  panelGain: {
    Rug: 5.5,
    Zitting: 1,
  },
  // Heatmap horizontaal spiegelen? (true = links en rechts omgedraaid)
  // Nodig omdat de cliënt tegenover de laptop zit: wat voor de cliënt
  // "links" is, zit voor de therapeut aan de rechterkant van het beeld.
  mirror: true,
  colorMode: "levels", // "levels" (4 kleuren) of "smooth" (vloeiend)
  maxValue: 4095, // hoogste ADC-waarde (alleen voor "smooth")
  emptyColor: "#dddddd", // kleur van de mat zolang er nog geen data is

  // Stroken en sensoren tonen?
  showLayoutByDefault: false, // stand van de schakelaar bij het openen
  stripColor: "rgba(255, 255, 255, 0.35)", // vulling van de stroken
  stripBorder: "rgba(255, 255, 255, 0.8)", // rand van de stroken
  sensorColor: "rgba(0, 0, 0, 0.55)", // rondje van een sensor
  sensorRadiusCm: 1.1, // grootte van het rondje
};

// =====================================================================
//  VERBINDING MET DE ESP32
// =====================================================================
export const CONNECTION = {
  // Om de hoeveel milliseconden de app "PING" stuurt naar de ESP32.
  heartbeatMs: 1000,
};

// =====================================================================
//  FILTER (ruwe sensorwaarden rustiger maken, vóór alle berekeningen)
// =====================================================================
// Low-pass filter (EMA): dempt snelle ruis, laat echte beweging door.
// Geldt voor ALLES: heatmap, grafiek en label. Uitleg: utils/lowPass.js.
//  1    = filter uit (ruwe waarden)
//  0.5  = standaard: ruis flink minder, ~0,1 s vertraging
//  0.2  = heel rustig, maar heatmap loopt merkbaar achter
// Tip: met dit filter is er minder ruis, dus INTENSITY.noiseThreshold kan
// waarschijnlijk omlaag (bijv. naar 30). Test dit met stilzitten.
export const FILTER = {
  lowPassAlpha: 0.5,
};

// =====================================================================
//  BEWEGINGSINTENSITEIT
// =====================================================================
//  Hoe het werkt: bij elke meting kijken we hoeveel ELKE sensor veranderd
//  is t.o.v. de vorige meting, en tellen dat op. Al die veranderingen
//  binnen één seconde samen = de bewegingsintensiteit van die seconde.
//  Stilzitten -> bijna 0. Veel verschuiven -> hoog getal.
export const INTENSITY = {
  // Hoe ver de grafiek terugkijkt, in seconden (300 = 5 minuten).
  windowSeconds: 300,

  // Om de hoeveel seconden er een punt in de grafiek bijkomt.
  bucketSeconds: 1,

  // Veranderingen kleiner dan dit (per sensor, per meting) tellen niet mee.
  noiseThreshold: 10,
};

// =====================================================================
//  TRENDLABEL (Toenemend / Afnemend / Stabiel / Piekend / Abrupte dip)
// =====================================================================
//  Zet showDebug op true: dan zie je onder de grafiek de getallen
//  waarmee het label berekend wordt. Daarmee kun je de drempels afstellen.
export const TREND = {
  // Pas een label tonen als er minstens zoveel seconden data is.
  minDataSeconds: 10,

  // --- Toenemend / Afnemend / Stabiel ---
  // We trekken een rechte lijn door de laatste X seconden en kijken naar
  // de helling (hoeveel de intensiteit per seconde stijgt of daalt).
  trendWindowSeconds: 10,
  // Helling groter dan dit -> "Toenemend"; kleiner dan min dit -> "Afnemend";
  // daartussen -> "Stabiel".
  slopeThreshold: 5,

  // --- Piekend / Abrupte dip ---
  // We vergelijken het gemiddelde van de laatste paar seconden ("recent")
  // met het gemiddelde van de periode daarvoor ("basis").
  spike: {
    recentSeconds: 5, // lengte van "recent"
    baselineSeconds: 30, // lengte van "basis" (direct daarvoor)
    minIncrease: 1500, // recent minstens zoveel HOGER -> "Piekend"
    minDecrease: 1500, // recent minstens zoveel LAGER -> "Abrupte dip"
  },

  // --- Rust in het label (tegen knipperen) ---
  // Een label blijft minimaal zoveel seconden staan voordat het mag wisselen.
  minLabelSeconds: 5,
  // Piekend en Abrupte dip blijven langer staan, zodat de therapeut ze ziet.
  spikeHoldSeconds: 10,

  // Tekst en pijltje per label. Pas hier de woorden aan als je wilt.
  labels: {
    measuring: { text: "No data yet...", arrow: "" },
    increasing: { text: "Increasing", arrow: "↗" },
    decreasing: { text: "Decreasing", arrow: "↘" },
    stable: { text: "Stable", arrow: "→" },
    spike: { text: "Spike", arrow: "↑" },
    dip: { text: "Dip", arrow: "↓" },
  },

  // Getallen achter het label tonen (handig tijdens testen).
  showDebug: true,
};

// =====================================================================
//  GRAFIEK (uiterlijk)
// =====================================================================
export const GRAPH = {
  width: 200, // breedte van de tekening (tekenruimte, niet schermpixels)
  height: 70, // hoogte van het lijngebied
  lineColor: "#ffffff", // kleur van de lijn (wit, over het videobeeld)
  lineWidth: 2, // dikte van de lijn
  axisColor: "#ffffff", // kleur van de assen

  // Labels onder de x-as: [seconden geleden, tekst]
  xTicks: [
    [240, "-4:00"],
    [120, "-2:00"],
    [0, "Now"],
  ],

  // De y-as schaalt automatisch mee met de hoogste waarde in beeld.
  // Maar nooit lager dan dit, zodat ruis bij stilzitten niet groot oogt.
  minYMax: 1000,

  // --- Rustiger lijn (alleen het uiterlijk, het trendlabel verandert niet) ---
  // Elk punt in de grafiek = gemiddelde van de laatste X seconden. 1 = geen afvlakking, 10 = heel glad (maar reageert trager).
  smoothSeconds: 5,
  // Hoe rond de bochten tussen punten zijn: 0 = scherpe hoeken, 1 = heel rond.
  curveTension: 0.8,

  // true  = zoals de Arduino Serial Plotter: van laagste tot hoogste waarde in beeld
  // false = altijd vanaf 0
  autoScale: true,
  // Het verschil tussen onder- en bovenkant is minstens zoveel.
  // 0 = precies zoals Arduino (altijd helemaal ingezoomd).
  minRange: 200,
  // Over hoeveel seconden (vanaf nu terug) de schaal bepaald wordt.
  autoScaleSeconds: 10,
};

// =====================================================================
//  WAT IS ER ZICHTBAAR OP HET THERAPEUTSCHERM?
// =====================================================================
//  Stand van de schakelaars onder de videocall bij het openen.
export const DATA_DISPLAY = {
  show: { heatmap: true, label: true, graph: true },
};

// =====================================================================
//  CAMERA (op het therapeutscherm)
// =====================================================================
export const CAMERA = {
  // In welk vak komt je eigen camerabeeld?
  //  "video"  -> het grote beeld (handig voor demo's: jij zit op de mat)
  //  "caller" -> het kleine beeld rechtsonder (zoals bij Zoom/Teams)
  position: "video",
  // Gespiegeld, zoals in een spiegel?
  mirror: true,
  // Staat de camera aan als je het therapeutscherm opent?
  startOn: true,
};

// =====================================================================
//  LOBBY (wachtkamer voor het gesprek)
// =====================================================================
export const LOBBY = {
  meetingTitle: "Meeting Title", // titel boven de datum
  roundToMinutes: 5, // begintijd = nu, naar boven afgerond op zoveel minuten
  durationMinutes: 60, // eindtijd = begintijd + zoveel minuten
};
