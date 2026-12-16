package com.skillswap.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * The JSON the React app sends to POST /api/auth/register.
 * A "record" is a short way to write an immutable data class.
 * The annotations are checked automatically when the controller uses @Valid.
 */
public record RegisterRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name must be at most 100 characters")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 150, message = "Email must be at most 150 characters")
        String email,

        @NotBlank(message = "University is required")
        @Size(max = 150, message = "University must be at most 150 characters")
        String university,

        // BCrypt only uses the first 72 bytes of a password, so we cap it at 72
        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters")
        String password) {
}
