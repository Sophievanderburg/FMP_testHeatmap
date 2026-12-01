// =====================================================================
//  VideoCall.js — HET VIDEOSCHERM VAN DE THERAPEUT
//
//  Bestaat uit:
//   .video   -> het grote beeld van de cliënt
//   .caller  -> het kleine beeld van de therapeut (rechtsonder)
//   .data    -> de schaduw linksonder, met daarin de sensordata:
//               de mat als heatmap + label + grafiek bewegingsintensiteit
//
//  Props:
//   values    -> meetwaarden per kanaal (uit useSerialData)
//   intensity -> { history, trend, stats } (uit useMovementIntensity)
// =====================================================================
import "./VideoCall.css";
import Heatmap from "./Heatmap.js";
import IntensityGraph from "./IntensityGraph.js";

export default function VideoCall({ values, intensity }) {
  const { history, trend, stats } = intensity;

  return (
    <div className="videocall">
      <div className="video"></div>
      <div className="caller"></div>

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
