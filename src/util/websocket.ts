import type { Connection, MessageBase } from "home-assistant-js-websocket";
import { promiseTimeout } from "../common/util/promise-timeout";

let _debugConnection = __DEV__;

export const setDebugConnection = (debug: boolean) => {
  _debugConnection = debug;
};

export const pingBackend = (connection: Connection) => {
  if (!connection.connected) {
    return;
  }
  const socket = connection.socket;
  // A busy backend can take more than 10 seconds to respond.
  promiseTimeout(15000, connection.ping()).catch(() => {
    if (connection.connected && connection.socket === socket) {
      connection.reconnect(true);
    }
  });
};

export const callWS = <T>(
  connection: Connection,
  msg: MessageBase
): Promise<T> => {
  const response = connection.sendMessagePromise<T>(msg);

  if (_debugConnection) {
    // eslint-disable-next-line no-console
    console.log(`⬆️ Sent #${msg.id}`, msg);
  }

  if (_debugConnection) {
    response.then(
      (result) =>
        // eslint-disable-next-line no-console
        console.log(
          `⬇️ Received #${msg.id}`,
          result && typeof result === "object"
            ? JSON.parse(JSON.stringify(result))
            : result
        ),
      // eslint-disable-next-line no-console
      (err) => console.error(`❌ Error #${msg.id}`, err)
    );
  }
  return response;
};
