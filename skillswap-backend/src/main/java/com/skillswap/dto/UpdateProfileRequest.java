package com.skillswap.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** The JSON the React app sends to PUT /api/users/me. */
public record UpdateProfileRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 100, message = "Name must be at most 100 characters")
        String name,

        @NotBlank(message = "University is required")
        @Size(max = 150, message = "University must be at most 150 characters")
        String university,

        @Size(max = 150, message = "Major must be at most 150 characters")
        String major,

        @Min(value = 1, message = "Year must be between 1 and 8")
        @Max(value = 8, message = "Year must be between 1 and 8")
        Integer year,

        @Size(max = 500, message = "Bio must be at most 500 characters")
        String bio) {
}
