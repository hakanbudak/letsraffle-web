/**
 * "These two must not draw each other" pairs.
 *
 * A draw is possible when every person can be given someone other than themselves and other than
 * anyone they are paired with, with nobody receiving twice: a perfect matching from givers to
 * receivers. The API decides the same way; this copy lets the page warn before sending.
 */

export type ExclusionPair = readonly [number, number];

const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export function pairKey(pair: ExclusionPair): string {
  return key(pair[0], pair[1]);
}

/** Drops pairs that mention someone who is no longer in the list, and duplicates. */
export function pairsWithin(ids: number[], pairs: ExclusionPair[]): ExclusionPair[] {
  const present = new Set(ids);
  const seen = new Set<string>();
  return pairs.filter(([a, b]) => {
    const k = key(a, b);
    if (a === b || !present.has(a) || !present.has(b) || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function isDrawPossible(ids: number[], pairs: ExclusionPair[]): boolean {
  if (ids.length < 2) return false;
  const blocked = new Set(pairsWithin(ids, pairs).map(([a, b]) => key(a, b)));
  const options = new Map(ids.map((giver) => [giver, ids.filter((r) => r !== giver && !blocked.has(key(giver, r)))]));
  const giverOf = new Map<number, number>();

  const augment = (giver: number, seen: Set<number>): boolean => {
    for (const receiver of options.get(giver) ?? []) {
      if (seen.has(receiver)) continue;
      seen.add(receiver);
      const current = giverOf.get(receiver);
      if (current === undefined || augment(current, seen)) {
        giverOf.set(receiver, giver);
        return true;
      }
    }
    return false;
  };

  return ids.every((giver) => augment(giver, new Set()));
}
