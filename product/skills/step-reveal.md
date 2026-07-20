# Step Reveal Skill

Use the existing `StepReveal` component when a process should unfold gradually.

Required shape:

```md
<StepReveal
  title="Process title"
  :steps="[
    { label: 'Step one', body: 'Short explanation.' },
    { label: 'Step two', body: 'Short explanation.' }
  ]"
/>
```

Keep labels short and bodies spoken-language friendly.
