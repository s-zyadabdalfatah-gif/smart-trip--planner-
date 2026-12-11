export const initialState = {
  trip: { name: 'Alexandria Weekend', budget: 5000, currency: 'L.E.' },
  days: [
    { id: crypto.randomUUID(), title: 'Day 1 · Arrival', archived: false, version: 1, lastModifiedAt: new Date().toISOString() },
    { id: crypto.randomUUID(), title: 'Day 2 · Explore', archived: false, version: 1, lastModifiedAt: new Date().toISOString() },
  ],
  activities: [],
  history: [],
  future: [],
  pending: [],
  hydrated: false,
}

const snapshot = (state) => ({
  trip: state.trip,
  days: state.days,
  activities: state.activities,
})

const stamp = () => new Date().toISOString()

export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...initialState, ...action.payload, hydrated: true, history: [], future: [], pending: [] }
    case 'SET_HYDRATED':
      return { ...state, hydrated: true }
    case 'ADD_DAY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        days: [...state.days, {
          id: crypto.randomUUID(),
          title: action.title || `Day ${state.days.length + 1}`,
          archived: false,
          version: 1,
          lastModifiedAt: stamp(),
        }],
      }
    case 'RENAME_DAY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        days: state.days.map((day) => day.id === action.id
          ? { ...day, title: action.title, version: day.version + 1, lastModifiedAt: stamp() }
          : day),
      }
    case 'ARCHIVE_DAY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        days: state.days.map((day) => day.id === action.id
          ? { ...day, archived: true, version: day.version + 1, lastModifiedAt: stamp() }
          : day),
      }
    case 'ADD_ACTIVITY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        activities: [...state.activities, {
          ...action.activity,
          id: action.activity.id || crypto.randomUUID(),
          version: 1,
          lastModifiedAt: stamp(),
        }],
      }
    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        activities: state.activities.map((item) => item.id === action.id
          ? { ...item, ...action.patch, version: item.version + 1, lastModifiedAt: stamp() }
          : item),
      }
    case 'DELETE_ACTIVITY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        activities: state.activities.filter((item) => item.id !== action.id),
      }
    case 'MOVE_ACTIVITY':
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        activities: state.activities.map((item) => item.id === action.id
          ? { ...item, dayId: action.dayId, version: item.version + 1, lastModifiedAt: stamp() }
          : item),
      }
    case 'REORDER_ACTIVITY': {
      const current = state.activities.filter((item) => item.dayId === action.dayId)
      const moving = current.find((item) => item.id === action.id)
      if (!moving) return state
      const rest = current.filter((item) => item.id !== action.id)
      rest.splice(action.index, 0, moving)
      return {
        ...state,
        history: [...state.history, snapshot(state)],
        future: [],
        activities: [...state.activities.filter((item) => item.dayId !== action.dayId), ...rest],
      }
    }
    case 'SET_TRIP':
      return { ...state, trip: { ...state.trip, ...action.patch } }
    case 'UNDO': {
      if (!state.history.length) return state
      const previous = state.history[state.history.length - 1]
      return { ...state, ...previous, history: state.history.slice(0, -1), future: [...state.future, snapshot(state)] }
    }
    case 'REDO': {
      if (!state.future.length) return state
      const next = state.future[state.future.length - 1]
      return { ...state, ...next, future: state.future.slice(0, -1), history: [...state.history, snapshot(state)] }
    }
    case 'ROLLBACK':
      return { ...state, ...action.snapshot, pending: state.pending.filter((id) => id !== action.mutationId) }
    case 'SET_PENDING':
      return { ...state, pending: action.pending }
    case 'CLEAR_PENDING':
      return { ...state, pending: [] }
    default:
      return state
  }
}
