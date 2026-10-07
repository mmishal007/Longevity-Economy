export default function LoadingState({ message = "Loading data..." }: { message?: string }) {
  return (
    <div role="status" aria-live="polite" className="py-6">
      <p className="text-sm font-bold mb-4" style={{ color: "var(--content-link)" }}>{message}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
        {[0, 1, 2].map((i) => <div key={i} className="pb-skel h-40" />)}
      </div>
    </div>
  );
}
