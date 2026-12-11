package com.taskmanagement.backend.card;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class CardServiceReorderTest {

    @Mock
    CardRepository cardRepository;

    @InjectMocks
    CardService cardService;

    private Card card(long id, Status status, int position) {
        Card card = new Card("カード" + id, null, Priority.MEDIUM, status);
        ReflectionTestUtils.setField(card, "id", id);
        card.setPosition(position);
        return card;
    }

    @Test
    void 列の全カードを指定順に並び替える() {
        Card a = card(1, Status.TODO, 0);
        Card b = card(2, Status.TODO, 1);
        Card c = card(3, Status.TODO, 2);
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of(a, b, c));

        List<CardResponse> result = cardService.reorder(Status.TODO, List.of(3L, 1L, 2L));

        assertThat(result).extracting(CardResponse::id).containsExactly(3L, 1L, 2L);
        assertThat(c.getPosition()).isZero();
        assertThat(a.getPosition()).isEqualTo(1);
        assertThat(b.getPosition()).isEqualTo(2);
    }

    @Test
    void 一部のカードだけ指定すると指定したカードが占める位置の中だけで入れ替わる() {
        Card a = card(1, Status.TODO, 0);
        Card b = card(2, Status.TODO, 1);
        Card c = card(3, Status.TODO, 2);
        Card d = card(4, Status.TODO, 3);
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of(a, b, c, d));

        // 検索で b と d だけが見えている状態で、d → b の順にした
        List<CardResponse> result = cardService.reorder(Status.TODO, List.of(4L, 2L));

        assertThat(result).extracting(CardResponse::id).containsExactly(1L, 4L, 3L, 2L);
        assertThat(a.getPosition()).isZero();
        assertThat(c.getPosition()).isEqualTo(2);
    }

    @Test
    void 別の列のカードを含むと拒否される() {
        Card a = card(1, Status.TODO, 0);
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of(a));

        assertThatThrownBy(() -> cardService.reorder(Status.TODO, List.of(1L, 7L)))
                .isInstanceOf(InvalidReorderException.class);
        assertThat(a.getPosition()).isZero();
    }

    @Test
    void ID重複は拒否される() {
        assertThatThrownBy(() -> cardService.reorder(Status.TODO, List.of(1L, 1L)))
                .isInstanceOf(InvalidReorderException.class);
    }
}
