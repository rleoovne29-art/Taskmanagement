package com.taskmanagement.backend.card;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CardRepository extends JpaRepository<Card, Long> {

    List<Card> findByTitleContainingIgnoreCase(String keyword);

    /** 指定した列のカードを並び順で返す（position が同じ・未設定の場合は id 順） */
    List<Card> findByStatusOrderByPositionAscIdAsc(Status status);
}
