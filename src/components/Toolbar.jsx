export default function Toolbar({ query, setQuery, selectedTag, setSelectedTag, budget, setBudget, count }) {
  return <section className="card mb-5 flex flex-wrap items-end gap-3 p-4">
    <label className="min-w-52 flex-1 text-sm font-semibold">Search activities<input className="field mt-1" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or notes..." /></label>
    <label className="text-sm font-semibold">Category<select className="field mt-1" value={selectedTag} onChange={(event) => setSelectedTag(event.target.value)}><option value="">All categories</option>{['Transit','Food','Sightseeing','Hotel','Shopping','Other'].map((tag) => <option key={tag}>{tag}</option>)}</select></label>
    <label className="text-sm font-semibold">Trip budget<input className="field mt-1 w-36" type="number" min="0" value={budget} onChange={(event) => setBudget(Number(event.target.value))} /></label>
    <span className="pb-2 text-sm text-slate-500" aria-live="polite">{count} activities</span>
  </section>
}
