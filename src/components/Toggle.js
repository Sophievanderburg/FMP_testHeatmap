// =====================================================================
//  Toggle.js — EEN AAN/UIT-SCHAKELAAR MET TEKST
//  Herbruikbaar: je kunt hem overal gebruiken waar iets aan/uit moet.
//
//  Props:
//   label    -> tekst naast de schakelaar
//   checked  -> true = aan, false = uit
//   onChange -> functie die de nieuwe stand krijgt (true/false)
//   labelFirst -> true = tekst VOOR de schakelaar (optioneel)
//   className  -> extra CSS-klasse voor een andere stijl, bijv.
//                 "toggle--soft" (optioneel)
// =====================================================================
import "./Toggle.css";

export default function Toggle({
  label,
  checked,
  onChange,
  labelFirst = false,
  className = "",
}) {
  return (
    <label
      className={`toggle ${labelFirst ? "toggle--label-first" : ""} ${className}`}
    >
      {/* Een echte checkbox (onzichtbaar), zodat het ook met het toetsenbord werkt */}
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {/* De zichtbare schakelaar: een "baan" met een bolletje erin */}
      <span className="toggle-track" aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
      <span className="toggle-label">{label}</span>
    </label>
  );
}
