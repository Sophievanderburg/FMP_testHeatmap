// =====================================================================
//  EprList.js — TOONT ALLE GEGEVENS UIT HET EPR
//  Voor elk onderdeel: de naam als <h2>, de waarde(n) als <p>.
// =====================================================================
import "./Epr.css";
import eprData from "../assets/epr.json";

// Maakt de eerste letter een hoofdletter: "diagnose" -> "Diagnose"
function formatLabel(key) {
  return key.charAt(0).toUpperCase() + key.slice(1);
}

export default function EprList() {
  // Object.entries maakt van het object een lijst met [naam, waarde]-paren:
  // [["name", "Kira..."], ["klachten", { 0: "Somberheid", ... }], ...]
  const items = Object.entries(eprData.eprItems);

  return (
    <div className="epr">
      <h1>EPR</h1>
      {items.map(([key, value]) => (
        // 'key' is nodig voor React bij lijsten; we gebruiken de naam
        <div key={key} className="epr-item">
          <h2>{formatLabel(key)}</h2>

          {/* Is de waarde tekst? Eén <p>. Is het een groepje? Eén <p> per waarde. */}
          {typeof value === "object" ? (
            Object.values(value).map((item) => <p key={item}>{item}</p>)
          ) : (
            <p>{value}</p>
          )}
        </div>
      ))}
    </div>
  );
}
