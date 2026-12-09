// =====================================================================
//  App.js — DE BASIS VAN DE APP
//
//  Regelt drie dingen:
//   1. De data (verbinding met de ESP32 + bewegingsintensiteit).
//      Die staat HIER en niet in een scherm, zodat de verbinding en de
//      grafiekgeschiedenis blijven bestaan als je van scherm wisselt.
//   2. Welk scherm er getoond wordt:
//        lobby     -> wachtkamer, hier begint iedereen
//        client    -> scherm voor de cliënt (na "Join now")
//        therapist -> scherm voor de therapeut
//      Na de lobby kun je met de dropdown rechtsboven wisselen.
//   3. De keuzes uit de lobby (camera/microfoon), zodat het gesprek
//      daarmee begint.
//
//  Opbouw:
//    useSerialData        -> haalt data binnen                (hooks/)
//    useLowPassFilter     -> filtert ruis uit de meetwaarden  (hooks/)
//    useMovementIntensity -> berekent intensiteit + label     (hooks/)
//    ScreenSwitcher       -> dropdown rechtsboven             (components/)
//    LobbyScreen          -> wachtkamer                       (screens/)
//    TherapistScreen      -> videocall + heatmap + grafiek    (screens/)
//    ClientScreen         -> scherm voor de cliënt            (screens/)
// =====================================================================
import { useState } from "react";
import { CAMERA } from "./config.js";
import { useSerialData } from "./hooks/useSerialData.js";
import { useMovementIntensity } from "./hooks/useMovementIntensity.js";
import { useLowPassFilter } from "./hooks/useLowPassFilter.js";
import ScreenSwitcher from "./components/ScreenSwitcher.js";
import LobbyScreen from "./screens/LobbyScreen.js";
import TherapistScreen from "./screens/TherapistScreen.js";
import ClientScreen from "./screens/ClientScreen.js";

// De schermen in de dropdown (na de lobby). Een scherm erbij?
// Voeg hier een regel toe én een regel bij "Het gekozen scherm" hieronder.
const SCREENS = [
  { key: "client", label: "Client" },
  { key: "therapist", label: "Therapist" },
];

export default function App() {
  // Welk scherm staat nu open? Begint in de lobby.
  const [screen, setScreen] = useState("lobby");

  // De keuzes voor het gesprek. De lobby vult ze in bij "Join now".
  const [callSettings, setCallSettings] = useState({
    cameraOn: CAMERA.startOn,
    cameraDeviceId: "", // "" = standaardcamera
    micOn: true,
    micDeviceId: "",
  });

  // De data. Straks wissel je useSerialData() om naar useWebSocketData()
  // om via wifi te werken.
  const rawSerial = useSerialData();

  // Low-pass filter op de ruwe meetwaarden (zie FILTER in config.js).
  // 'serial' is hetzelfde als 'rawSerial', maar met gefilterde values.
  const filteredValues = useLowPassFilter(rawSerial.values);
  const serial = { ...rawSerial, values: filteredValues };
  const intensity = useMovementIntensity(serial.values);

  // "Join now" in de lobby: keuzes onthouden en naar het cliëntscherm.
  function joinCall(settings) {
    setCallSettings(settings);
    setScreen("client");
  }

  return (
    // De klasse (bijv. "app--lobby") zorgt voor de achtergrond per scherm.
    <div className={`app app--${screen}`}>
      <header>
        <h1>NOVÉ</h1>
        {/* Dropdown rechtsboven, pas zichtbaar na de lobby */}
        {screen !== "lobby" && (
          <ScreenSwitcher
            options={SCREENS}
            value={screen}
            onChange={setScreen}
          />
        )}
      </header>

      {/* Het gekozen scherm */}
      {screen === "lobby" && (
        <LobbyScreen
          serial={serial}
          initialSettings={callSettings}
          onJoin={joinCall}
        />
      )}
      {screen === "client" && (
        <ClientScreen serial={serial} callSettings={callSettings} />
      )}
      {screen === "therapist" && (
        <TherapistScreen
          serial={serial}
          intensity={intensity}
          callSettings={callSettings}
        />
      )}

      <footer></footer>
    </div>
  );
}
