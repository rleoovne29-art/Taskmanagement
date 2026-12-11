import type { Card, Status } from '../types.ts'
import type { SortKey } from '../sortCards.ts'
import Column from './Column.tsx'

// 列は固定3つ。status 値はバックエンドの enum（TODO / DOING / DONE）に対応
const COLUMNS: { status: Status; title: string }[] = [
  { status: 'TODO', title: 'To Do' },
  { status: 'DOING', title: 'Doing' },
  { status: 'DONE', title: 'Done' },
]

interface Props {
  /** バックエンドが列内の並び順（position）で返した順のまま渡す */
  cards: Card[]
  onSelectCard: (id: number) => void
  onMoveCard: (id: number, status: Status) => void
  onSortColumn: (status: Status, key: SortKey) => void
  moveDisabled: boolean
}

export default function Board({ cards, onSelectCard, onMoveCard, onSortColumn, moveDisabled }: Props) {
  return (
    <div className="board">
      {COLUMNS.map(({ status, title }, index) => (
        <Column
          key={status}
          title={title}
          cards={cards.filter((c) => c.status === status)}
          prevColumn={COLUMNS[index - 1] ?? null}
          nextColumn={COLUMNS[index + 1] ?? null}
          onSelectCard={onSelectCard}
          onMoveCard={onMoveCard}
          onSort={(key) => onSortColumn(status, key)}
          moveDisabled={moveDisabled}
        />
      ))}
    </div>
  )
}
