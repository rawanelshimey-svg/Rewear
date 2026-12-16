// One automatic passport opening per completed exchange and account.
const handledInMemory = new Set();
export function passportId(value) {
  return String(value?._id || value?.id || value || "");
}
export function passportUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return String(user?._id || user?.id || user?.userId || "");
  } catch { return ""; }
}
export function claimPassportCelebration(exchangeId) {
  const user = passportUserId();
  if (!user || !exchangeId) return false;
  const key = `rewear:passport-celebrated:${user}:${exchangeId}`;
  if (handledInMemory.has(key)) return false;
  try {
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, "1");
  } catch { /* in-memory fallback for restricted browser storage */ }
  handledInMemory.add(key);
  return true;
}
export function passportCelebrationState(destination, exchangeId) {
  return { highlightDestination: destination, stampAnimation: true,
    exchangeId: passportId(exchangeId) };
}

// A single application-level queue. No route changes and no lost events before mount.
let celebrations = [];
const listeners = new Set();
export const subscribePassportCelebrations = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getPassportCelebrations = () => celebrations;
function publishCelebrations(next) {
  celebrations = next;
  for (const listener of listeners) listener();
}
export function openPassportCelebration(destination, exchangeId) {
  const user = passportUserId();
  if (!destination || !user || !claimPassportCelebration(exchangeId)) return false;
  publishCelebrations([...celebrations, { ...passportCelebrationState(destination, exchangeId), user }]);
  return true;
}
export function dismissPassportCelebration(entry) {
  publishCelebrations(celebrations.filter(item => item !== entry));
}
