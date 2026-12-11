export function validateActivity(activity) {
  const errors = {}
  if (!activity.title?.trim()) errors.title = 'Title is required.'
  if (!Number.isFinite(Number(activity.duration)) || Number(activity.duration) < 0)
    errors.duration = 'Duration must be zero or more.'
  if (!Number.isFinite(Number(activity.cost)) || Number(activity.cost) < 0)
    errors.cost = 'Cost must be zero or more.'
  return errors
}
