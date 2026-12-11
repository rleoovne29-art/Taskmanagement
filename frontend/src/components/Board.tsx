import { DragDropContext, type DropResult } from '@hello-pangea/dnd'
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
  /** カードを status 列の destIndex 番目（ドラッグ中のカードを除いた見た目の位置）へドロップした */
  onDropCard: (id: number, status: Status, destIndex: number) => void
  moveDisabled: boolean
}

function handleDragEnd(result: DropResult, onDropCard: Props['onDropCard']) {
  const { source, destination, draggableId } = result
  // 枠外でドロップ、または同じ列の同じ位置に戻した場合は何もしない
  if (!destination) return
  if (destination.droppableId === source.droppableId && destination.index === source.index) return
  onDropCard(Number(draggableId), destination.droppableId as Status, destination.index)
}

export default function Board({ cards, onSelectCard, onMoveCard, onSortColumn, onDropCard, moveDisabled }: Props) {
  return (
    <DragDropContext onDragEnd={(result) => handleDragEnd(result, onDropCard)}>
      <div className="board">
        {COLUMNS.map(({ status, title }, index) => (
          <Column
            key={status}
            status={status}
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
    </DragDropContext>
  )
}
