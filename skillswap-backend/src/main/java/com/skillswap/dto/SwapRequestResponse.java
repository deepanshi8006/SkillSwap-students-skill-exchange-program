package com.skillswap.dto;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * An exchange request as the React app expects it.
 * contactEmail is the OTHER student's email and only appears once the swap is accepted.
 * reviewedByMe tells the app whether to show a "Leave a review" button.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record SwapRequestResponse(
        Long id,
        UserSummaryResponse requester,
        UserSummaryResponse receiver,
        SkillResponse offeredSkill,
        SkillResponse requestedSkill,
        String message,
        String status,
        Instant createdAt,
        Instant updatedAt,
        String contactEmail,
        boolean reviewedByMe) {
}
