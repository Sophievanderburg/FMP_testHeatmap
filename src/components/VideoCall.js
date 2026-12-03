// =====================================================================
//  VideoCall.js — HET VIDEOSCHERM VAN DE THERAPEUT
//
//  Bestaat uit:
//   .video         -> het grote beeld
//   .caller        -> het kleine beeld (rechtsonder)
//   .call-controls -> knoppen rechtsboven (nu: camera aan/uit)
//   .data          -> de schaduw linksonder, met daarin de sensordata:
//                     de mat als heatmap + label + grafiek bewegingsintensiteit
//
//  Je eigen camera komt in het grote of het kleine beeld; dat kies je in
//  config.js bij CAMERA.position.
//
//  Props:
//   values    -> meetwaarden per kanaal (uit useSerialData)
//   intensity -> { history, trend, stats } (uit useMovementIntensity)
//   cameraPosition -> waar je eigen camera komt: "video" (groot) of
//                     "caller" (klein rechtsonder). Standaard: CAMERA.position
//   cameraStartsOn -> staat de camera aan bij het openen? (keuze uit de lobby)
//   cameraDeviceId -> welke camera (keuze uit de lobby; leeg = standaard)
//   show      -> wat er over het beeld getoond wordt:
//                { heatmap: true/false, label: true/false, graph: true/false }
// =====================================================================
import "./VideoCall.css";
import { useState } from "react";
import { CAMERA } from "../config.js";
import Heatmap from "./Heatmap.js";
import IntensityGraph from "./IntensityGraph.js";
import CameraFeed from "./CameraFeed.js";
import CameraButton from "./CameraButton.js";
import { IconVideoOff } from "@tabler/icons-react";

// Lege waarden voor als er (nog) geen sensordata is, bijv. op het cliëntscherm.
const NO_INTENSITY = {
  history: [],
  trend: "measuring",
  stats: { slope: 0, diff: 0, last: 0 },
};
const NO_DATA = { heatmap: false, label: false, graph: false };

// De foto van de therapeut uit public/images/.
// process.env.PUBLIC_URL = de basis van de site (lokaal meestal leeg).
function TherapistImage() {
  return (
    <img
      className="video-image"
      src={`${process.env.PUBLIC_URL}/images/therapist.jpg`}
      alt="Therapist"
    />
  );
}

export default function VideoCall({
  values = {},
  intensity = NO_INTENSITY,
  show = NO_DATA,
  cameraPosition = CAMERA.position,
  cameraStartsOn = CAMERA.startOn,
  cameraDeviceId = "",
}) {
  const { history, trend, stats } = intensity;

  // Staat de camera aan? Begint zoals gekozen in de lobby.
  const [cameraOn, setCameraOn] = useState(cameraStartsOn);

  // In welk vak komt de camera? (alleen als hij aan staat)
  // Staat hij uit, dan wordt CameraFeed niet getoond. Daardoor wordt de
  // camera echt uitgezet en gaat ook het lampje naast je webcam uit.
  const cameraInMain = cameraOn && cameraPosition === "video";
  const cameraInSmall = cameraOn && cameraPosition === "caller";

  // Het ANDERE vak (waar je eigen camera niet staat) is voor de therapeut.
  // Daar tonen we een foto, als stand-in voor het beeld van de therapeut.
  const therapistInMain = cameraPosition !== "video";
  const therapistInSmall = cameraPosition !== "caller";

  // Camera uit? Dan een icoon in het vak waar het camerabeeld normaal staat.
  const cameraOffInMain = !cameraOn && cameraPosition === "video";
  const cameraOffInSmall = !cameraOn && cameraPosition === "caller";

  // Staat er iets aan? Zo niet, dan ook geen schaduw linksonder.
  const showAnyData = show.heatmap || show.label || show.graph;

  return (
    <div className="videocall">
      <div className="video">
        {cameraInMain && (
          <CameraFeed mirror={CAMERA.mirror} deviceId={cameraDeviceId} />
        )}
        {cameraOffInMain && (
          <div className="camera-off">
            <IconVideoOff size={56} stroke={1.25} aria-label="Camera is off" />
          </div>
        )}
        {therapistInMain && <TherapistImage />}
      </div>
      <div className="caller">
        {cameraInSmall && (
          <CameraFeed mirror={CAMERA.mirror} deviceId={cameraDeviceId} />
        )}
        {cameraOffInSmall && (
          <div className="camera-off">
            <IconVideoOff size={32} stroke={1.5} aria-label="Camera is off" />
          </div>
        )}
        {therapistInSmall && <TherapistImage />}
      </div>

      <div className="call-controls">
        <CameraButton isOn={cameraOn} onToggle={() => setCameraOn(!cameraOn)} />
      </div>

      {showAnyData && (
        <div className="data">
          {/* Inhoud linksonder: mat links, label + grafiek ernaast */}
          <div className="data-content">
            {show.heatmap && <Heatmap values={values} />}
            <IntensityGraph
              history={history}
              trend={trend}
              stats={stats}
              showLabel={show.label}
              showGraph={show.graph}
            />
          </div>
        </div>
      )}
    </div>
  );
}
