export const FLAG_KEY = "textSurfOpenInBackground";
export const NOTE_KEY = "textSurfNote";

/**
 * Subscribe to a boolean flag in chrome.storage.local, invoking onChange
 * immediately with the current value and on every subsequent change.
 */
export function watchLocalFlag(key, onChange) {
  void chrome.storage.local.get(key).then((stored) => {
    onChange(Boolean(stored[key]));
  });
  const listener = (changes, area) => {
    if (area === "local" && key in changes) {
      onChange(Boolean(changes[key].newValue));
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

export function setLocalFlag(key, value) {
  return chrome.storage.local.set({ [key]: Boolean(value) });
}
