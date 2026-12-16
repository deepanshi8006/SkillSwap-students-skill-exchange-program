package com.skillswap.exception;

import org.springframework.http.HttpStatus;

/**
 * Base class for errors WE throw on purpose (wrong password, not found, not allowed...).
 * Each one carries the HTTP status to answer with. GlobalExceptionHandler turns it into JSON.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
