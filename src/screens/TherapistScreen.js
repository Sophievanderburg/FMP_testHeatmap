// =====================================================================
//  TherapistScreen.js — HET SCHERM VOOR DE THERAPEUT
//  Videogesprek (met sensordata erover), EPD en notities.
//
//  Dit scherm haalt zelf GEEN data op; die krijgt het binnen via props
//  vanuit App.js, net als het cliëntscherm.
//
//  Props:
//   serial    -> { values, status, error, connect } uit useSerialData
//   intensity -> { history, trend, stats } uit useMovementIntensity
// =====================================================================
import "./TherapistScreen.css";
import EprList from "../components/Epr.js";
import Notes from "../components/Notes.js";
import VideoCall from "../components/VideoCall.js";

export default function TherapistScreen({ serial, intensity }) {
  return (
    <main className="therapist-screen">
      <VideoCall values={serial.values} intensity={intensity} />
      <EprList />
      <Notes />
    </main>
  );
}
