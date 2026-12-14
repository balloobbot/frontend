import { afterEach, describe, expect, it, vi } from "vitest";
import "../../src/components/ha-icon";
import type { CustomIconsWindow } from "../../src/data/custom_icons";
import { customIconsets } from "../../src/data/custom_iconsets";

const registry = (window as CustomIconsWindow).customIcons!;

afterEach(() => {
  document.body.replaceChildren();
  delete registry.spook;
  delete registry.hacs;
  delete customIconsets.spook;
});

describe("custom icon registration", () => {
  it.each(["customIcons", "customIconsets"])(
    "loads an existing panel icon when its set registers in %s",
    async (registryName) => {
      const icon = document.createElement("ha-icon");
      icon.icon = "spook:ghost";
      document.body.append(icon);
      await icon.updateComplete;
      expect(icon.shadowRoot!.querySelector("iron-icon")).not.toBeNull();

      const getIcon = vi.fn(async () => ({ path: "ghost-path" }));
      if (registryName === "customIcons") {
        registry.spook = { getIcon };
      } else {
        customIconsets.spook = getIcon;
      }

      await vi.waitFor(() => {
        expect(icon.shadowRoot!.querySelector("ha-svg-icon")?.path).toBe(
          "ghost-path"
        );
      });
      expect(getIcon).toHaveBeenCalledExactlyOnceWith("ghost");
    }
  );

  it("replaces the HACS fallback when the icon reconnects", async () => {
    const icon = document.createElement("ha-icon");
    icon.icon = "hacs:hacs";
    document.body.append(icon);
    await icon.updateComplete;
    icon.remove();

    const getIcon = vi.fn(async () => ({ path: "hacs-path" }));
    registry.hacs = { getIcon };
    expect(getIcon).not.toHaveBeenCalled();
    document.body.append(icon);

    await vi.waitFor(() => {
      expect(icon.shadowRoot!.querySelector("ha-svg-icon")?.path).toBe(
        "hacs-path"
      );
    });
  });
});
