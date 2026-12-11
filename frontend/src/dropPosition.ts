import { END_OF_COLUMN } from './api/cardApi.ts'
import type { Card, Status } from './types.ts'

export interface DropResult {
  /** バックエンド PATCH /move に渡す、移動先の列内での位置（0始まり） */
  position: number
  /** ドロップ直後に画面へ反映するための、並べ替え済みのカード一覧（position の値は更新しない） */
  nextCards: Card[]
}

/**
 * ドロップ位置から、保存する position と画面の即時反映用の一覧を求める。
 *
 * destIndex は「ドラッグ中のカードを除いた、画面に見えている移動先の列」での挿入位置。
 * 検索で絞り込み中は見えていないカードがあるので、index をそのまま position にせず、
 * 挿入位置の直後に見えているカードの position（なければ直前のカードの次）を基準にする。
 * バックエンドは移動するカードを除いた列に挿入するため、同じ列で下へ動かす場合は 1 つずれる点を補正する。
 */
export function computeDrop(cards: Card[], draggedId: number, destStatus: Status, destIndex: number): DropResult | null {
  const dragged = cards.find((c) => c.id === draggedId)
  if (!dragged) return null

  const visible = cards.filter((c) => c.status === destStatus && c.id !== draggedId)
  const sameColumn = dragged.status === destStatus

  // 移動するカードを取り除いた列での c の位置
  const indexWithoutDragged = (c: Card): number | null => {
    if (c.position === null) return null
    const shift = sameColumn && dragged.position !== null && dragged.position < c.position ? 1 : 0
    return c.position - shift
  }

  const at = Math.min(Math.max(destIndex, 0), visible.length)
  let position = END_OF_COLUMN
  if (visible.length > 0) {
    if (at < visible.length) {
      position = indexWithoutDragged(visible[at]) ?? END_OF_COLUMN
    } else {
      const last = indexWithoutDragged(visible[visible.length - 1])
      position = last === null ? END_OF_COLUMN : last + 1
    }
  }

  // 画面の即時反映: 列ごとの表示順は配列順なので、挿入位置の基準カードの前後へ入れる
  const moved: Card = { ...dragged, status: destStatus }
  const rest = cards.filter((c) => c.id !== draggedId)
  let insertAt = rest.length
  if (visible.length > 0) {
    insertAt = at < visible.length
      ? rest.indexOf(visible[at])
      : rest.indexOf(visible[visible.length - 1]) + 1
  }
  const nextCards = [...rest.slice(0, insertAt), moved, ...rest.slice(insertAt)]

  return { position, nextCards }
}
