package com.taskmanagement.backend.card;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * @param status   移動先の列
 * @param position 移動先の列内での位置（0始まり）。列の件数を超える値は末尾として扱う
 */
public record MoveCardRequest(
        @NotNull(message = "移動先の列は必須です") Status status,
        @NotNull(message = "位置は必須です")
        @Min(value = 0, message = "位置は0以上で指定してください") Integer position
) {
}
