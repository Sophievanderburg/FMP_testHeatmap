// =====================================================================
//  useMediaDevices.js — WELKE CAMERA'S EN MICROFOONS ZIJN ER?
//
//  Geeft terug:
//    cameras     -> lijst met camera's   [{ deviceId, label }, ...]
//    microphones -> lijst met microfoons [{ deviceId, label }, ...]
//    refresh     -> functie om de lijst opnieuw op te halen
//
//  Let op: de browser geeft pas de NAMEN van apparaten (bijv. "FaceTime HD
//  Camera") nadat er toestemming is gegeven. Daarom roepen we refresh()
//  opnieuw aan zodra de camera of microfoon is toegestaan.
//  Wordt er een apparaat in- of uitgeplugd, dan ververst de lijst vanzelf.
// =====================================================================
import { useCallback, useEffect, useState } from "react";

export function useMediaDevices() {
  const [cameras, setCameras] = useState([]);
  const [microphones, setMicrophones] = useState([]);

  const refresh = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    const list = await navigator.mediaDevices.enumerateDevices();
    setCameras(list.filter((d) => d.kind === "videoinput"));
    setMicrophones(list.filter((d) => d.kind === "audioinput"));
  }, []);

  useEffect(() => {
    refresh();
    // Apparaat in- of uitgeplugd? Lijst opnieuw ophalen.
    navigator.mediaDevices?.addEventListener("devicechange", refresh);
    return () =>
      navigator.mediaDevices?.removeEventListener("devicechange", refresh);
  }, [refresh]);

  return { cameras, microphones, refresh };
}
