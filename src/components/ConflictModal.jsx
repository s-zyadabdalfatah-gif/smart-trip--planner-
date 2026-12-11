const fields = ['title', 'notes', 'duration', 'cost', 'category', 'dayId']

export default function ConflictModal({ localState, serverState, onKeep, onServer }) {
  const localItems = localState?.activities || []
  const serverItems = serverState?.activities || []
  const differences = []
  localItems.forEach((local) => {
    const server = serverItems.find((item) => item.id === local.id)
    if (!server) differences.push({ id: local.id, title: local.title, field: 'Activity', local: 'Present', server: 'Missing' })
    else fields.forEach((field) => {
      if (local[field] !== server[field]) differences.push({ id: `${local.id}-${field}`, title: local.title, field, local: String(local[field] ?? ''), server: String(server[field] ?? '') })
    })
  })
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
    <section role="dialog" aria-modal="true" aria-labelledby="conflict-title" className="card max-h-[85vh] w-full max-w-2xl overflow-auto p-6">
      <h2 id="conflict-title" className="text-xl font-bold">Version conflict detected</h2>
      <p className="my-3 text-slate-600 dark:text-slate-300">The server has a different version. Review the differences before choosing.</p>
      <div className="mb-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-indigo-50 p-3 text-slate-900"><strong>Local draft</strong><p>{localItems.length} activities · {localState?.days?.length || 0} days</p></div>
        <div className="rounded-lg bg-amber-50 p-3 text-slate-900"><strong>Server version</strong><p>{serverItems.length} activities · {serverState?.days?.length || 0} days</p></div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm"><thead><tr><th className="p-2">Activity</th><th className="p-2">Field</th><th className="p-2">Local</th><th className="p-2">Server</th></tr></thead>
          <tbody>{differences.length ? differences.map((item) => <tr key={item.id} className="border-t"><td className="p-2">{item.title}</td><td className="p-2">{item.field}</td><td className="p-2">{item.local}</td><td className="p-2">{item.server}</td></tr>) : <tr><td colSpan="4" className="p-3">No activity field differences could be found.</td></tr>}</tbody>
        </table>
      </div>
      <div className="mt-5 flex justify-end gap-2"><button className="btn btn-muted" onClick={onServer}>Use Server Version</button><button className="btn btn-primary" onClick={onKeep}>Keep My Version</button></div>
    </section>
  </div>
}
