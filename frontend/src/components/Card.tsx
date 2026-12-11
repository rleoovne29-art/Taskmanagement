import { Draggable } from '@hello-pangea/dnd'
import type { Card as CardData, Priority, Status } from '../types.ts'

const PRIORITY_LABELS: Record<Priority, string> = { HIGH: '高', MEDIUM: '中', LOW: '低' }

interface Props {
  card: CardData
  /** 列内での表示位置（ドラッグ&ドロップ用） */
  index: number
  /** カードをクリック（Enter/Space）したときに詳細を開く */
  onSelect: (id: number) => void
  /** 左隣・右隣の列。端の列では null（そのボタンは無効になる） */
  prevColumn: { status: Status; title: string } | null
  nextColumn: { status: Status; title: string } | null
  onMove: (id: number, status: Status) => void
  /** 移動処理中は連打・ドラッグを防ぐため無効にする */
  moveDisabled: boolean
}

export default function Card({ card, index, onSelect, prevColumn, nextColumn, onMove, moveDisabled }: Props) {
  const priority = card.priority ?? 'MEDIUM'
  return (
    <Draggable draggableId={String(card.id)} index={index} isDragDisabled={moveDisabled}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          // カード全体をマウスで掴めるようにする。キーボード操作は詳細を開く領域・移動ボタンが担うので、
          // ハンドル自体はフォーカス対象にしない（Space が「詳細を開く」と競合するため）
          tabIndex={-1}
          role="group"
          aria-describedby={undefined}
          className={`card priority-${priority.toLowerCase()}${snapshot.isDragging ? ' dragging' : ''}`}
        >
          {/* ボタンを role=button の中に入れ子にしないよう、詳細を開く領域と移動ボタンを分ける */}
          <div
            className="card-body clickable"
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
          <div className="card-actions">
            <button
              type="button"
              className="move-button"
              disabled={!prevColumn || moveDisabled}
              aria-label={prevColumn ? `${card.title}を${prevColumn.title}へ移動` : `${card.title}は左へ移動できません`}
              title={prevColumn ? `${prevColumn.title}へ移動` : undefined}
              onClick={() => prevColumn && onMove(card.id, prevColumn.status)}
            >
              ←
            </button>
            <button
              type="button"
              className="move-button"
              disabled={!nextColumn || moveDisabled}
              aria-label={nextColumn ? `${card.title}を${nextColumn.title}へ移動` : `${card.title}は右へ移動できません`}
              title={nextColumn ? `${nextColumn.title}へ移動` : undefined}
              onClick={() => nextColumn && onMove(card.id, nextColumn.status)}
            >
              →
            </button>
          </div>
        </div>
      )}
    </Draggable>
  )
}
