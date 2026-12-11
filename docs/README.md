# Submission evidence checklist

Add the actual generated evidence here before submission:

1. `accessibility-audit.png` or `.pdf` — axe-core/Lighthouse report. Fix critical and serious issues before claiming a clean audit.
2. `performance-trace.png` — React Profiler export or Chrome Performance trace with 520 activities.
3. `build-output.png` — terminal screenshot of `npm run build`, showing the separate lazy-loaded chunks.
4. `performance-analysis.md` — 150–250 words based on measured profiling results.

The code includes virtualization for day columns over 30 activities, memoized activity cards, and lazy-loaded dialogs. Evidence must still be captured by running the project on the submission machine.
