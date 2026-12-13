export default function ProjectsPage() {
  return (
    <div className="page-enter max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Projects</h1>
      <p className="mt-2 text-sm text-slate-500">Projects are not enabled in this workspace yet.</p>
      <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#E9E8F8] text-xl font-semibold text-slate-600">P</div>
        <h2 className="mt-4 font-semibold text-slate-800">No project database setup</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Create projects after the tasks schema is finalized. You can continue to organize work with task categories.</p>
      </section>
    </div>
  )
}
