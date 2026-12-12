/** The Collably wordmark: two overlapping circles (violet + coral highlight), as in the approved Collably design. */
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-semibold">
      <span aria-hidden="true" className="relative inline-flex h-5 w-8">
        <span className="absolute left-0 size-5 rounded-full bg-primary" />
        <span className="absolute left-3 size-5 rounded-full bg-highlight opacity-90" />
      </span>
      Collably
    </span>
  );
}
