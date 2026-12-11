package com.taskmanagement.backend.card;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class CardServiceUpdateTest {

    @Mock
    CardRepository cardRepository;

    @InjectMocks
    CardService cardService;

    private Card existing() {
        Card card = new Card("旧タイトル", LocalDate.of(2026, 1, 1), Priority.LOW, Status.DOING);
        card.setDescription("旧説明");
        return card;
    }

    @Test
    void 説明を含めて更新できる() {
        given(cardRepository.findById(1L)).willReturn(Optional.of(existing()));

        CardResponse response = cardService.update(1L,
                new CardRequest(" 新タイトル ", " 新説明 ", LocalDate.of(2026, 3, 1), Priority.HIGH, null));

        assertThat(response.title()).isEqualTo("新タイトル");
        assertThat(response.description()).isEqualTo("新説明");
        assertThat(response.dueDate()).isEqualTo(LocalDate.of(2026, 3, 1));
        assertThat(response.priority()).isEqualTo(Priority.HIGH);
    }

    @Test
    void status未指定なら現在の列を維持する() {
        given(cardRepository.findById(1L)).willReturn(Optional.of(existing()));

        CardResponse response = cardService.update(1L, new CardRequest("A", null, null, null, null));

        assertThat(response.status()).isEqualTo(Status.DOING);
    }

    @Test
    void 説明を空にするとクリアされる() {
        given(cardRepository.findById(1L)).willReturn(Optional.of(existing()));

        CardResponse response = cardService.update(1L, new CardRequest("A", "  ", null, null, null));

        assertThat(response.description()).isNull();
    }

    @Test
    void 存在しないIDの更新はCardNotFoundExceptionになる() {
        given(cardRepository.findById(9L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> cardService.update(9L, new CardRequest("A", null, null, null, null)))
                .isInstanceOf(CardNotFoundException.class);
    }
}
