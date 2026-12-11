package com.taskmanagement.backend.config;

import com.taskmanagement.backend.card.CardController;
import com.taskmanagement.backend.card.CardService;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * ブラウザは PATCH・PUT・DELETE の前にプリフライト（OPTIONS）を送り、許可されていないと実リクエストを送らない。
 * curl では気づけないため、フロントが使うメソッドがすべて許可されていることを確認する。
 */
@WebMvcTest(CardController.class)
class WebConfigCorsTest {

    private static final String FRONT_ORIGIN = "http://localhost:5173";

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    CardService cardService;

    @ParameterizedTest
    @ValueSource(strings = {"GET", "POST", "PUT", "PATCH", "DELETE"})
    void フロントが使うメソッドのプリフライトが許可される(String method) throws Exception {
        mockMvc.perform(options("/api/cards/1/move")
                        .header(HttpHeaders.ORIGIN, FRONT_ORIGIN)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, method)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "content-type"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, FRONT_ORIGIN));
    }

    @Test
    void 許可していないオリジンは拒否される() throws Exception {
        mockMvc.perform(options("/api/cards/1/move")
                        .header(HttpHeaders.ORIGIN, "http://evil.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PATCH"))
                .andExpect(status().isForbidden());
    }
}
