import type { Connection, UnsubscribeFunc } from "home-assistant-js-websocket";
import { getCollection } from "home-assistant-js-websocket";
import type { Store } from "home-assistant-js-websocket/dist/store";

export interface SystemState {
  home_assistant_restart_dismissed: boolean;
  home_assistant_restart_required: boolean;
  home_assistant_restart_sources: string[];
  host_reboot_dismissed: boolean;
  host_reboot_required: boolean;
}

const subscribeSystemStateUpdates = async (
  conn: Connection,
  store: Store<SystemState | undefined>
) => {
  const unsubscribe = await conn.subscribeMessage<SystemState>(
    (systemState) => store.setState(systemState, true),
    { type: "subscribe_system_state" }
  );

  // A reboot can clear the flag while the app is in the background.
  const invalidate = () => store.setState(undefined, true);
  conn.addEventListener("disconnected", invalidate);
  return () => {
    conn.removeEventListener("disconnected", invalidate);
    unsubscribe();
  };
};

export const subscribeSystemState = (
  conn: Connection,
  onChange: (systemState: SystemState | undefined) => void
): UnsubscribeFunc => {
  const collection = getCollection<SystemState | undefined>(
    conn,
    "_systemState",
    undefined,
    subscribeSystemStateUpdates
  );
  // A cached panel may have been detached when the connection dropped.
  if (collection.state === undefined) {
    onChange(undefined);
  }
  return collection.subscribe(onChange);
};
