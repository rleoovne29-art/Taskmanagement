package com.taskmanagement.backend.card;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class CardServiceMoveTest {

    @Mock
    CardRepository cardRepository;

    @InjectMocks
    CardService cardService;

    private Card card(String title, Status status, int position) {
        Card card = new Card(title, null, Priority.MEDIUM, status);
        card.setPosition(position);
        return card;
    }

    @Test
    void 別の列の末尾へ移動すると移動元は詰められ移動先は末尾になる() {
        Card a = card("A", Status.TODO, 0);
        Card b = card("B", Status.TODO, 1);
        Card c = card("C", Status.TODO, 2);
        Card x = card("X", Status.DOING, 0);
        given(cardRepository.findById(1L)).willReturn(Optional.of(a));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.DOING)).willReturn(List.of(x));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of(b, c));

        // a は移動後にも TODO の問い合わせ結果へ含まれない想定（status 変更が先に flush される）
        CardResponse response = cardService.move(1L, Status.DOING, 99);

        assertThat(response.status()).isEqualTo(Status.DOING);
        assertThat(response.position()).isEqualTo(1);
        assertThat(x.getPosition()).isZero();
        assertThat(b.getPosition()).isZero();
        assertThat(c.getPosition()).isEqualTo(1);
    }

    @Test
    void 別の列の先頭へ移動すると移動先の既存カードが後ろへずれる() {
        Card a = card("A", Status.TODO, 0);
        Card x = card("X", Status.DOING, 0);
        Card y = card("Y", Status.DOING, 1);
        given(cardRepository.findById(1L)).willReturn(Optional.of(a));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.DOING)).willReturn(List.of(x, y));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of());

        cardService.move(1L, Status.DOING, 0);

        assertThat(a.getPosition()).isZero();
        assertThat(x.getPosition()).isEqualTo(1);
        assertThat(y.getPosition()).isEqualTo(2);
    }

    @Test
    void 同じ列内の移動は並び順だけが変わる() {
        Card a = card("A", Status.TODO, 0);
        Card b = card("B", Status.TODO, 1);
        Card c = card("C", Status.TODO, 2);
        given(cardRepository.findById(1L)).willReturn(Optional.of(a));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of(a, b, c));

        cardService.move(1L, Status.TODO, 1);

        assertThat(b.getPosition()).isZero();
        assertThat(a.getPosition()).isEqualTo(1);
        assertThat(c.getPosition()).isEqualTo(2);
        assertThat(a.getStatus()).isEqualTo(Status.TODO);
    }

    @Test
    void 存在しないカードの移動はCardNotFoundExceptionになる() {
        given(cardRepository.findById(9L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> cardService.move(9L, Status.DONE, 0))
                .isInstanceOf(CardNotFoundException.class);
    }

    @Test
    void 更新で列が変わると移動先の末尾に置かれる() {
        Card a = card("A", Status.TODO, 0);
        Card x = card("X", Status.DONE, 0);
        given(cardRepository.findById(1L)).willReturn(Optional.of(a));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.DONE)).willReturn(List.of(x));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of());

        CardResponse response = cardService.update(1L, new CardRequest("A", null, null, null, Status.DONE));

        assertThat(response.status()).isEqualTo(Status.DONE);
        assertThat(response.position()).isEqualTo(1);
    }

    @Test
    void 起動時の補完で未設定のpositionが連番になる() {
        Card a = new Card("A", null, Priority.MEDIUM, Status.TODO);
        Card b = new Card("B", null, Priority.MEDIUM, Status.TODO);
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.TODO)).willReturn(List.of(a, b));
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.DOING)).willReturn(List.of());
        given(cardRepository.findByStatusOrderByPositionAscIdAsc(Status.DONE)).willReturn(List.of());

        cardService.fillMissingPositions();

        assertThat(a.getPosition()).isZero();
        assertThat(b.getPosition()).isEqualTo(1);
    }
}
