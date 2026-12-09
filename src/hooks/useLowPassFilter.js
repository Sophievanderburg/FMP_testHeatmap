// =====================================================================
//  useLowPassFilter.js — DE SENSORWAARDEN FILTEREN VOORDAT ZE GEBRUIKT WORDEN
//
//  Krijgt de ruwe meetwaarden van useSerialData en geeft gefilterde
//  meetwaarden terug (zelfde vorm: { 0: 123, 1: 456, ... }).
//  Daarna gebruiken de heatmap, de grafiek en het label de GEFILTERDE
//  waarden. Uitleg van het filter: utils/lowPass.js.
//  Instelling: FILTER.lowPassAlpha in config.js.
// =====================================================================
import { useRef } from "react";
import { FILTER } from "../config.js";
import { lowPassStep } from "../utils/lowPass.js";

export function useLowPassFilter(values) {
  // Onthoudt (zonder opnieuw te tekenen):
  //  lastInput -> welke meting we het laatst gefilterd hebben
  //  output    -> de gefilterde waarden van die meting
  const lastInputRef = useRef(null);
  const outputRef = useRef({});

  // Alleen filteren als er echt een NIEUWE meting is binnengekomen.
  // (React tekent soms vaker dan er metingen zijn; zonder deze check zou
  // het filter dezelfde meting twee keer meetellen.)
  if (values !== lastInputRef.current) {
    lastInputRef.current = values;
    if (Object.keys(values).length === 0) {
      outputRef.current = {}; // geen data (meer): filter opnieuw beginnen
    } else {
      outputRef.current = lowPassStep(
        values,
        outputRef.current,
        FILTER.lowPassAlpha,
      );
    }
  }

  return outputRef.current;
}
