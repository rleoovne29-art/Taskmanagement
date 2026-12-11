# API仕様書

[要件定義書に戻る](./requirements.md)

## エンドポイント一覧

| メソッド | パス | 内容 |
|----------|------|------|
| GET | /api/cards | カードを取得する。任意のクエリ `keyword`（タイトル部分一致・大文字小文字無視）、`status`（TODO/DOING/DONE）、`priority`（HIGH/MEDIUM/LOW）で絞り込める。未指定なら全件 |
| GET | /api/cards/:id | 指定したカードを1件取得する（存在しない場合は404） |
| POST | /api/cards | 新しいカードを作成する（タスク名・説明・期限日・優先度・列を指定） |
| PUT | /api/cards/:id | 指定したカードの内容（タスク名・説明・期限日・優先度・列）を更新する |
| PUT | /api/cards/reorder | 列内のカードを、指定したID順に並び替える（優先度順・期限順ボタン用） |
| PATCH | /api/cards/:id/move | 指定したカードを、指定した列の指定位置へ移動する（列間移動・列内の並び替え共通） |
| DELETE | /api/cards/:id | 指定したカードを削除する |

## POST /api/cards（新規登録）

リクエストボディ（JSON）:

| 項目 | 必須 | 内容 |
|------|------|------|
| title | 必須 | タスク名（空白のみ不可・255文字以内。前後の空白は除去して保存） |
| description | 任意 | 説明（2000文字以内。前後の空白は除去し、空白のみ・未指定なら説明なし＝`null`） |
| dueDate | 任意 | 期限日（`yyyy-MM-dd`）。未指定なら期限なし |
| priority | 任意 | `HIGH` / `MEDIUM` / `LOW`。未指定なら `MEDIUM` |
| status | 任意 | `TODO` / `DOING` / `DONE`。未指定なら `TODO` |

- 成功時は `201 Created` と作成したカード（id・createdAt などを含む）を返す
- 入力不備は `400 Bad Request`（`fieldErrors` に項目ごとのメッセージ）
- `PUT /api/cards/:id` でも `status` は任意で、未指定なら現在の列を維持する
- `PUT /api/cards/:id` の `description` / `dueDate` は未指定（`null`）で値がクリアされる（全項目を送る前提）
- レスポンスのカードには `id`・`title`・`description`・`dueDate`・`priority`・`status`・`createdAt`・`updatedAt` が含まれる

## PATCH /api/cards/:id/move（移動）

リクエストボディ（JSON）:

| 項目 | 必須 | 内容 |
|------|------|------|
| status | 必須 | 移動先の列（`TODO` / `DOING` / `DONE`）。現在の列と同じなら列内の並び替え |
| position | 必須 | 移動先の列内での位置（0始まり、0以上）。列の件数以上の値は末尾として扱う |

- 成功時は `200 OK` と移動後のカードを返す
- 移動元・移動先の列の `position` は、サーバー側で 0 からの連番に振り直す
- 存在しないIDは `404 Not Found`、`status` / `position` の不備は `400 Bad Request`（`fieldErrors` に項目ごとのメッセージ）

## PUT /api/cards/reorder（列内の並び替え）

リクエストボディ（JSON）:

| 項目 | 必須 | 内容 |
|------|------|------|
| status | 必須 | 並び替える列（`TODO` / `DOING` / `DONE`） |
| orderedIds | 必須 | 新しい並び順に並べたカードID（1件以上、重複不可） |

- 優先度順・期限順の整列は、フロントで並べた順のIDをこのAPIへ送って保存する
- `orderedIds` は列の全カードでも一部でもよい。一部（検索で絞り込み中など）の場合は、指定したカードが占めている位置の中だけで入れ替わり、他のカードの位置は変わらない
- 成功時は `200 OK` と、並び替え後の列のカード一覧（`position` 順）を返す
- 指定した列に属さないカード（存在しないID・別の列のカード）やIDの重複を含む場合は `400 Bad Request`（DBは変更しない）
- `status` / `orderedIds` の不備も `400 Bad Request`

## 補足
- 列の移動は `PATCH /api/cards/:id/move` を使う。`PUT /api/cards/:id` で `status` を変えた場合も、移動先の列の末尾に置かれる
- `GET /api/cards` の結果は、列順（TODO → DOING → DONE）、列内は `position` 順で返す
- 新規作成したカードは、その列の末尾（`position` = 列の件数）になる
- レスポンスのカードには `position`（列内の並び順）も含まれる
- レスポンスはJSON形式で返す

データモデルの詳細は[データベース設計書](./database.md)を参照。
