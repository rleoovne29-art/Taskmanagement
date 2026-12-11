package com.taskmanagement.backend.card;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/cards")
public class CardController {

    private final CardService cardService;

    public CardController(CardService cardService) {
        this.cardService = cardService;
    }

    @GetMapping
    public List<CardResponse> search(@RequestParam(required = false) String keyword,
                                     @RequestParam(required = false) Status status,
                                     @RequestParam(required = false) Priority priority) {
        return cardService.search(keyword, status, priority);
    }

    @GetMapping("/{id}")
    public CardResponse findById(@PathVariable Long id) {
        return cardService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CardResponse create(@Valid @RequestBody CardRequest request) {
        return cardService.create(request);
    }

    /** 列内の並び順をまとめて更新する。更新後の列のカードを並び順で返す */
    @PutMapping("/reorder")
    public List<CardResponse> reorder(@Valid @RequestBody ReorderCardsRequest request) {
        return cardService.reorder(request.status(), request.orderedIds());
    }

    @PutMapping("/{id}")
    public CardResponse update(@PathVariable Long id, @Valid @RequestBody CardRequest request) {
        return cardService.update(id, request);
    }

    @PatchMapping("/{id}/move")
    public CardResponse move(@PathVariable Long id, @Valid @RequestBody MoveCardRequest request) {
        return cardService.move(id, request.status(), request.position());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        cardService.delete(id);
    }
}
