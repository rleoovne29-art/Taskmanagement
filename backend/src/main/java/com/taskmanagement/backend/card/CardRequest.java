package com.taskmanagement.backend.card;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * @param description 任意。空白のみ・未指定なら説明なし（null）として保存する
 * @param status 任意。登録時に未指定なら TODO、更新時に未指定なら現在の列を維持する
 */
public record CardRequest(
        @NotBlank(message = "タスク名は必須です")
        @Size(max = 255, message = "タスク名は255文字以内で入力してください") String title,
        @Size(max = 2000, message = "説明は2000文字以内で入力してください") String description,
        LocalDate dueDate,
        Priority priority,
        Status status
) {
}
