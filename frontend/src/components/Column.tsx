import { Droppable } from '@hello-pangea/dnd'
import type { Card as CardData, Status } from '../types.ts'
import type { SortKey } from '../sortCards.ts'
import Card from './Card.tsx'

interface ColumnRef {
  status: Status
  title: string
}

interface Props {
  /** Droppable の ID。列の status をそのまま使う */
  status: Status
  title: string
  cards: CardData[]
  prevColumn: ColumnRef | null
  nextColumn: ColumnRef | null
  onSelectCard: (id: number) => void
  onMoveCard: (id: number, status: Status) => void
  onSort: (key: SortKey) => void
  /** 移動・並び替えの処理中は操作ボタンを無効にする */
  moveDisabled: boolean
}

export default function Column({
  status,
  title,
  cards,
  prevColumn,
  nextColumn,
  onSelectCard,
  onMoveCard,
  onSort,
  moveDisabled,
}: Props) {
  return (
    <section className="column" aria-label={title}>
      <div className="column-header">
        <span>{title}</span>
        <span className="column-count">{cards.length}</span>
      </div>
      <div className="column-sort">
        <button
          type="button"
          className="sort-button"
          disabled={moveDisabled || cards.length < 2}
          aria-label={`${title}を優先度順に並び替え`}
          onClick={() => onSort('priority')}
        >
          優先度順
        </button>
        <button
          type="button"
          className="sort-button"
          disabled={moveDisabled || cards.length < 2}
          aria-label={`${title}を期限順に並び替え`}
          onClick={() => onSort('due')}
        >
          期限順
        </button>
      </div>
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`card-list${snapshot.isDraggingOver ? ' drag-over' : ''}`}
          >
            {cards.map((card, index) => (
              <Card
                key={card.id}
                card={card}
                index={index}
                onSelect={onSelectCard}
                prevColumn={prevColumn}
                nextColumn={nextColumn}
                onMove={onMoveCard}
                moveDisabled={moveDisabled}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </section>
  )
}
