package com.taskmanagement.backend.card;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CardService {

    private final CardRepository cardRepository;

    public CardService(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    /**
     * カードを検索する。条件はすべて任意で、未指定（null・空白）の条件は無視する。
     * keyword はタイトルの部分一致（大文字小文字を区別しない）。
     */
    public List<CardResponse> search(String keyword, Status status, Priority priority) {
        List<Card> cards = (keyword == null || keyword.isBlank())
                ? cardRepository.findAll()
                : cardRepository.findByTitleContainingIgnoreCase(keyword.trim());
        return cards.stream()
                .filter(card -> status == null || card.getStatus() == status)
                .filter(card -> priority == null || card.getPriority() == priority)
                .map(CardResponse::from)
                .toList();
    }

    public CardResponse findById(Long id) {
        return cardRepository.findById(id)
                .map(CardResponse::from)
                .orElseThrow(() -> new CardNotFoundException(id));
    }

    @Transactional
    public CardResponse create(CardRequest request) {
        Status status = request.status() != null ? request.status() : Status.TODO;
        Card card = new Card(request.title().trim(), request.dueDate(), request.priority(), status);
        card.setDescription(normalizeDescription(request.description()));
        Card saved = cardRepository.save(card);
        return CardResponse.from(saved);
    }

    @Transactional
    public CardResponse update(Long id, CardRequest request) {
        Card card = cardRepository.findById(id)
                .orElseThrow(() -> new CardNotFoundException(id));
        card.setTitle(request.title().trim());
        card.setDescription(normalizeDescription(request.description()));
        card.setDueDate(request.dueDate());
        card.setPriority(request.priority());
        if (request.status() != null) {
            card.setStatus(request.status());
        }
        return CardResponse.from(card);
    }

    /** 前後の空白を除去し、空白のみ・未指定は説明なし（null）にする */
    private static String normalizeDescription(String description) {
        if (description == null) {
            return null;
        }
        String trimmed = description.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    @Transactional
    public void delete(Long id) {
        if (!cardRepository.existsById(id)) {
            throw new CardNotFoundException(id);
        }
        cardRepository.deleteById(id);
    }
}
