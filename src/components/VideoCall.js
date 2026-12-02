// =====================================================================
//  VideoCall.js — HET VIDEOSCHERM VAN DE THERAPEUT
//
//  Bestaat uit:
//   .video   -> het grote beeld
//   .caller  -> het kleine beeld (rechtsonder)
//   .data    -> de schaduw linksonder, met daarin de sensordata:
//               de mat als heatmap + label + grafiek bewegingsintensiteit
//
//  Je eigen camera komt in het grote of het kleine beeld; dat kies je in
//  config.js bij CAMERA.position.
//
//  Props:
//   values    -> meetwaarden per kanaal (uit useSerialData)
//   intensity -> { history, trend, stats } (uit useMovementIntensity)
// =====================================================================
import "./VideoCall.css";
import { CAMERA } from "../config.js";
import Heatmap from "./Heatmap.js";
import IntensityGraph from "./IntensityGraph.js";
import CameraFeed from "./CameraFeed.js";

export default function VideoCall({ values, intensity }) {
  const { history, trend, stats } = intensity;

  // In welk vak komt de camera?
  const cameraInMain = CAMERA.position === "video";
  const cameraInSmall = CAMERA.position === "caller";

  return (
    <div className="videocall">
      <div className="video">
        {cameraInMain && <CameraFeed mirror={CAMERA.mirror} />}
      </div>
      <div className="caller">
        {cameraInSmall && <CameraFeed mirror={CAMERA.mirror} />}
      </div>

      <div className="data">
        {/* Inhoud linksonder: mat links, label + grafiek ernaast */}
        <div className="data-content">
          <Heatmap values={values} className="heatmap--overlay" />
          <IntensityGraph
            history={history}
            trend={trend}
            stats={stats}
            variant="overlay"
          />
        </div>
      </div>
    </div>
  );
}
