// Legacy cookies with no version must reauthenticate after this migration.
// Never default a missing claim to zero: that would keep old sessions valid.
export function isSessionVersionCurrent(
  claim: unknown,
  currentVersion: number,
) {
  return (
    typeof claim === "number" &&
    Number.isSafeInteger(claim) &&
    claim >= 0 &&
    claim === currentVersion
  );
}
