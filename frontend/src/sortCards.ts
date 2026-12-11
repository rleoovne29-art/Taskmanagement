import type { Card, Priority } from './types.ts'

export type SortKey = 'priority' | 'due'

const PRIORITY_RANK: Record<Priority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 }

/**
 * カードを整列した新しい配列を返す（元の配列は変更しない）。
 * 優先度順は 高→中→低、期限順は昇順（未設定は末尾）。同順位のカードは元の並びを保つ。
 */
export function sortCards(cards: Card[], key: SortKey): Card[] {
  const sorted = [...cards]
  if (key === 'priority') {
    sorted.sort((a, b) => PRIORITY_RANK[a.priority ?? 'MEDIUM'] - PRIORITY_RANK[b.priority ?? 'MEDIUM'])
  } else {
    // yyyy-MM-dd は文字列比較で日付順になる
    sorted.sort((a, b) => {
      if (a.dueDate === b.dueDate) return 0
      if (a.dueDate === null) return 1
      if (b.dueDate === null) return -1
      return a.dueDate < b.dueDate ? -1 : 1
    })
  }
  return sorted
}
