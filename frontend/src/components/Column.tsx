import type { Card as CardData, Status } from '../types.ts'
import type { SortKey } from '../sortCards.ts'
import Card from './Card.tsx'

interface ColumnRef {
  status: Status
  title: string
}

interface Props {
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
      <div className="card-list">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            onSelect={onSelectCard}
            prevColumn={prevColumn}
            nextColumn={nextColumn}
            onMove={onMoveCard}
            moveDisabled={moveDisabled}
          />
        ))}
      </div>
    </section>
  )
}
