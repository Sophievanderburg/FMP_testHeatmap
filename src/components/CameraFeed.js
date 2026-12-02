// =====================================================================
//  CameraFeed.js — LAAT HET LIVE CAMERABEELD ZIEN
//
//  Zet de camera aan (via useCamera) en toont het beeld in een <video>.
//  Het beeld vult zijn vak helemaal; wat niet past wordt afgesneden,
//  zodat er geen zwarte randen komen.
//
//  Props:
//   deviceId -> welke camera (optioneel; leeg = standaardcamera)
//   onReady  -> functie die wordt aangeroepen zodra het beeld er is (optioneel)
//   mirror -> true = gespiegeld, zoals in een spiegel of bij Zoom/Teams
//             (optioneel, standaard true)
// =====================================================================
import "./CameraFeed.css";
import { useEffect, useRef } from "react";
import { useCamera } from "../hooks/useCamera.js";

export default function CameraFeed({ mirror = true, deviceId = "", onReady }) {
  const { stream, error } = useCamera(deviceId);
  const videoRef = useRef(null);

  // Zodra het camerabeeld klaar is: koppel het aan het <video>-element.
  // (Dit kan niet via een gewone prop, daarom via een ref.)
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      // Laat weten dat de camera werkt (bijv. om daarna de cameranamen op te halen)
      if (onReady) onReady();
    }
  }, [stream, onReady]);

  // Lukt het niet? Laat dan een korte melding zien in het vak.
  if (error) {
    return <div className="camera-feed camera-feed--error">{error}</div>;
  }

  return (
    <video
      ref={videoRef}
      className={`camera-feed ${mirror ? "camera-feed--mirror" : ""}`}
      autoPlay // meteen afspelen
      playsInline // niet automatisch schermvullend (o.a. op iPhone)
      muted // geen geluid (nodig om automatisch te mogen afspelen)
    />
  );
}
