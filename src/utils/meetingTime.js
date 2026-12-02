// =====================================================================
//  meetingTime.js — DATUM EN TIJD VAN DE AFSPRAAK
//
//  Voor het prototype is de afspraak altijd "nu":
//   - datum   = vandaag
//   - begin   = de huidige tijd, naar BOVEN afgerond op hele 5 minuten
//               (9:41 -> 9:45, 9:43 -> 9:45, 9:45 -> 9:45)
//   - einde   = begin + 1 uur
//
//  Voorbeeld:  getMeetingSlot()  ->
//    { date: "Friday, December 11", start: "09:45", end: "10:45",
//      text: "Friday, December 11 ~ 09:45-10:45" }
// =====================================================================

// now             -> het moment om vanaf te rekenen (standaard: nu)
// stepMinutes     -> afronden op dit aantal minuten (LOBBY.roundToMinutes)
// durationMinutes -> lengte van de afspraak (LOBBY.durationMinutes)
export function getMeetingSlot(
  now = new Date(),
  stepMinutes = 5,
  durationMinutes = 60,
) {
  // Begintijd: seconden weg, minuten naar boven afronden.
  const start = new Date(now);
  start.setSeconds(0, 0);
  const rounded = Math.ceil(start.getMinutes() / stepMinutes) * stepMinutes;
  start.setMinutes(rounded); // 60 minuten? Dan springt hij vanzelf naar het volgende uur.

  // Eindtijd: begin + de duur (in milliseconden).
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  // Tekst maken. "en-US" voor "Friday, December 11"; "en-GB" voor 24-uurs tijd (09:45).
  const date = start.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const time = (d) =>
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

  return {
    date,
    start: time(start),
    end: time(end),
    text: `${date} ~ ${time(start)}-${time(end)}`,
  };
}
