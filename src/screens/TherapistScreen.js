// =====================================================================
//  TherapistScreen.js — HET SCHERM VOOR DE THERAPEUT
//  Videogesprek (met sensordata erover), schakelaars, EPD en notities.
//
//  Dit scherm haalt zelf GEEN data op; die krijgt het binnen via props
//  vanuit App.js, net als het cliëntscherm.
//
//  Props:
//   serial    -> { values, status, error, connect } uit useSerialData
//   intensity -> { history, trend, stats } uit useMovementIntensity
// =====================================================================
import "./TherapistScreen.css";
import { useState } from "react";
import { DATA_DISPLAY } from "../config.js";
import EprList from "../components/Epr.js";
import Notes from "../components/Notes.js";
import VideoCall from "../components/VideoCall.js";
import Toggle from "../components/Toggle.js";

// De schakelaars onder de videocall: welk onderdeel en welke tekst.
// Een schakelaar erbij? Voeg hier een regel toe (en in DATA_DISPLAY.show in config.js).
const DATA_TOGGLES = [
  { key: "heatmap", label: "Heatmap" },
  { key: "label", label: "Label" },
  { key: "graph", label: "Graph" },
];

export default function TherapistScreen({ serial, intensity }) {
  // Wat staat er aan? Begint zoals ingesteld in config.js,
  // bijv. { heatmap: true, label: true, graph: true }
  const [show, setShow] = useState(DATA_DISPLAY.show);

  // Eén onderdeel aan- of uitzetten; de rest blijft zoals het was.
  function setPart(key, value) {
    setShow((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <main className="therapist-screen">
      {/* Linkerkolom: videocall met daaronder de schakelaars */}
      <div className="video-area">
        <VideoCall values={serial.values} intensity={intensity} show={show} />

        <div className="data-toggles">
          {DATA_TOGGLES.map((t) => (
            <Toggle
              key={t.key}
              label={t.label}
              checked={show[t.key]}
              onChange={(value) => setPart(t.key, value)}
              labelFirst
              className="toggle--soft"
            />
          ))}
        </div>
      </div>

      <EprList />
      <Notes />
    </main>
  );
}
