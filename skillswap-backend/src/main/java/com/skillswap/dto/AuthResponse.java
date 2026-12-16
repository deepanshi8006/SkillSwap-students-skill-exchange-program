package com.skillswap.dto;

/** What register and login return: the JWT token plus the student's profile. */
public record AuthResponse(String token, UserResponse user) {
}
