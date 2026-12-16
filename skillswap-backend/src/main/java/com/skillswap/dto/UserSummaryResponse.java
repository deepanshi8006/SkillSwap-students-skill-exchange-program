package com.skillswap.dto;

import com.skillswap.entity.User;

/** A short reference to a student: { id, name, university }. Never includes email. */
public record UserSummaryResponse(Long id, String name, String university) {

    public static UserSummaryResponse from(User user) {
        return new UserSummaryResponse(user.getId(), user.getName(), user.getUniversity());
    }
}
