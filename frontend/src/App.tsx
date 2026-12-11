import { useEffect, useState } from 'react'
import { END_OF_COLUMN, fetchCards, moveCard, reorderCards } from './api/cardApi.ts'
import { computeDrop } from './dropPosition.ts'
import { sortCards, type SortKey } from './sortCards.ts'
import AddCardForm from './components/AddCardForm.tsx'
import Board from './components/Board.tsx'
import CardDetailModal from './components/CardDetailModal.tsx'
import SearchBar from './components/SearchBar.tsx'
import type { Card, Status } from './types.ts'
import './App.css'

export default function App() {
  // 検索のたびに新しいオブジェクトにするので、同じキーワードでも再取得できる
  const [query, setQuery] = useState({ keyword: '' })
  const { keyword } = query
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [moving, setMoving] = useState(false)
  const [moveError, setMoveError] = useState<string | null>(null)
  // 詳細モーダルは「選択中のID」だけを持ち、表示内容は常に最新の cards から引く。
  // こうすると更新・ステータス変更・並び替えで cards が変わるだけで詳細の表示も追従する
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const selectedCard = cards.find((c) => c.id === selectedId) ?? null

  useEffect(() => {
    // cleanup で abort するので、連続検索時は古いリクエストの結果が反映されない
    const controller = new AbortController()
    fetchCards({ keyword: query.keyword, signal: controller.signal })
      .then((data) => {
        setCards(data)
        // 検索結果から外れた・削除されたカードの詳細は閉じる（再び現れても勝手に開かない）
        setSelectedId((id) => (data.some((c) => c.id === id) ? id : null))
        setLoading(false)
      })
      .catch((e: Error) => {
        if (e.name === 'AbortError') return
        setCards([])
        setSelectedId(null)
        setError(e.message)
        setLoading(false)
      })
    return () => controller.abort()
  }, [query])

  const handleSearch = (input: string) => {
    setLoading(true)
    setError(null)
    setQuery({ keyword: input.trim() })
  }

  // 登録後は一覧を再取得して、検索条件と整合した表示にする
  const handleCreated = () => {
    setShowForm(false)
    setLoading(true)
    setError(null)
    setQuery({ keyword: query.keyword })
  }

  // 詳細モーダルでの保存・削除後は、現在の検索条件のまま一覧を再取得する（画面は「読み込み中」にしない）
  const handleChanged = () => {
    setQuery({ keyword: query.keyword })
  }

  // 隣の列の末尾へ移動する。完了後は現在の検索条件のまま一覧を再取得する
  const handleMove = (id: number, status: Status) => {
    setMoving(true)
    setMoveError(null)
    moveCard(id, status, END_OF_COLUMN)
      .then(handleChanged)
      .catch((e: Error) => setMoveError(e.message))
      .finally(() => setMoving(false))
  }

  // ドラッグ&ドロップ: 画面を即時に更新してから保存し、失敗したら一覧を取得し直して元に戻す
  const handleDropCard = (id: number, status: Status, destIndex: number) => {
    const drop = computeDrop(cards, id, status, destIndex)
    if (!drop) return
    setCards(drop.nextCards)
    setMoving(true)
    setMoveError(null)
    moveCard(id, status, drop.position)
      .catch((e: Error) => setMoveError(e.message))
      .finally(() => {
        setMoving(false)
        handleChanged()
      })
  }

  // 列内のカードを整列して保存する。検索で絞り込み中でも、見えているカードの範囲だけ入れ替わる
  const handleSortColumn = (status: Status, key: SortKey) => {
    const sorted = sortCards(cards.filter((c) => c.status === status), key)
    setMoving(true)
    setMoveError(null)
    reorderCards(status, sorted.map((c) => c.id))
      .then(handleChanged)
      .catch((e: Error) => setMoveError(e.message))
      .finally(() => setMoving(false))
  }

  return (
    <>
      <header className="app-header">
        <h1>タスク管理ボード</h1>
        <SearchBar onSearch={handleSearch} disabled={loading} />
        <button
          type="button"
          className="add-button"
          onClick={() => setShowForm(true)}
          aria-label="カードを追加"
          title="カードを追加"
        >
          ＋
        </button>
      </header>
      {showForm && <AddCardForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />}
      <main>
        {error && <p className="message error" role="alert">{error}</p>}
        {moveError && <p className="message error" role="alert">{moveError}</p>}
        {!error && !loading && cards.length === 0 && (
          <p className="message">
            {keyword ? `「${keyword}」に該当するカードがありません` : 'カードがありません'}
          </p>
        )}
        {loading && <p className="message">読み込み中...</p>}
        <Board
          cards={cards}
          onSelectCard={setSelectedId}
          onMoveCard={handleMove}
          onSortColumn={handleSortColumn}
          onDropCard={handleDropCard}
          moveDisabled={moving}
        />
      </main>
      {selectedCard && (
        <CardDetailModal
          card={selectedCard}
          onClose={() => setSelectedId(null)}
          onChanged={handleChanged}
        />
      )}
    </>
  )
}
