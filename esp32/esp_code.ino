// =====================================================================
//  fsr_mux_led.ino — SENSOREN UITLEZEN + VERBINDINGSSTATUS OP RGB-LAMPJE
//
//  Wat doet dit programma?
//   1. Leest de FSR-sensoren uit via de multiplexer en stuurt de waarden
//      naar de webapp (C0:123,C1:456,...), net als eerst.
//   2. Luistert naar berichtjes van de webapp en zet het lampje:
//        WIT (aan)        -> alleen stroom, geen app verbonden
//        WIT (vloeiend)   -> de app is aan het verbinden
//        GROEN            -> de app is verbonden
//
//  Berichtjes die de webapp stuurt (elk op een eigen regel):
//   "CONNECTING" -> de app heeft de poort net geopend
//   "CONNECTED"  -> de app ontvangt goede data
//   "PING"       -> "ik ben er nog" (elke seconde)
//  Komt er een tijdje geen bericht meer (tabblad dicht, kabel eruit)?
//  Dan gaat het lampje vanzelf terug naar wit.
// =====================================================================

// ------------------------------- INSTELLINGEN ------------------------

// Multiplexer
const int SIG_PIN = 1;                 // SIG van de multiplexer zit op pin 1
const int S_PINS[4] = {4, 5, 6, 7};    // S0, S1, S2, S3
const int NUM_CHANNELS = 16;            // Hoeveel kanalen we uitlezen (later 16)
const unsigned long READ_INTERVAL_MS = 50;  // Elke 50 ms een meetronde (20x per seconde)

// RGB-lampje
const int LED_R = 8;
const int LED_G = 10;
const int LED_B = 9;
// true  = lampje gaat AAN bij HIGH (common cathode, zoals nu bij jou: rood brandde met HIGH)
// false = lampje gaat AAN bij LOW  (common anode)
const bool LED_ACTIVE_HIGH = true;

// Verbinding
const unsigned long BREATHE_PERIOD_MS = 500;     // Vloeiend knipperen: één keer uit én weer aan duurt 1 s
const unsigned long CONNECTING_MIN_MS = 2000;     // Minimaal zo lang knipperen voordat hij groen wordt
const unsigned long CONNECTION_TIMEOUT_MS = 3000; // Zo lang geen bericht -> terug naar wit

// ------------------------------- TOESTAND ----------------------------

// De drie mogelijke toestanden van de verbinding.
enum ConnectionState { IDLE, CONNECTING, CONNECTED };
ConnectionState state = IDLE;          // Begint op IDLE: alleen stroom, wit licht

unsigned long lastMessageTime = 0;     // Wanneer kwam het laatste bericht binnen?
unsigned long connectingSince = 0;     // Wanneer begon het knipperen?
bool connectedRequested = false;       // Heeft de app al "CONNECTED" gestuurd?
unsigned long lastReadTime = 0;        // Wanneer was de laatste meetronde?
String incoming = "";                  // Hier verzamelen we binnenkomende tekst

// ------------------------------- LAMPJE ------------------------------

// Zet het lampje op een kleur met een helderheid per kleur.
// r, g, b = helderheid van 0 (uit) t/m 255 (helemaal aan).
// analogWrite laat de pin heel snel aan/uit schakelen (PWM). Hoe langer
// "aan" per keer, hoe feller het lampje lijkt. Zo kun je dimmen.
void setLed(int r, int g, int b) {
  // Bij een common-anode-lampje is alles omgedraaid: 0 = aan, 255 = uit.
  if (!LED_ACTIVE_HIGH) {
    r = 255 - r;
    g = 255 - g;
    b = 255 - b;
  }
  analogWrite(LED_R, r);
  analogWrite(LED_G, g);
  analogWrite(LED_B, b);
}

// Berekent de helderheid voor het vloeiende knipperen ("ademen").
// Geeft een getal van 0 t/m 255 dat soepel op en neer gaat.
int breatheBrightness() {
  // Waar zijn we in de huidige "ademhaling"? 0.0 = begin, 1.0 = eind.
  // We tellen vanaf het moment dat het knipperen begon, zodat elke
  // ademhaling netjes vanaf "vol aan" start (aansluitend op het witte licht).
  unsigned long elapsed = millis() - connectingSince;
  float phase = (elapsed % BREATHE_PERIOD_MS) / (float)BREATHE_PERIOD_MS;

  // Een cosinusgolf gaat vloeiend van 1 (aan) naar 0 (uit) en weer naar 1.
  float wave = (1.0 + cos(2.0 * PI * phase)) / 2.0;

  // Ogen zien helderheid niet lineair: een lampje op halve kracht lijkt
  // bijna even fel als volle kracht. Door te kwadrateren voelt het
  // aan- en uitgaan gelijkmatiger.
  wave = wave * wave;

  return (int)(wave * 255);
}

// Kiest de kleur van het lampje op basis van de toestand.
void updateLed() {
  if (state == IDLE) {
    setLed(255, 255, 255);                 // Wit = rood + groen + blauw, vol aan
  } else if (state == CONNECTING) {
    int level = breatheBrightness();
    setLed(level, level, level);           // Wit, vloeiend aan en uit
  } else if (state == CONNECTED) {
    setLed(0, 255, 0);                     // Alleen groen
  }
}

// ---------------------------- BERICHTEN LEZEN ------------------------

// Verwerkt één compleet bericht van de webapp.
void handleMessage(String message) {
  message.trim();                          // Spaties en enters weghalen
  lastMessageTime = millis();              // Er is weer iets binnengekomen

  if (message == "CONNECTING") {
    state = CONNECTING;                    // Poort is open: wit knipperen
    connectingSince = millis();            // Onthoud wanneer het knipperen begon
    connectedRequested = false;
  } else if (message == "CONNECTED") {
    connectedRequested = true;             // Groen wordt het pas na CONNECTING_MIN_MS
  } else if (message == "PING") {
    // Pings terwijl we op wit staan (bijv. na een herstart van de ESP32):
    // de app is er duidelijk, dus meteen groen.
    if (state == IDLE) state = CONNECTED;
  }
}

// Leest alle tekens die binnen zijn gekomen. Een bericht is klaar bij '\n'.
void readMessages() {
  while (Serial.available() > 0) {
    char c = Serial.read();
    if (c == '\n') {
      handleMessage(incoming);
      incoming = "";                       // Klaar voor het volgende bericht
    } else if (incoming.length() < 32) {   // Beveiliging tegen hele lange rommel
      incoming += c;
    }
  }
}

// Wisselt van toestand op basis van de tijd.
void updateState() {
  unsigned long now = millis();

  // Minstens CONNECTING_MIN_MS geknipperd én de app zegt "verbonden"? Dan groen.
  if (state == CONNECTING && connectedRequested && now - connectingSince >= CONNECTING_MIN_MS) {
    state = CONNECTED;
  }

  // Al een tijdje niets gehoord van de app (tabblad dicht, kabel eruit)?
  // Dan terug naar wit.
  if (state != IDLE && now - lastMessageTime > CONNECTION_TIMEOUT_MS) {
    state = IDLE;
    connectedRequested = false;
  }
}

// ---------------------------- SENSOREN -------------------------------

// Kies een kanaal (0 t/m 15). Het kanaalnummer gaat als binair getal over
// 4 draden. Voorbeeld: kanaal 5 = 0101 -> S0=1, S1=0, S2=1, S3=0
void selectChannel(int channel) {
  for (int i = 0; i < 4; i++) {
    digitalWrite(S_PINS[i], (channel >> i) & 1);
  }
}

// Leest alle kanalen uit en stuurt één regel: C0:123,C1:456,...
void readAndSendSensors() {
  for (int ch = 0; ch < NUM_CHANNELS; ch++) {
    selectChannel(ch);
    delayMicroseconds(10);             // Heel even wachten tot het signaal stabiel is
    analogRead(SIG_PIN);               // Eerste meting weggooien
    int value = analogRead(SIG_PIN);   // Echte meting

    Serial.print("C");
    Serial.print(ch);
    Serial.print(":");
    Serial.print(value);
    if (ch < NUM_CHANNELS - 1) Serial.print(",");
  }
  Serial.println();                    // Nieuwe regel = één meetronde klaar
}

// ------------------------------ SETUP + LOOP -------------------------

void setup() {
  Serial.begin(115200);

  for (int i = 0; i < 4; i++) {
    pinMode(S_PINS[i], OUTPUT);
  }

  pinMode(LED_R, OUTPUT);
  pinMode(LED_G, OUTPUT);
  pinMode(LED_B, OUTPUT);
  updateLed();                         // Meteen wit bij het opstarten
}

void loop() {
  // Deze vier dingen gebeuren steeds opnieuw, heel snel achter elkaar.
  // We gebruiken bewust geen delay(), anders zou het knipperen haperen
  // en zouden berichten van de app blijven liggen.
  readMessages();
  updateState();
  updateLed();

  // Elke READ_INTERVAL_MS een meetronde.
  if (millis() - lastReadTime >= READ_INTERVAL_MS) {
    lastReadTime = millis();
    readAndSendSensors();
  }
}