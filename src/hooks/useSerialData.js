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
  useEffect(
    () => () => {
      cleanupRef.current();
    },
    [],
  );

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
    let port = null; // De USB-poort (onthouden om hem netjes te sluiten)
    let reader = null; // Hiermee lezen we van de ESP32
    let confirmed = false; // Hebben we al goede data gezien?

    // Stuurt één bericht naar de ESP32 (met '\n' erachter = einde bericht).
    async function send(message) {
      if (!writer) return;
      try {
        await writer.write(message + "\n");
      } catch {
        // Verbinding is weg; niets aan te doen.
      }
    }

    // Alles netjes stoppen, en de poort sluiten zodat je later opnieuw
    // kunt verbinden. Elke stap in een eigen try: als de kabel eruit is,
    // kan sluiten zelf ook mislukken, en dat is dan niet erg.
    async function cleanup() {
      clearInterval(heartbeat);
      heartbeat = null;
      try {
        reader?.releaseLock();
      } catch {}
      try {
        writer?.releaseLock();
      } catch {}
      try {
        await port?.close();
      } catch {}
      reader = null;
      writer = null;
      port = null;
    }
    cleanupRef.current = cleanup;

    try {
      setStatus("connecting");

      // Laat de gebruiker de poort van de ESP32 kiezen (bijv. usbmodem...).
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: BAUD_RATE });
      setError(null);

      // --- Schrijven: tekst omzetten naar bytes en naar de ESP32 sturen ---
      const encoder = new TextEncoderStream();
      // .catch(): valt de verbinding weg, dan geeft deze "doorstroom" een fout.
      // Die vangen we hier op, anders toont React een rood foutscherm.
      encoder.readable.pipeTo(port.writable).catch(() => {});
      writer = encoder.writable.getWriter();
      await send("CONNECTING"); // Lampje gaat wit knipperen

      // --- Lezen: bytes van de ESP32 omzetten naar tekst ---
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable).catch(() => {}); // zie hierboven
      reader = decoder.readable.getReader();

      // Tekst komt in stukjes binnen, niet per hele regel. Daarom bewaren we
      // alles in 'buffer' en verwerken we alleen regels die compleet zijn.
      let buffer = "";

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
      await cleanup();
      setStatus("disconnected");
    } catch (err) {
      await cleanup();

      if (confirmed || err.name === "NetworkError") {
        // De verbinding WAS er, maar is weggevallen (kabel eruit, mat uit).
        // Geen foutmelding: de status springt gewoon naar "niet verbonden".
        // De rest van de app (zoals de videocall) gaat gewoon door.
        setStatus("disconnected");
        setError(null);
      } else if (err.name === "NotFoundError") {
        // In het keuzevenster op "Annuleren" geklikt: niets aan de hand.
        setStatus("disconnected");
        setError(null);
      } else {
        // Verbinden lukte niet. Meest voorkomende oorzaak: de Serial
        // Monitor in Arduino staat nog open.
        setStatus("error");
        setError(err.message + " (staat de Serial Monitor nog open?)");
      }
    }
  }, []);

  return { values, status, error, connect };
}
