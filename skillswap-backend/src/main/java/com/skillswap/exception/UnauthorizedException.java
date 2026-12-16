package com.skillswap.exception;

import org.springframework.http.HttpStatus;

/** 401 Unauthorized: not logged in or wrong credentials. */
public class UnauthorizedException extends ApiException {

    public UnauthorizedException(String message) {
        super(HttpStatus.UNAUTHORIZED, message);
    }
}
