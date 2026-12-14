import type { CustomIcon } from "./custom_icons";

interface CustomIconsetsWindow {
  customIconsets?: Record<string, (name: string) => Promise<CustomIcon>>;
}

const customIconsetsWindow = window as CustomIconsetsWindow;

const customIconsetChanges = new EventTarget();

export const observeCustomIconsets = <T>(sets: Record<string, T>) =>
  new Proxy(sets, {
    set(target, prefix, value) {
      const updated = Reflect.set(target, prefix, value);
      if (updated && typeof prefix === "string") {
        customIconsetChanges.dispatchEvent(new Event(prefix));
      }
      return updated;
    },
  });

export const subscribeCustomIconset = (
  prefix: string,
  onChange: () => void
) => {
  customIconsetChanges.addEventListener(prefix, onChange);
  return () => customIconsetChanges.removeEventListener(prefix, onChange);
};

export const customIconsets = (customIconsetsWindow.customIconsets =
  observeCustomIconsets(customIconsetsWindow.customIconsets ?? {}));
