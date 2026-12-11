import { useEffect, useState } from 'react'
import type { SubmitEvent } from 'react'
import { ApiError, deleteCard, updateCard } from '../api/cardApi.ts'
import type { Card, Priority, Status } from '../types.ts'

interface Props {
  card: Card
  onClose: () => void
  /** 保存・削除が成功した後に呼ばれる。親が一覧を再取得する */
  onChanged: () => void
}

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'HIGH', label: '高' },
  { value: 'MEDIUM', label: '中' },
  { value: 'LOW', label: '低' },
]

const STATUS_LABELS: Record<Status, string> = { TODO: 'To Do', DOING: 'Doing', DONE: 'Done' }

/** ISO日時（yyyy-MM-ddTHH:mm:ss...）を「yyyy-MM-dd HH:mm」に整形する */
function formatDateTime(iso: string): string {
  return iso.slice(0, 16).replace('T', ' ')
}

/**
 * カード詳細モーダル。表示する内容は常に props の card（親が持つ一覧の最新データ）から描画するので、
 * 保存・ステータス更新・並び替えで一覧が更新されると、この表示も自動で最新になる。
 */
export default function CardDetailModal({ card, onClose, onChanged }: Props) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<Priority>('MEDIUM')
  const [busy, setBusy] = useState(false)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [descriptionError, setDescriptionError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Esc で閉じる（編集中は入力を誤って失わないよう、まず編集を終了する）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || busy) return
      if (editing) {
        setEditing(false)
      } else {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editing, busy, onClose])

  const startEdit = () => {
    setTitle(card.title)
    setDescription(card.description ?? '')
    setDueDate(card.dueDate ?? '')
    setPriority(card.priority)
    setTitleError(null)
    setDescriptionError(null)
    setError(null)
    setEditing(true)
  }

  const handleSave = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError('タスク名は必須です')
      return
    }
    setTitleError(null)
    setDescriptionError(null)
    setError(null)
    setBusy(true)
    try {
      await updateCard(card.id, {
        title: title.trim(),
        description: description.trim() || null,
        dueDate: dueDate || null,
        priority,
      })
      setEditing(false)
      onChanged()
    } catch (err) {
      if (err instanceof ApiError && (err.fieldErrors.title || err.fieldErrors.description)) {
        setTitleError(err.fieldErrors.title ?? null)
        setDescriptionError(err.fieldErrors.description ?? null)
      } else {
        setError(err instanceof Error ? err.message : '保存に失敗しました')
      }
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    setError(null)
    setBusy(true)
    try {
      await deleteCard(card.id)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : '削除に失敗しました')
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={() => !busy && onClose()}>
      <div
        className="card-detail"
        role="dialog"
        aria-modal="true"
        aria-label="カード詳細"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="detail-header">
          <h2>{editing ? 'カードを編集' : 'カード詳細'}</h2>
          <button type="button" className="close-button" onClick={onClose} disabled={busy} aria-label="閉じる">
            ×
          </button>
        </div>

        {editing ? (
          <form className="detail-form" onSubmit={handleSave} noValidate>
            <label>
              タスク名
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                autoFocus
                aria-invalid={titleError !== null}
              />
            </label>
            {titleError && <p className="field-error" role="alert">{titleError}</p>}

            <label>
              説明
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                rows={5}
                aria-invalid={descriptionError !== null}
              />
            </label>
            {descriptionError && <p className="field-error" role="alert">{descriptionError}</p>}

            <label>
              期限
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>

            <label>
              優先度
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                {PRIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            {error && <p className="field-error" role="alert">{error}</p>}

            <div className="form-actions">
              <button type="button" className="secondary" onClick={() => setEditing(false)} disabled={busy}>
                キャンセル
              </button>
              <button type="submit" disabled={busy}>
                {busy ? '保存中...' : '保存'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="detail-title">{card.title}</p>
            <dl className="detail-list">
              <dt>説明</dt>
              <dd className="detail-description">{card.description ?? <span className="muted">説明なし</span>}</dd>
              <dt>優先度</dt>
              <dd>{PRIORITY_OPTIONS.find((o) => o.value === card.priority)?.label ?? card.priority}</dd>
              <dt>期限</dt>
              <dd>{card.dueDate ?? <span className="muted">未設定</span>}</dd>
              <dt>ステータス</dt>
              <dd>{STATUS_LABELS[card.status] ?? card.status}</dd>
              <dt>作成日時</dt>
              <dd>{formatDateTime(card.createdAt)}</dd>
              <dt>更新日時</dt>
              <dd>{formatDateTime(card.updatedAt)}</dd>
            </dl>

            {error && <p className="field-error" role="alert">{error}</p>}

            <div className="form-actions">
              <button type="button" className="danger" onClick={handleDelete} disabled={busy}>
                {busy ? '削除中...' : '削除'}
              </button>
              <button type="button" onClick={startEdit} disabled={busy}>
                編集
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
