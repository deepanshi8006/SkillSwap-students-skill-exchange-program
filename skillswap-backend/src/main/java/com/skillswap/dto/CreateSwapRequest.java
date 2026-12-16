package com.skillswap.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The JSON the React app sends to POST /api/swaps. */
public record CreateSwapRequest(
        @NotNull(message = "Choose a student to send the request to")
        Long receiverId,

        @NotNull(message = "Choose a skill you will teach")
        Long offeredSkillId,

        @NotNull(message = "Choose a skill you want to learn")
        Long requestedSkillId,

        @NotBlank(message = "Add a short message")
        @Size(max = 500, message = "Message must be at most 500 characters")
        String message) {
}
