// =====================================================================
//  LobbyScreen.js — DE WACHTKAMER VOOR HET GESPREK
//
//  Hier komt de cliënt als eerste binnen. Ze kan:
//   - haar camera en microfoon aan/uit zetten en kiezen welke ze gebruikt
//   - de mat verbinden (zelfde functie als de knop op het cliëntscherm)
//   - zien of de mat werkt (preview van de heatmap)
//   - het gesprek ingaan met "Join now"
//
//  Is de mat nog niet verbonden bij "Join now"? Dan eerst een vraag of ze
//  zeker weet dat ze zonder mat wil beginnen.
//
//  Props:
//   serial          -> { values, status, error, connect } uit useSerialData
//   initialSettings -> begin-instellingen { cameraOn, cameraDeviceId, micOn, micDeviceId }
//   onJoin          -> functie die de gekozen instellingen krijgt bij het
//                      ingaan van het gesprek
// =====================================================================
import "./LobbyScreen.css";
import { useEffect, useState } from "react";
import { IconVideo, IconVideoOff, IconMicrophone } from "@tabler/icons-react";
import { LOBBY, CAMERA } from "../config.js";
import { getMeetingSlot } from "../utils/meetingTime.js";
import { useMediaDevices } from "../hooks/useMediaDevices.js";
import CameraFeed from "../components/CameraFeed.js";
import Heatmap from "../components/Heatmap.js";
import Toggle from "../components/Toggle.js";
import DeviceSelect from "../components/DeviceSelect.js";
import ConfirmDialog from "../components/ConfirmDialog.js";

// Tekst onder de mat, per verbindingsstatus.
const MAT_STATUS_TEXT = {
  disconnected: "Not connected",
  connecting: "Connecting…",
  connected: "Connected",
  error: "Connection failed",
};

export default function LobbyScreen({ serial, initialSettings, onJoin }) {
  const { values, status, connect } = serial;
  const isConnected = status === "connected";

  // --- Afspraak: één keer berekenen bij het openen van de lobby ---
  // (useState met een functie = alleen de eerste keer uitrekenen)
  const [slot] = useState(() =>
    getMeetingSlot(new Date(), LOBBY.roundToMinutes, LOBBY.durationMinutes),
  );

  // --- Keuzes van de cliënt ---
  const [cameraOn, setCameraOn] = useState(initialSettings.cameraOn);
  const [cameraDeviceId, setCameraDeviceId] = useState(
    initialSettings.cameraDeviceId,
  );
  const [micOn, setMicOn] = useState(initialSettings.micOn);
  const [micDeviceId, setMicDeviceId] = useState(initialSettings.micDeviceId);

  // --- Beschikbare camera's en microfoons ---
  const { cameras, microphones, refresh } = useMediaDevices();

  // Nog geen camera gekozen? Neem de eerste uit de lijst.
  useEffect(() => {
    if (!cameraDeviceId && cameras[0]?.deviceId)
      setCameraDeviceId(cameras[0].deviceId);
  }, [cameras, cameraDeviceId]);
  useEffect(() => {
    if (!micDeviceId && microphones[0]?.deviceId)
      setMicDeviceId(microphones[0].deviceId);
  }, [microphones, micDeviceId]);

  // Microfoon aan? Vraag één keer toestemming, alleen om de NAMEN van de
  // microfoons te kunnen tonen. Het geluid zelf gebruiken we (nog) niet,
  // dus de microfoon gaat meteen weer uit.
  useEffect(() => {
    if (!micOn || !navigator.mediaDevices?.getUserMedia) return;
    const hasNames = microphones.some((m) => m.label);
    if (hasNames) return;
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        stream.getTracks().forEach((track) => track.stop());
        refresh();
      })
      .catch(() => {}); // geen toestemming: dan tonen we "Microphone 1" enz.
  }, [micOn, microphones, refresh]);

  // --- Gesprek ingaan ---
  const [askNoMat, setAskNoMat] = useState(false); // bevestigingsvenster open?

  function join() {
    onJoin({ cameraOn, cameraDeviceId, micOn, micDeviceId });
  }

  function handleJoinClick() {
    if (isConnected) {
      join();
    } else {
      setAskNoMat(true); // eerst vragen of het zeker is
    }
  }

  return (
    <main className="lobby">
      {/* Titel en tijd van de afspraak */}
      <div className="lobby-meeting">
        <h2 className="lobby-meeting-title">{LOBBY.meetingTitle}</h2>
        <p className="lobby-meeting-time">{slot.text}</p>
      </div>

      <section className="lobby-card">
        {/* Linksboven: camerapreview */}
        <div className="lobby-preview">
          {cameraOn ? (
            <CameraFeed
              mirror={CAMERA.mirror}
              deviceId={cameraDeviceId}
              onReady={refresh}
            />
          ) : (
            <IconVideoOff
              className="lobby-preview-off"
              size={64} // grootte in pixels
              stroke={1.5} // dikte van de lijnen
              color="#276f7a" // petrol
              aria-label="Camera is off"
            />
          )}
        </div>

        {/* Rechtsboven: de mat (stroken als hij niet verbonden is, heatmap als hij wel verbonden is) */}
        <div className="lobby-mat">
          <Heatmap
            values={values}
            showLayout={!isConnected}
            showSensors={false}
            className="heatmap--lobby"
          />
        </div>

        {/* Linksonder: camera en microfoon */}
        <div className="lobby-devices">
          <div className="lobby-device-row">
            <IconVideo
              className="lobby-device-icon"
              size={30}
              stroke={1.5}
              aria-hidden="true"
            />
            <Toggle
              label={cameraOn ? "On" : "Off"}
              checked={cameraOn}
              onChange={setCameraOn}
              labelFirst
              className="toggle--soft"
            />
            <DeviceSelect
              devices={cameras}
              value={cameraDeviceId}
              onChange={setCameraDeviceId}
              fallbackLabel="Camera"
              disabled={!cameraOn}
              ariaLabel="Choose camera"
            />
          </div>

          <div className="lobby-device-row">
            <IconMicrophone
              className="lobby-device-icon"
              size={30}
              stroke={1.5}
              aria-hidden="true"
            />
            <Toggle
              label={micOn ? "On" : "Off"}
              checked={micOn}
              onChange={setMicOn}
              labelFirst
              className="toggle--soft"
            />
            <DeviceSelect
              devices={microphones}
              value={micDeviceId}
              onChange={setMicDeviceId}
              fallbackLabel="Microphone"
              disabled={!micOn}
              ariaLabel="Choose microphone"
            />
          </div>
        </div>

        {/* Rechtsonder: status van de mat + verbindknop */}
        <div className="lobby-connection">
          <p className="lobby-connection-status" aria-live="polite">
            {MAT_STATUS_TEXT[status]}
          </p>
          <button
            type="button"
            className="lobby-button"
            onClick={connect}
            disabled={status === "connected" || status === "connecting"}
          >
            Connect the mat
          </button>
        </div>

        {/* Onderaan in het midden: het gesprek in */}
        <button
          type="button"
          className="lobby-button lobby-join"
          onClick={handleJoinClick}
        >
          Join now
        </button>
      </section>

      {/* Vraag als de mat nog niet verbonden is */}
      <ConfirmDialog
        open={askNoMat}
        message="The mat is not connected yet. Are you sure you want to join the session?"
        confirmLabel="Join without connection"
        cancelLabel="Cancel"
        onConfirm={() => {
          setAskNoMat(false);
          join();
        }}
        onCancel={() => setAskNoMat(false)}
      />
    </main>
  );
}
