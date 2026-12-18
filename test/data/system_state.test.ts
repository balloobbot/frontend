import type { Connection } from "home-assistant-js-websocket";
import { expect, it, vi } from "vitest";
import type { SystemState } from "../../src/data/system_state";
import { subscribeSystemState } from "../../src/data/system_state";

it("drops stale reboot flags for active and returning subscribers", async () => {
  let publish!: (state: SystemState) => void;
  const socket = Object.assign(new EventTarget(), {
    subscribeMessage: vi.fn(async (callback: typeof publish) => {
      publish = callback;
      return vi.fn();
    }),
  });
  const connection = socket as unknown as Connection;
  const sidebar = vi.fn();
  const settings = vi.fn();
  const unsubscribeSidebar = subscribeSystemState(connection, sidebar);
  const unsubscribeSettings = subscribeSystemState(connection, settings);
  const pending: SystemState = {
    home_assistant_restart_dismissed: false,
    home_assistant_restart_required: false,
    home_assistant_restart_sources: [],
    host_reboot_dismissed: false,
    host_reboot_required: true,
  };
  await Promise.resolve();
  publish(pending);
  expect(settings).toHaveBeenLastCalledWith(pending);
  expect(sidebar).toHaveBeenLastCalledWith(pending);

  // The app can detach the panel while the sidebar stays subscribed.
  unsubscribeSettings();
  socket.dispatchEvent(new Event("disconnected"));
  socket.dispatchEvent(new Event("ready"));
  const unsubscribeRestored = subscribeSystemState(connection, settings);
  expect(sidebar).toHaveBeenLastCalledWith(undefined);
  expect(settings).toHaveBeenLastCalledWith(undefined);

  const current = { ...pending, host_reboot_required: false };
  publish(current);
  expect(settings).toHaveBeenLastCalledWith(current);
  expect(socket.subscribeMessage).toHaveBeenCalledTimes(1);
  unsubscribeRestored();
  unsubscribeSidebar();
});
