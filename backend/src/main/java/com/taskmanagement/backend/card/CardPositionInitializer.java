package com.taskmanagement.backend.card;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** 起動時に、position が未設定の既存カードへ列ごとの連番を補完する */
@Component
public class CardPositionInitializer implements ApplicationRunner {

    private final CardService cardService;

    public CardPositionInitializer(CardService cardService) {
        this.cardService = cardService;
    }

    @Override
    public void run(ApplicationArguments args) {
        cardService.fillMissingPositions();
    }
}
