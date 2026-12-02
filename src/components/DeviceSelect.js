// =====================================================================
//  DeviceSelect.js — KEUZEMENU VOOR EEN CAMERA OF MICROFOON
//  Een gewone <select>, opgemaakt zoals in het ontwerp (tekst + pijltje).
//
//  Props:
//   devices       -> lijst uit useMediaDevices (cameras of microphones)
//   value         -> deviceId van het gekozen apparaat ("" = standaard)
//   onChange      -> functie die de nieuwe deviceId krijgt
//   fallbackLabel -> naam als de browser (nog) geen naam geeft, bijv. "Camera"
//   disabled      -> true = niet te bedienen (bijv. als de camera uit staat)
//   ariaLabel     -> beschrijving voor schermlezers
// =====================================================================
import "./DeviceSelect.css";
import { IconChevronDown } from "@tabler/icons-react";

export default function DeviceSelect({
  devices,
  value,
  onChange,
  fallbackLabel,
  disabled = false,
  ariaLabel,
}) {
  return (
    <div className={`device-select ${disabled ? "is-disabled" : ""}`}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={ariaLabel}
      >
        {/* Nog geen apparaten gevonden? Dan één neutrale optie. */}
        {devices.length === 0 && <option value="">{fallbackLabel}</option>}

        {devices.map((device, index) => (
          <option key={index} value={device.deviceId}>
            {/* Zonder toestemming is de naam leeg: dan "Camera 1", "Camera 2", ... */}
            {device.label || `${fallbackLabel} ${index + 1}`}
          </option>
        ))}
      </select>
      <IconChevronDown
        className="device-select-chevron"
        size={18}
        stroke={2}
        aria-hidden="true"
      />
    </div>
  );
}
