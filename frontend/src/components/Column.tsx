import type { Card as CardData, Status } from '../types.ts'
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
  moveDisabled: boolean
}

export default function Column({
  title,
  cards,
  prevColumn,
  nextColumn,
  onSelectCard,
  onMoveCard,
  moveDisabled,
}: Props) {
  return (
    <section className="column" aria-label={title}>
      <div className="column-header">
        <span>{title}</span>
        <span className="column-count">{cards.length}</span>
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
