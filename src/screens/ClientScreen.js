// =====================================================================
//  ClientScreen.js — HET SCHERM VOOR DE CLIËNT
//
//  Dit scherm haalt zelf GEEN data op; die krijgt het binnen via props
//  vanuit App.js. Zo blijft de verbinding met de ESP32 (en de grafiek
//  van de laatste 5 minuten) bestaan als je even van scherm wisselt.
//
//  Props:
//   serial    -> { values, status, error, connect } uit useSerialData
//   intensity -> { history, trend, stats } uit useMovementIntensity
// =====================================================================
import "./ClientScreen.css";
import { useState } from "react";
import { HEATMAP } from "../config.js";
import ConnectionBar from "../components/ConnectionBar.js";
import Heatmap from "../components/Heatmap.js";
import Legend from "../components/Legend.js";
import IntensityGraph from "../components/IntensityGraph.js";
import Toggle from "../components/Toggle.js";

export default function ClientScreen({ serial, intensity }) {
  const { values, status, error, connect } = serial;
  const { history, trend, stats } = intensity;

  // Staan de stroken en sensoren aan of uit? Begint zoals in config.js.
  const [showLayout, setShowLayout] = useState(HEATMAP.showLayoutByDefault);

  return (
    <main>
      <ConnectionBar status={status} error={error} onConnect={connect} />

      <div className="heatmap-wrapper">
        <Toggle
          label="Stroken en sensoren tonen"
          checked={showLayout}
          onChange={setShowLayout}
        />
        <Heatmap values={values} showLayout={showLayout} />
        <Legend />
        <IntensityGraph history={history} trend={trend} stats={stats} />
      </div>
    </main>
  );
}
