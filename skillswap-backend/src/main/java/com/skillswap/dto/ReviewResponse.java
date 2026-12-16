package com.skillswap.dto;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonInclude;

/** A review as the React app expects it. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ReviewResponse(
        Long id,
        int rating,
        String comment,
        Instant createdAt,
        UserSummaryResponse reviewer) {
}
