# Smart Trip & Itinerary Planner

Individual assignment — SW302 User Interface Development.

## 1. Requirements
- Node.js 18 or newer
- npm
- VS Code (recommended)

## 2. Installation and run
```bash
npm install
npx msw init public/ --save
npm run dev
```
Open the local URL printed by Vite.

## 3. Scripts
- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint check
- `npm run preview` — preview the production build
- `npm run seed` — generate 520 sample activities in `public/seed-data.json`

## 4. Implemented functionality
- Vite, React, JavaScript, Tailwind CSS, ESLint, Prettier
- Required component/context/service/utils/mocks project structure
- Global Context + useReducer state management
- LocalStorage persistence and initial hydration skeleton
- Day creation, rename, archive
- Activity create, read/detail, update, delete
- Five activity fields: title, notes, duration, estimated cost, category
- Derived day duration/cost totals, trip spend and 12-hour overpacked warning
- L.E., USD and EUR display
- Search and category filters synchronized with URLSearchParams
- Native HTML drag and drop to reorder cards within a day and move cards between day columns
- Keyboard-accessible activity move button
- Ctrl/Cmd + Z, Ctrl/Cmd + Y and Ctrl/Cmd + N
- Multi-step undo/redo
- Optimistic mutation dispatch, simulated MSW latency, HTTP 500 rollback
- HTTP 409 conflict dialog with local/server field comparison
- Online reconnect listener and 45-second background sync
- React.memo, useMemo and virtualized lists when a day has over 30 cards
- Lazy-loaded activity and conflict dialogs
- Error boundary, confirmation dialog, toast, dialog focus trapping and ARIA live messages
- A UI action to load the generated 520-activity test dataset

## 5. Testing
1. Run `npm run seed`.
2. Start the app and click **Load 520 test activities**.
3. Put 31 or more activities into one day to trigger virtualization.
4. Use **Test server response** to select HTTP 500 or HTTP 409, then make an edit or press Sync now.
5. Turn off the device network to test local changes being queued, then reconnect to trigger background sync.
6. Run `npm run lint` and `npm run build`.

## 6. Architecture and engineering trade-offs
The application is separated into components, context, services, utilities, and mock network handlers. The component hierarchy places the itinerary board above day columns and activity cards. Activity editing and conflict resolution are separate lazy-loaded dialogs. This structure keeps each UI responsibility isolated and reduces the amount of code loaded on the initial screen.

Global trip metadata, day columns, and activity cards are managed by Context and useReducer. Reducer actions are the single state transition mechanism. Temporary UI state such as modal visibility, search text, selected category, and theme stays local to the relevant component. Search and category filters are synchronized with URLSearchParams so a refreshed or shared URL preserves the filtered view without changing stored trip data.

LocalStorage provides a simple offline persistence layer. It was selected for straightforward key-value storage and easy setup. The app hydrates from storage before rendering the workspace. Mutations update the UI immediately and are sent through an API wrapper intercepted by MSW. HTTP 500 responses restore the previous snapshot and show a toast. HTTP 409 responses open a conflict dialog that compares differing activity fields and allows the user to keep the local draft or load the server snapshot supplied by the mock.

Performance work uses React.memo for activity cards, useMemo for derived totals and filtered lists, and React Window for day columns containing more than 30 cards. The activity and conflict dialogs are loaded with React.lazy and Suspense. The seed script creates 520 activities for testing. A practical trade-off is that LocalStorage is suitable for this assignment-sized dataset, while IndexedDB would be more appropriate for larger records or more complex offline queues.

Before submission, run the accessibility and performance tests on the actual target browser. Add the real audit report, profiler trace, build screenshot, and measured analysis to docs. Do not submit invented test results.
