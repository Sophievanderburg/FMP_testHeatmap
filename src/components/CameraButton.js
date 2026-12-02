// =====================================================================
//  CameraButton.js — KNOP OM DE CAMERA AAN/UIT TE ZETTEN
//  Icoontjes uit Tabler Icons (pakket: @tabler/icons-react).
//
//  Props:
//   isOn     -> true = camera staat aan, false = uit
//   onToggle -> functie die wordt aangeroepen als je op de knop klikt
// =====================================================================
import "./CameraButton.css";
import { IconVideo, IconVideoOff } from "@tabler/icons-react";

export default function CameraButton({ isOn, onToggle }) {
  return (
    <button
      type="button"
      className={`call-button ${isOn ? "" : "is-off"}`}
      onClick={onToggle}
      // Voor schermlezers: zeg wat de knop DOET als je erop klikt
      aria-label={isOn ? "Camera uitzetten" : "Camera aanzetten"}
      aria-pressed={!isOn}
      title={isOn ? "Camera uitzetten" : "Camera aanzetten"}
    >
      {/* Aan: gewone camera. Uit: camera met streep erdoor. */}
      {isOn ? (
        <IconVideo size={28} stroke={1.75} />
      ) : (
        <IconVideoOff size={28} stroke={1.75} />
      )}
    </button>
  );
}
