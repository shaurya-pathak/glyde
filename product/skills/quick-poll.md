# Quick Poll Skill

Use the existing `QuickPoll` component for one live audience interaction.

Required MVP shape:

```md
<QuickPoll
  poll-id="mvp-signal"
  question="What should the team prove first?"
  :options="['Generation quality', 'Live audience state', 'Publishing workflow']"
  live
/>
```

When a session is active, the component reads `sessionId` and `serverUrl` from the deck URL. Without a session, it falls back to local behavior.
