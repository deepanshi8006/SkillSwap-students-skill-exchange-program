package com.skillswap;

import org.springframework.test.util.ReflectionTestUtils;

import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.Skill;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;

/** Small helpers that build entities for tests (the database normally assigns the ids). */
public final class TestData {

    private TestData() {
    }

    public static User user(long id, String name) {
        User user = new User();
        user.setName(name);
        user.setEmail(name.toLowerCase() + "@test.edu");
        user.setUniversity("Test University");
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    public static Skill skill(long id, String name) {
        Skill skill = new Skill(name, "Test");
        ReflectionTestUtils.setField(skill, "id", id);
        return skill;
    }

    public static ExchangeRequest swap(long id, User requester, User receiver, SwapStatus status) {
        ExchangeRequest swap = new ExchangeRequest(requester, receiver, skill(5L, "Python"), skill(6L, "Guitar"), "Hello");
        ReflectionTestUtils.setField(swap, "id", id);
        swap.setStatus(status);
        return swap;
    }
}
