/** @module algorithms/mergeSort */

/**
 * Standard deterministic comparator for mode records:
 * 1. Cutoff frequency ascending
 * 2. Mode index m ascending
 * 3. Mode index n ascending
 * 4. Mode type (TE before TM)
 *
 * @param {object} a
 * @param {object} b
 * @returns {number} Negative if a < b, positive if a > b, 0 if equal
 */
export function defaultModeComparator(a, b) {
  if (a.fcHz !== b.fcHz) {
    return a.fcHz - b.fcHz;
  }
  if (a.m !== b.m) {
    return a.m - b.m;
  }
  if (a.n !== b.n) {
    return a.n - b.n;
  }
  return a.type.localeCompare(b.type);
}

/**
 * Merges two sorted arrays into a new sorted array.
 *
 * @template T
 * @param {T[]} left
 * @param {T[]} right
 * @param {(a:T,b:T)=>number} compare
 * @returns {T[]}
 */
function merge(left, right, compare) {
  const result = new Array(left.length + right.length);
  let i = 0;
  let j = 0;
  let k = 0;

  while (i < left.length && j < right.length) {
    if (compare(left[i], right[j]) <= 0) {
      result[k++] = left[i++];
    } else {
      result[k++] = right[j++];
    }
  }

  while (i < left.length) {
    result[k++] = left[i++];
  }

  while (j < right.length) {
    result[k++] = right[j++];
  }

  return result;
}

/**
 * Manual recursive Merge Sort for cutoff-ranked mode records.
 * Guaranteed O(N log N) time complexity, O(N) auxiliary space.
 * Does not use native Array.prototype.sort().
 *
 * @template T
 * @param {T[]} values Array of elements to sort
 * @param {(a:T,b:T)=>number} [compare=defaultModeComparator] Comparator function
 * @returns {T[]} New sorted array
 */
export function mergeSort(values, compare = defaultModeComparator) {
  if (!values || values.length <= 1) {
    return values ? values.slice() : [];
  }

  const mid = Math.floor(values.length / 2);
  const left = mergeSort(values.slice(0, mid), compare);
  const right = mergeSort(values.slice(mid), compare);

  return merge(left, right, compare);
}

