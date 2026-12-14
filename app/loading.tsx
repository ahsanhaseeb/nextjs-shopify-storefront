export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-lg bg-stone-100" />
          <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-stone-100" />
        </div>
      ))}
    </div>
  );
}
