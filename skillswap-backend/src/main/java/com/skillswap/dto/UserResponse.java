package com.skillswap.dto;

import java.time.Instant;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * The JSON we send back about a student.
 * IMPORTANT: this class has NO password field. We never return the User entity directly,
 * so the password hash cannot leak by accident.
 * "email" is only filled in for your OWN profile; for other students it is null and
 * therefore left out of the JSON (contact details are shared only after a swap is accepted).
 * Built by UserMapper.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record UserResponse(
        Long id,
        String name,
        String email,
        String university,
        String major,
        Integer year,
        String bio,
        double rating,
        int reviewCount,
        int swapsCompleted,
        Instant createdAt,
        List<SkillResponse> offeredSkills,
        List<SkillResponse> wantedSkills) {
}
