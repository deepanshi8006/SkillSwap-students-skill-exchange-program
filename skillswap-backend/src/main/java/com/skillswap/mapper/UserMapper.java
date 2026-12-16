package com.skillswap.mapper;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.skillswap.dto.SkillResponse;
import com.skillswap.dto.UserResponse;
import com.skillswap.entity.SkillType;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.entity.UserSkill;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.UserSkillRepository;

/**
 * Converts the database entity (User) into the JSON-friendly UserResponse.
 * This is the ONE place that decides what the outside world may see about a student.
 * Call it from inside a service method (it reads from the database).
 */
@Component
public class UserMapper {

    /** Numbers shown on a profile. */
    private record Stats(double rating, int reviewCount, int swapsCompleted) {
        static final Stats EMPTY = new Stats(0.0, 0, 0);
    }

    private final UserSkillRepository userSkillRepository;
    private final ExchangeRequestRepository exchangeRequestRepository;
    private final ReviewRepository reviewRepository;

    public UserMapper(UserSkillRepository userSkillRepository,
                      ExchangeRequestRepository exchangeRequestRepository,
                      ReviewRepository reviewRepository) {
        this.userSkillRepository = userSkillRepository;
        this.exchangeRequestRepository = exchangeRequestRepository;
        this.reviewRepository = reviewRepository;
    }

    /** The logged-in student's own profile (includes the email). */
    public UserResponse toOwnResponse(User user) {
        return build(user, userSkillRepository.findAllWithSkillByUserId(user.getId()), true,
                loadStats(List.of(user.getId())).getOrDefault(user.getId(), Stats.EMPTY));
    }

    /** Someone else's profile (no email). */
    public UserResponse toPublicResponse(User user) {
        return build(user, userSkillRepository.findAllWithSkillByUserId(user.getId()), false,
                loadStats(List.of(user.getId())).getOrDefault(user.getId(), Stats.EMPTY));
    }

    /** Many profiles at once, using ONE query for all their skills and one per kind of statistic. */
    public List<UserResponse> toPublicResponses(List<User> users) {
        if (users.isEmpty()) {
            return List.of();
        }
        List<Long> ids = users.stream().map(User::getId).toList();
        Map<Long, List<UserSkill>> skillsByUser = userSkillRepository.findAllWithSkillByUserIdIn(ids)
                .stream()
                .collect(Collectors.groupingBy(userSkill -> userSkill.getUser().getId()));
        Map<Long, Stats> stats = loadStats(ids);

        return users.stream()
                .map(user -> build(user,
                        skillsByUser.getOrDefault(user.getId(), List.of()),
                        false,
                        stats.getOrDefault(user.getId(), Stats.EMPTY)))
                .toList();
    }

    private Map<Long, Stats> loadStats(Collection<Long> userIds) {
        // Completed swaps = swaps the student sent + swaps the student received
        Map<Long, Integer> swaps = new HashMap<>();
        for (Object[] row : exchangeRequestRepository.countByRequester(SwapStatus.COMPLETED, userIds)) {
            swaps.merge(((Number) row[0]).longValue(), ((Number) row[1]).intValue(), Integer::sum);
        }
        for (Object[] row : exchangeRequestRepository.countByReceiver(SwapStatus.COMPLETED, userIds)) {
            swaps.merge(((Number) row[0]).longValue(), ((Number) row[1]).intValue(), Integer::sum);
        }

        Map<Long, Stats> result = new HashMap<>();
        for (Object[] row : reviewRepository.aggregateByReviewee(userIds)) {
            long userId = ((Number) row[0]).longValue();
            int count = ((Number) row[1]).intValue();
            double average = Math.round(((Number) row[2]).doubleValue() * 10.0) / 10.0; // one decimal
            result.put(userId, new Stats(average, count, swaps.getOrDefault(userId, 0)));
        }
        for (Map.Entry<Long, Integer> entry : swaps.entrySet()) {
            result.putIfAbsent(entry.getKey(), new Stats(0.0, 0, entry.getValue()));
        }
        return result;
    }

    private UserResponse build(User user, List<UserSkill> userSkills, boolean includeEmail, Stats stats) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                includeEmail ? user.getEmail() : null,
                user.getUniversity(),
                user.getMajor(),
                user.getYear(),
                user.getBio(),
                stats.rating(),
                stats.reviewCount(),
                stats.swapsCompleted(),
                user.getCreatedAt(),
                toSkillResponses(userSkills, SkillType.OFFERED),
                toSkillResponses(userSkills, SkillType.WANTED));
    }

    private List<SkillResponse> toSkillResponses(List<UserSkill> userSkills, SkillType type) {
        return userSkills.stream()
                .filter(userSkill -> userSkill.getType() == type)
                .map(userSkill -> new SkillResponse(
                        userSkill.getSkill().getId(),
                        userSkill.getSkill().getName(),
                        userSkill.getSkill().getCategory(),
                        userSkill.getLevel().name()))
                .toList();
    }
}
