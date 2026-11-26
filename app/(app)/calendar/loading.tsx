export default function Loading() {
  return (
    <div role="status" aria-label="Loading calendar" className="space-y-5">
      <div className="skeleton h-14 w-48" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="skeleton h-[30rem]" />
        <div className="skeleton h-80" />
      </div>
    </div>
  );
}
