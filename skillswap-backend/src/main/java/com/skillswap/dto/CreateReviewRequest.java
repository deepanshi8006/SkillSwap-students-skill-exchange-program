package com.skillswap.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The JSON the React app sends to POST /api/swaps/{id}/reviews. */
public record CreateReviewRequest(
        @NotNull(message = "Choose a rating from 1 to 5")
        @Min(value = 1, message = "Rating must be between 1 and 5")
        @Max(value = 5, message = "Rating must be between 1 and 5")
        Integer rating,

        @Size(max = 500, message = "Comment must be at most 500 characters")
        String comment) {
}
