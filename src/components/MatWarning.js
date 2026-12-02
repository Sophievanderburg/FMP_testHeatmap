// =====================================================================
//  MatWarning.js — WAARSCHUWING ALS DE MAT NIET VERBONDEN IS
//  Icoontje uit Tabler Icons (pakket: @tabler/icons-react).
//
//  Props:
//   text -> de tekst van de waarschuwing (optioneel)
// =====================================================================
import "./MatWarning.css";
import { IconAlertCircle } from "@tabler/icons-react";

export default function MatWarning({ text = "Mat is not connected!" }) {
  return (
    // role="alert": schermlezers lezen de melding meteen voor
    <div className="mat-warning" role="alert">
      <IconAlertCircle size={24} stroke={1.75} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
