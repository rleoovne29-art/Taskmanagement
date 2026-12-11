package com.taskmanagement.backend.card;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * @param status     並び替える列
 * @param orderedIds 新しい並び順に並べたカードID。列の全カードでも一部（検索で絞り込み中など）でもよい。
 *                   一部の場合は、指定したカードが占めている位置の中だけで入れ替え、他のカードは動かさない
 */
public record ReorderCardsRequest(
        @NotNull(message = "列は必須です") Status status,
        @NotEmpty(message = "並び替えるカードIDを指定してください") List<@NotNull Long> orderedIds
) {
}
