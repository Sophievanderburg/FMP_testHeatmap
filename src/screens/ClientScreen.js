// =====================================================================
//  ClientScreen.js — HET SCHERM VOOR DE CLIËNT (tijdens het gesprek)
//
//  Links:  de videocall. Het grote beeld is de therapeut; de cliënt ziet
//          zichzelf klein rechtsonder. Geen sensordata in beeld: die is
//          alleen voor de therapeut. Eronder: of de mat verbonden is.
//  Rechts: werkbladen/documenten en een notitievak voor de cliënt.
//
//  Props:
//   serial       -> { values, status, error, connect } uit useSerialData
//   callSettings -> keuzes uit de lobby { cameraOn, cameraDeviceId, ... }
// =====================================================================
import "./ClientScreen.css";
import VideoCall from "../components/VideoCall.js";
import Documents from "../components/Documents.js";
import ClientNotes from "../components/ClientNotes.js";
import MatStatus from "../components/MatStatus.js";

// Geen heatmap, label of grafiek op het cliëntscherm.
const HIDE_DATA = { heatmap: false, label: false, graph: false };

export default function ClientScreen({ serial, callSettings }) {
  return (
    <main className="client-screen">
      <div className="client-video-area">
        <VideoCall
          values={serial.values}
          show={HIDE_DATA}
          cameraPosition="caller" // eigen camera klein rechtsonder
          cameraStartsOn={callSettings.cameraOn}
          cameraDeviceId={callSettings.cameraDeviceId}
        />

        {/* Onder de videocall: is de mat verbonden? */}
        <div className="client-mat-status">
          <MatStatus status={serial.status} onConnect={serial.connect} />
        </div>
      </div>

      <Documents />
      <ClientNotes />
    </main>
  );
}
