export const HOLIDAY_START = "2026-12-24T00:00:00+01:00";
// Fin du 5 janvier, heure de Porto-Novo.
export const HOLIDAY_END = "2027-01-06T00:00:00+01:00";
export const HOLIDAY_SESSION_KEY = "spc-fetes-2026";
export const HOLIDAY = {
  title: "De belles fêtes, de belles idées.",
  welcome: "Joyeux Noël et une merveilleuse année 2027 ! Merci de faire grandir vos idées avec nous. Toute l’équipe STAF PRINT CENTER vous souhaite des moments lumineux et une année pleine de créativité.",
  banner: "Joyeuses fêtes ! Créons ensemble une belle année 2027.",
  signature: "Avec toute notre créativité, l’équipe STAF PRINT CENTER · Porto-Novo",
} as const;

export const GREETING_MESSAGES = {
  noel: { label: "Joyeux Noël & bonne année", title: "Joyeux Noël", subtitle: "& une lumineuse année 2027", message: "Que ces fêtes vous apportent joie et douceur, et que 2027 donne vie à vos plus belles idées." },
  annee: { label: "Bonne année 2027", title: "Bonne année", subtitle: "2027, une année pour créer", message: "De nouvelles idées, de beaux projets et beaucoup de bonheur : que cette année vous ressemble !" },
} as const;
export type GreetingKind = keyof typeof GREETING_MESSAGES;

export function isHolidayActive(date: Date, pathname: string) {
  return pathname !== "/channel" && !pathname.startsWith("/channel/") && date.getTime() >= Date.parse(HOLIDAY_START) && date.getTime() < Date.parse(HOLIDAY_END);
}

export function getGreetingText(recipient: string, sender: string, kind: GreetingKind) {
  const greeting = GREETING_MESSAGES[kind];
  return [recipient.trim() ? `Pour ${recipient.trim().slice(0, 50)}` : "Pour vous et vos proches", `${greeting.title} ${greeting.subtitle}`, greeting.message, sender.trim() ? `De la part de ${sender.trim().slice(0, 50)}` : "Avec nos meilleurs vœux", "Une carte créée avec STAF PRINT CENTER · stafprint.com"].join("\n\n");
}