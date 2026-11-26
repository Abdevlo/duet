export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className="skeleton h-14 w-2/3" />
      <div className="skeleton h-72" />
      <div className="grid gap-4 sm:grid-cols-2"><div className="skeleton h-40" /><div className="skeleton h-40" /></div>
    </div>
  );
}
