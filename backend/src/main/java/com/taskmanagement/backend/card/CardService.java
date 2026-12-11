package com.taskmanagement.backend.card;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class CardService {

    /** 列順（TODO → DOING → DONE）、列内は position 順（未設定は末尾）、最後に id 順 */
    private static final Comparator<Card> DISPLAY_ORDER = Comparator
            .comparing(Card::getStatus, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Card::getPosition, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Card::getId, Comparator.nullsLast(Comparator.naturalOrder()));

    private final CardRepository cardRepository;

    public CardService(CardRepository cardRepository) {
        this.cardRepository = cardRepository;
    }

    /**
     * カードを検索する。条件はすべて任意で、未指定（null・空白）の条件は無視する。
     * keyword はタイトルの部分一致（大文字小文字を区別しない）。
     * 結果は列順・列内の並び順（position）で返す。
     */
    public List<CardResponse> search(String keyword, Status status, Priority priority) {
        List<Card> cards = (keyword == null || keyword.isBlank())
                ? cardRepository.findAll()
                : cardRepository.findByTitleContainingIgnoreCase(keyword.trim());
        return cards.stream()
                .filter(card -> status == null || card.getStatus() == status)
                .filter(card -> priority == null || card.getPriority() == priority)
                .sorted(DISPLAY_ORDER)
                .map(CardResponse::from)
                .toList();
    }

    public CardResponse findById(Long id) {
        return cardRepository.findById(id)
                .map(CardResponse::from)
                .orElseThrow(() -> new CardNotFoundException(id));
    }

    /** 新しいカードは、指定した列（未指定なら TODO）の末尾に追加する */
    @Transactional
    public CardResponse create(CardRequest request) {
        Status status = request.status() != null ? request.status() : Status.TODO;
        Card card = new Card(request.title().trim(), request.dueDate(), request.priority(), status);
        card.setDescription(normalizeDescription(request.description()));
        card.setPosition(cardRepository.findByStatusOrderByPositionAscIdAsc(status).size());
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
        if (request.status() != null && request.status() != card.getStatus()) {
            // 列が変わる場合は、移動先の列の末尾に置く
            moveInternal(card, request.status(), Integer.MAX_VALUE);
        }
        return CardResponse.from(card);
    }

    /**
     * カードを指定した列の指定位置へ移動する（同じ列内の並び替えにも使える）。
     * 移動元・移動先の列の position は 0 からの連番に振り直す。
     *
     * @param position 移動先の列内での位置（0始まり）。列の件数を超える場合は末尾
     */
    @Transactional
    public CardResponse move(Long id, Status status, int position) {
        Card card = cardRepository.findById(id)
                .orElseThrow(() -> new CardNotFoundException(id));
        moveInternal(card, status, position);
        return CardResponse.from(card);
    }

    /**
     * 列内のカードを、指定したID順に並び替える。
     * 指定したカードが占めている位置の中だけで入れ替えるので、列の一部だけを渡しても他のカードは動かない。
     *
     * @throws InvalidReorderException ID の重複、または指定した列に属さない（存在しない・別の列の）カードを含む場合
     */
    @Transactional
    public List<CardResponse> reorder(Status status, List<Long> orderedIds) {
        if (new HashSet<>(orderedIds).size() != orderedIds.size()) {
            throw new InvalidReorderException("カードIDが重複しています");
        }

        List<Card> column = new ArrayList<>(cardRepository.findByStatusOrderByPositionAscIdAsc(status));
        Map<Long, Card> byId = new HashMap<>();
        column.forEach(card -> byId.put(card.getId(), card));
        for (Long id : orderedIds) {
            if (!byId.containsKey(id)) {
                throw new InvalidReorderException("指定した列に存在しないカードが含まれています（id=" + id + "）");
            }
        }

        // 指定したカードが占めている位置を前から順に、指定順のカードで埋め直す
        Set<Long> targets = new HashSet<>(orderedIds);
        int next = 0;
        for (int i = 0; i < column.size(); i++) {
            if (targets.contains(column.get(i).getId())) {
                column.set(i, byId.get(orderedIds.get(next++)));
            }
        }
        renumber(column);
        return column.stream().map(CardResponse::from).toList();
    }

    private void moveInternal(Card card, Status status, int position) {
        Status from = card.getStatus();

        List<Card> target = new ArrayList<>(cardRepository.findByStatusOrderByPositionAscIdAsc(status));
        target.removeIf(c -> isSame(c, card));
        target.add(Math.min(position, target.size()), card);
        card.setStatus(status);
        renumber(target);

        if (from != status) {
            List<Card> source = new ArrayList<>(cardRepository.findByStatusOrderByPositionAscIdAsc(from));
            source.removeIf(c -> isSame(c, card));
            renumber(source);
        }
    }

    /** 起動時用: position が未設定・欠番のカードを、列ごとに 0 からの連番へそろえる */
    @Transactional
    public void fillMissingPositions() {
        for (Status status : Status.values()) {
            renumber(cardRepository.findByStatusOrderByPositionAscIdAsc(status));
        }
    }

    private static void renumber(List<Card> cards) {
        for (int i = 0; i < cards.size(); i++) {
            Card card = cards.get(i);
            if (card.getPosition() == null || card.getPosition() != i) {
                card.setPosition(i);
            }
        }
    }

    private static boolean isSame(Card a, Card b) {
        return a == b || (a.getId() != null && a.getId().equals(b.getId()));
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
        Card card = cardRepository.findById(id)
                .orElseThrow(() -> new CardNotFoundException(id));
        Status status = card.getStatus();
        cardRepository.delete(card);

        // 欠番ができないよう、同じ列の position を振り直す
        List<Card> rest = new ArrayList<>(cardRepository.findByStatusOrderByPositionAscIdAsc(status));
        rest.removeIf(c -> isSame(c, card));
        renumber(rest);
    }
}
