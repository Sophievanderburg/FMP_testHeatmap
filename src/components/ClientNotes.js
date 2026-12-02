// =====================================================================
//  ClientNotes.js — NOTITIES VAN DE CLIËNT TIJDENS DE SESSIE
//
//  - Lezen: elke regel wordt een opsommingspunt.
//  - Klik op het pen-icoon: het vak wordt bewerkbaar (tekstvak).
//    Elke nieuwe regel (Enter) = een nieuw opsommingspunt.
//  - Klik op het vinkje: klaar met schrijven, terug naar lezen.
//
//  De notities worden bewaard in de browser (localStorage). Ververs je de
//  pagina, dan staan ze er nog. Let op: alleen in DEZE browser op DEZE
//  computer; ze gaan niet naar een server.
// =====================================================================
import "./ClientNotes.css";
import { useEffect, useState } from "react";
import { IconPencil, IconCheck } from "@tabler/icons-react";

// Naam waaronder de notities in de browser bewaard worden.
const STORAGE_KEY = "nove-client-notes";

// Notities ophalen uit de browser (of leeg als er nog niets is).
// try/catch: in sommige situaties mag een pagina niets opslaan.
function loadNotes() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function ClientNotes() {
  const [text, setText] = useState(loadNotes); // de notities zelf
  const [editing, setEditing] = useState(false); // aan het schrijven?

  // Bij elke wijziging meteen bewaren.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, text);
    } catch {
      // Opslaan lukt niet: notities blijven alleen zolang de pagina open is.
    }
  }, [text]);

  // Tekst opsplitsen in regels; lege regels overslaan.
  const lines = text.split("\n").filter((line) => line.trim() !== "");

  return (
    <section className="client-notes panel">
      <div className="client-notes-header">
        <h1 className="panel-title">NOTES</h1>
        {/* Pen = beginnen met schrijven, vinkje = klaar */}
        <button
          type="button"
          className="client-notes-toggle"
          onClick={() => setEditing(!editing)}
          aria-label={editing ? "Stop editing notes" : "Edit notes"}
          aria-pressed={editing}
          title={editing ? "Done" : "Edit notes"}
        >
          {editing ? (
            <IconCheck size={30} stroke={1.75} />
          ) : (
            <IconPencil size={30} stroke={1.75} />
          )}
        </button>
      </div>

      {editing ? (
        // Schrijven: een groot tekstvak
        <textarea
          className="client-notes-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write your notes here. Every new line becomes a bullet point."
          autoFocus
          aria-label="Your notes"
        />
      ) : lines.length > 0 ? (
        // Lezen: elke regel een opsommingspunt
        <ul className="client-notes-list">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      ) : (
        // Nog niets geschreven
        <p className="client-notes-empty">
          No notes yet. Click the pencil to start writing.
        </p>
      )}
    </section>
  );
}
