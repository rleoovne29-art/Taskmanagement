import type { Card as CardData, Priority } from '../types.ts'

const PRIORITY_LABELS: Record<Priority, string> = { HIGH: '高', MEDIUM: '中', LOW: '低' }

interface Props {
  card: CardData
  /** カードをクリック（Enter/Space）したときに詳細を開く */
  onSelect: (id: number) => void
}

export default function Card({ card, onSelect }: Props) {
  const priority = card.priority ?? 'MEDIUM'
  return (
    <div
      className={`card clickable priority-${priority.toLowerCase()}`}
      role="button"
      tabIndex={0}
      aria-label={`${card.title}の詳細を開く`}
      onClick={() => onSelect(card.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(card.id)
        }
      }}
    >
      <p className="card-title">{card.title}</p>
      <div className="card-meta">
        <span className="card-priority">優先度: {PRIORITY_LABELS[priority] ?? priority}</span>
        {card.dueDate && <span className="card-due">期限: {card.dueDate}</span>}
      </div>
    </div>
  )
}
