// =====================================================================
//  ConfirmDialog.js — BEVESTIGINGSVENSTER MET EIGEN KNOPPEN
//
//  Waarom geen window.confirm()? Die heeft alleen de knoppen "OK" en
//  "Annuleren" en kun je niet vormgeven. Wij willen "Join without mat" en
//  "Cancel". Daarom gebruiken we het <dialog>-element van de browser:
//  dat gedraagt zich als een echte pop-up (achtergrond wordt donker,
//  Escape sluit hem, toetsenbord blijft in het venster), maar wij bepalen
//  hoe hij eruitziet.
//
//  Props:
//   open          -> true = venster tonen, false = verbergen
//   message       -> de vraag
//   confirmLabel  -> tekst van de bevestigknop
//   cancelLabel   -> tekst van de annuleerknop
//   onConfirm     -> functie bij klik op de bevestigknop
//   onCancel      -> functie bij klik op annuleren (of Escape)
// =====================================================================
import "./ConfirmDialog.css";
import { useEffect, useRef } from "react";

export default function ConfirmDialog({
  open,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  // Het <dialog>-element openen of sluiten als 'open' verandert.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal(); // als pop-up tonen
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      // Escape-toets: zelfde als Cancel
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <p className="confirm-dialog-message">{message}</p>
      <div className="confirm-dialog-actions">
        {/* Cancel krijgt de focus: de "veilige" keuze bij Enter */}
        <button
          type="button"
          className="confirm-dialog-cancel"
          onClick={onCancel}
          autoFocus
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className="confirm-dialog-confirm"
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
