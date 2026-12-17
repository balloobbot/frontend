import type { HassEntityStates } from "home-assistant-js-websocket";
import { describe, expect, it } from "vitest";
import type { Agent } from "../../src/data/conversation";
import {
  ConversationEntityFeature,
  filterAgentsThatTakeText,
} from "../../src/data/conversation";

const agent = (id: string): Agent => ({
  id,
  name: id,
  supported_languages: "*",
});

const stateObj = (entityId: string, supportedFeatures: number) => ({
  entity_id: entityId,
  state: "unknown",
  attributes: { supported_features: supportedFeatures },
  last_changed: "",
  last_updated: "",
  context: { id: "", parent_id: null, user_id: null },
});

const TEXT = "conversation.text";
const LIVE_ONLY = "conversation.live_only";
const LIVE_AND_TEXT = "conversation.live_and_text";
const LEGACY = "legacy_agent";

const agents = [TEXT, LIVE_ONLY, LIVE_AND_TEXT, LEGACY].map(agent);

const states: HassEntityStates = {
  [TEXT]: stateObj(TEXT, ConversationEntityFeature.CONTROL),
  [LIVE_ONLY]: stateObj(
    LIVE_ONLY,
    ConversationEntityFeature.LIVE + ConversationEntityFeature.NO_TEXT
  ),
  [LIVE_AND_TEXT]: stateObj(LIVE_AND_TEXT, ConversationEntityFeature.LIVE),
};

const ids = (result: Agent[]) => result.map(({ id }) => id);

describe("filterAgentsThatTakeText", () => {
  it("leaves out a conversation entity that takes no text", () => {
    expect(ids(filterAgentsThatTakeText(agents, states))).toEqual([
      TEXT,
      LIVE_AND_TEXT,
      LEGACY,
    ]);
  });

  it("keeps the selected agent when it takes no text", () => {
    expect(ids(filterAgentsThatTakeText(agents, states, LIVE_ONLY))).toEqual([
      TEXT,
      LIVE_ONLY,
      LIVE_AND_TEXT,
      LEGACY,
    ]);
  });
});
