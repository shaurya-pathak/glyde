# Evidence Chart Skill

Use `EvidenceChart` when the argument depends on comparing quantities.

Required shape:

```md
<EvidenceChart
  title="Activation by onboarding path"
  takeaway="Guided setup produced the strongest activation."
  unit="%"
  source="Product analytics, May 2026"
  :data='[
    { "label": "Guided", "value": 68 },
    { "label": "Self-serve", "value": 47 },
    { "label": "Imported", "value": 39 }
  ]'
/>
```

- State the takeaway in the title or subtitle.
- Use one unit and a truthful zero baseline for bars.
- Label every value and include the source and time period.
- Keep the series small enough to read from the back of a room.
- Never invent numbers or add a chart as decoration.
