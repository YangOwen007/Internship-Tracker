export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize = 25,
) {
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new RangeError("Page size must be an integer between 1 and 100.");
  }
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(
    pageCount,
    Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1),
  );
  const offset = (page - 1) * pageSize;
  return {
    page,
    pageCount,
    items: items.slice(offset, offset + pageSize),
    start: items.length ? offset + 1 : 0,
    end: Math.min(items.length, offset + pageSize),
  };
}
