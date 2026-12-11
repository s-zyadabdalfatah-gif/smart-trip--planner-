# Performance analysis

Dataset: 520 generated activities.

Complete this report after running the app and recording actual measurements:

- Browser and device:
- Test date:
- Interaction tested:
- Before optimization (if measured):
- After optimization (if measured):

The main rendering cost in a large itinerary is the number of activity-card DOM elements mounted at once. Day columns containing more than 30 cards use `react-window` to render only the visible window. This reduces the number of mounted rows and limits layout and paint work while scrolling. `React.memo` prevents unchanged activity cards from rerendering when their props remain stable. `useMemo` avoids repeating filtered-list and daily-rollup calculations unless their inputs change. The activity editor and conflict dialog are loaded with `React.lazy` and `Suspense`, reducing the initial JavaScript work for users who do not open those dialogs.

Use React Profiler or Chrome Performance to record the actual commit/render duration for opening the itinerary, typing in search, and scrolling a long day. Compare the same interactions before and after virtualization where possible. Include the measured values and identify the slowest component. These measurements must come from the actual test device; do not invent timing results.
