export interface MasonryColumn {
  /** Relative width, e.g. 1.25 next to 1 means this column is a quarter wider. */
  width: number
  /** Head start in column-widths: pushes this column's first photograph down. */
  offset: number
}

/** How many items at the end are placed by trying every combination instead of greedily. */
const LOOKAHEAD = 8

/**
 * Decides which column each item goes in, in order. Most items take the column that is
 * currently shortest; the last few are placed by trying every combination and keeping the one
 * that leaves the column bottoms most level (a pure "shortest column" rule can strand the last
 * photograph alone and low). Item order stays left to right and top to bottom. Heights come
 * from known proportions, not from measuring the page, so the layout is correct on first paint
 * with no reflow.
 *
 * @param measure height of item `index` when placed in a column of the given width fraction
 * @returns for each column, the item indexes it holds, in order
 */
export function distribute(
  count: number,
  columns: readonly MasonryColumn[],
  measure: (index: number, columnWidth: number) => number,
): number[][] {
  const total = columns.reduce((sum, column) => sum + column.width, 0)
  const fraction = columns.map((column) => column.width / total)
  const heights = columns.map((column, c) => column.offset * fraction[c])
  const placement: number[][] = columns.map(() => [])

  const greedyCount = Math.max(0, count - LOOKAHEAD)
  for (let index = 0; index < greedyCount; index++) {
    let shortest = 0
    for (let c = 1; c < columns.length; c++) {
      if (heights[c] < heights[shortest] - 1e-6) shortest = c
    }
    placement[shortest].push(index)
    heights[shortest] += measure(index, fraction[shortest])
  }

  // Try every column for each remaining item. At most columns^LOOKAHEAD (6,561 for 3 columns),
  // which is trivial, and only runs when the layout changes.
  const tailStart = greedyCount
  let best: { choice: number[]; spread: number; tallest: number } | null = null
  const choice: number[] = []

  const search = (index: number, current: number[]) => {
    if (index === count) {
      const tallest = Math.max(...current)
      const spread = tallest - Math.min(...current)
      if (!best || spread < best.spread - 1e-6 || (Math.abs(spread - best.spread) <= 1e-6 && tallest < best.tallest)) {
        best = { choice: [...choice], spread, tallest }
      }
      return
    }
    for (let c = 0; c < columns.length; c++) {
      const next = [...current]
      next[c] += measure(index, fraction[c])
      choice.push(c)
      search(index + 1, next)
      choice.pop()
    }
  }
  search(tailStart, heights)

  const chosen = (best as { choice: number[] } | null)?.choice ?? []
  chosen.forEach((c, i) => placement[c].push(tailStart + i))
  return placement
}
