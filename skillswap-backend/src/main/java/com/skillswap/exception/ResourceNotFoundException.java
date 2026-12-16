package com.skillswap.exception;

import org.springframework.http.HttpStatus;

/** 404 Not Found: the student, skill or request does not exist. */
public class ResourceNotFoundException extends ApiException {

    public ResourceNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, message);
    }
}
