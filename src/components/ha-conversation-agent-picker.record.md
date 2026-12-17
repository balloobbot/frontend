---
component: Conversation agent picker
element: ha-conversation-agent-picker
code:
  - src/components/ha-conversation-agent-picker.ts
figma: "[open]"
related:
  - src/components/ha-select.record.md
lifecycle: built
status:
  requirements: stub
  design: stub
  implementation: stub
  usage: stub
editors: []
---

# Conversation agent picker

## 1. Requirements

### Purpose

`[open]`

### Scope

`[review]`

Built on `ha-select`.

### Out of scope

`[open]`

### Anatomy

`[review]`

1. **select**: the list of agents.
2. **settings button**: optional cog button after the select.

### Statements

**Function** `[review]`

- `function.1` Picks a conversation agent, optionally for a language.

**Variants**

`[open]`

**States** `[review]`

- `state.1` Renders nothing until the agents have loaded.
- `state.2` Agents that support no languages are disabled in the list.
- `state.3` When not required, a localised "none" option is first.
- `state.4` `[open]` A conversation entity that takes no text is left out of the list, because Home Assistant refuses text for it. It stays in the list while it is the selected agent, so the stored value shows.

**Behaviour** `[review]`

- `behaviour.1` When required and empty, it picks the Home Assistant agent if it supports the language, otherwise the first agent that does.
- `behaviour.2` If the selected agent is gone or supports no languages, the value is cleared.
- `behaviour.3` A change of language reloads the agents after a short delay.
- `behaviour.4` Fires the supported languages of the selected agent when it changes.
- `behaviour.5` The settings button only shows when the selected agent has an options flow, and opens it.
- `behaviour.6` `[open]` When required and empty, it never picks a conversation entity that takes no text.

**Content** `[review]`

- `content.1` Labels are localised.

**Accessibility**

`[open]`

**Integration**

`[open]`

### Ruled out

`[open]`

## 2. Design

`[open]`

## 3. Implementation

`[review]`

A `LitElement` that renders `ha-select` and an optional `ha-icon-button`. No custom properties of its own.

The list of agents does not say which agents take text. The picker reads the supported features from the states of the conversation entities.

## 4. Usage

`[open]`

## 5. Decision log

| Date | Decision | Reason | By  |
| ---- | -------- | ------ | --- |
