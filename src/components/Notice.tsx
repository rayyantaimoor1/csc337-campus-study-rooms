/** Full-page message used by the 404, error and no-access pages. */
export function Notice({ code, title, children }: { code?: string; title: string; children: React.ReactNode }) {
  return (
    <div className="page flex flex-1 flex-col items-start justify-center">
      <div className="max-w-xl border-l-8 border-sign pl-6">
        {code && <p className="font-sign text-8xl font-semibold">{code}</p>}
        <h1 className="page-title">{title}</h1>
        <div className="mt-4 space-y-6 text-lg">{children}</div>
      </div>
    </div>
  );
}
