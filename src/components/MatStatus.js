// =====================================================================
//  MatStatus.js — LAAT ZIEN OF DE MAT VERBONDEN IS
//  Icoontjes uit Tabler Icons (pakket: @tabler/icons-react).
//
//  Props:
//   status    -> "disconnected" | "connecting" | "connected" | "error"
//                (uit useSerialData)
//   onConnect -> functie om (opnieuw) te verbinden. Als je deze meegeeft,
//                staat er een knop naast de status zolang de mat niet
//                verbonden is. (optioneel)
// =====================================================================
import "./MatStatus.css";
import {
  IconCircleCheck,
  IconAlertCircle,
  IconLoader2,
} from "@tabler/icons-react";

// Per status: welk icoon, welke tekst en welke kleur (CSS-klasse).
const STATUS = {
  connected: { Icon: IconCircleCheck, text: "Mat connected", tone: "ok" },
  connecting: {
    Icon: IconLoader2,
    text: "Connecting to the mat…",
    tone: "busy",
  },
  disconnected: {
    Icon: IconAlertCircle,
    text: "Mat is not connected",
    tone: "warning",
  },
  error: {
    Icon: IconAlertCircle,
    text: "Mat is not connected",
    tone: "warning",
  },
};

export default function MatStatus({ status, onConnect }) {
  const { Icon, text, tone } = STATUS[status] ?? STATUS.disconnected;

  // Knop alleen tonen als er niet verbonden is (en ook niet al wordt verbonden).
  const showButton =
    onConnect && (status === "disconnected" || status === "error");

  return (
    // aria-live: een schermlezer meldt het vanzelf als de status verandert
    <div className={`mat-status mat-status--${tone}`} aria-live="polite">
      <Icon
        className="mat-status-icon"
        size={26}
        stroke={1.75}
        aria-hidden="true"
      />
      <span>{text}</span>

      {showButton && (
        <button type="button" className="mat-status-button" onClick={onConnect}>
          Connect the mat
        </button>
      )}
    </div>
  );
}
