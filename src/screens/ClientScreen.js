// =====================================================================
//  ClientScreen.js — HET SCHERM VOOR DE CLIËNT
//
//  De cliënt ziet alleen de verbind-knop: hij of zij verbindt de mat.
//  De sensordata (heatmap, label, grafiek) is alleen zichtbaar voor de
//  therapeut, op het therapeutscherm.
//
//  Props:
//   serial -> { values, status, error, connect } uit useSerialData
// =====================================================================
import "./ClientScreen.css";
import ConnectionBar from "../components/ConnectionBar.js";

export default function ClientScreen({ serial }) {
  const { status, error, connect } = serial;

  return (
    <main>
      <ConnectionBar status={status} error={error} onConnect={connect} />
    </main>
  );
}
