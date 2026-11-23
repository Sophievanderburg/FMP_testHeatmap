// =====================================================================
//  useSerialData.js — DE DATABRON (verbinding met de ESP32 via USB)
//
//  Dit is een "custom hook": een herbruikbaar stukje React-logica.
//  Het regelt de verbinding en geeft terug:
//    values  -> de laatste meetwaarde per kanaal, bijv. { 0: 123, 1: 456 }
//    status  -> "disconnected" | "connecting" | "connected" | "error"
//    error   -> foutmelding (tekst) of null
//    connect -> functie om de verbinding te starten (voor de knop)
//
//  NIEUW: de app stuurt nu ook berichtjes TERUG naar de ESP32, zodat het
//  lampje de verbinding kan laten zien:
//    "CONNECTING" -> poort net geopend         (lampje knippert wit)
//    "CONNECTED"  -> eerste goede data binnen  (lampje wordt groen)
//    "PING"       -> elke seconde "ik ben er nog"
//  Stopt de app (tabblad dicht), dan stoppen de pings en gaat het lampje
//  vanzelf terug naar wit.
//
//  WAAROM APART? De rest van de app weet niet HOE de data binnenkomt.
//  Straks maken we een useWebSocketData.js (wifi) die precies hetzelfde
//  teruggeeft. Dan wissel je in App.js één regel om, en werkt alles door.
// =====================================================================
import { useState, useCallback, useRef, useEffect } from "react";
import { BAUD_RATE, CONNECTION } from "../config.js";
import { parseLine } from "../utils/parseLine.js";

export function useSerialData() {
  // useState = een waarde die React onthoudt. Verandert hij, dan tekent
  // React de pagina opnieuw met de nieuwe waarde.
  const [values, setValues] = useState({});
  const [status, setStatus] = useState("disconnected");
  const [error, setError] = useState(null);

  // Hier bewaren we een "opruim"-functie, zodat de ping-timer stopt als de
  // app afgesloten wordt. (useRef = onthouden zonder opnieuw te tekenen.)
  const cleanupRef = useRef(() => {});
  useEffect(() => () => cleanupRef.current(), []);

  const connect = useCallback(async () => {
    // Web Serial werkt alleen in Chrome en Edge (niet in Safari/Firefox).
    if (!("serial" in navigator)) {
      setStatus("error");
      setError(
        "Deze browser ondersteunt geen Web Serial. Gebruik Chrome of Edge.",
      );
      return;
    }

    let writer = null; // Hiermee schrijven we naar de ESP32
    let heartbeat = null; // De timer die elke seconde "PING" stuurt

    // Stuurt één bericht naar de ESP32 (met '\n' erachter = einde bericht).
    async function send(message) {
      if (!writer) return;
      try {
        await writer.write(message + "\n");
      } catch {
        // Verbinding is weg; niets aan te doen.
      }
    }

    // Alles netjes stoppen.
    function cleanup() {
      clearInterval(heartbeat);
      heartbeat = null;
      writer = null;
    }
    cleanupRef.current = cleanup;

    try {
      setStatus("connecting");

      // Laat de gebruiker de poort van de ESP32 kiezen (bijv. usbmodem...).
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: BAUD_RATE });
      setError(null);

      // --- Schrijven: tekst omzetten naar bytes en naar de ESP32 sturen ---
      const encoder = new TextEncoderStream();
      encoder.readable.pipeTo(port.writable);
      writer = encoder.writable.getWriter();
      await send("CONNECTING"); // Lampje gaat wit knipperen

      // --- Lezen: bytes van de ESP32 omzetten naar tekst ---
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable);
      const reader = decoder.readable.getReader();

      // Tekst komt in stukjes binnen, niet per hele regel. Daarom bewaren we
      // alles in 'buffer' en verwerken we alleen regels die compleet zijn.
      let buffer = "";
      let confirmed = false; // Hebben we al goede data gezien?

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop(); // Laatste stuk is misschien nog niet af.

        for (const line of lines) {
          const parsed = parseLine(line.trim());
          if (Object.keys(parsed).length > 0) {
            setValues((prev) => ({ ...prev, ...parsed }));

            // Eerste goede data? Dan pas zijn we echt verbonden.
            if (!confirmed) {
              confirmed = true;
              setStatus("connected");
              send("CONNECTED"); // Lampje wordt groen
              heartbeat = setInterval(
                () => send("PING"),
                CONNECTION.heartbeatMs,
              );
            }
          }
        }
      }
      cleanup();
      setStatus("disconnected");
    } catch (err) {
      // Meest voorkomende oorzaken: Serial Monitor staat nog open,
      // of je hebt in het keuzevenster op "Annuleren" geklikt.
      cleanup();
      setStatus("error");
      setError(err.message + " (staat de Serial Monitor nog open?)");
    }
  }, []);

  return { values, status, error, connect };
}
