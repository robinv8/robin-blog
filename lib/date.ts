// Keep the publication day consistent between static builds and readers abroad.
const publicationDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" });

export function formatDate(timestamp: number) {
  return publicationDay.format(timestamp);
}
