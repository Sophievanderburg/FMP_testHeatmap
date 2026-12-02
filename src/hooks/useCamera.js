// =====================================================================
//  useCamera.js — DE WEBCAM AANZETTEN
//
//  Vraagt de browser om de camera te gebruiken en geeft terug:
//    stream -> het camerabeeld (of null zolang het nog niet klaar is)
//    error  -> foutmelding (tekst) of null
//
//  De eerste keer vraagt Chrome om toestemming ("localhost wil je camera
//  gebruiken"). Klik op "Toestaan". Chrome onthoudt die keuze.
//
//  Gaat het scherm met de camera weg (bijv. je wisselt naar "Client"),
//  dan wordt de camera netjes uitgezet. Het lampje naast je webcam gaat
//  dan ook uit.
// =====================================================================
import { useEffect, useState } from "react";

// deviceId -> welke camera (uit useMediaDevices). Leeg = standaardcamera.
export function useCamera(deviceId = "") {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null); // vorige foutmelding wissen bij een nieuwe poging
    let activeStream = null; // onthouden, zodat we hem later kunnen stoppen
    let cancelled = false; // wordt true als het component al weg is

    async function start() {
      // Bestaat de camerafunctie in deze browser?
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("This browser does not support camera access");
        return;
      }
      try {
        // Alleen beeld, geen geluid.
        const media = await navigator.mediaDevices.getUserMedia({
          // Een gekozen camera? Dan precies die. Anders de standaardcamera.
          video: deviceId ? { deviceId: { exact: deviceId } } : true,
          audio: false,
        });

        // Is het component inmiddels al weg? Dan meteen weer uitzetten.
        if (cancelled) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        activeStream = media;
        setStream(media);
      } catch (err) {
        // Meest voorkomend: geen toestemming gegeven, of de camera wordt
        // al door een ander programma gebruikt (bijv. Teams of Zoom).
        setError("Camera not available: " + err.message);
      }
    }

    start();

    // Opruimen: camera uitzetten als het component verdwijnt.
    return () => {
      cancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [deviceId]); // opnieuw starten als je een andere camera kiest

  return { stream, error };
}
