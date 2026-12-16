package com.skillswap.exception;

import org.springframework.http.HttpStatus;

/** 400 Bad Request: the request does not make sense (e.g. an invalid status change). */
public class BadRequestException extends ApiException {

    public BadRequestException(String message) {
        super(HttpStatus.BAD_REQUEST, message);
    }
}
