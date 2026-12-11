package com.taskmanagement.backend.card;

public class InvalidReorderException extends RuntimeException {

    public InvalidReorderException(String message) {
        super(message);
    }
}
