package com.skillswap.mapper;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.skillswap.dto.SkillResponse;
import com.skillswap.dto.SwapRequestResponse;
import com.skillswap.dto.UserSummaryResponse;
import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.SwapStatus;
import com.skillswap.repository.ReviewRepository;

/** Converts ExchangeRequest entities into the JSON the React app expects, from the viewer's point of view. */
@Component
public class SwapMapper {

    private final ReviewRepository reviewRepository;

    public SwapMapper(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public SwapRequestResponse toResponse(ExchangeRequest request, Long viewerId, boolean reviewedByMe) {
        boolean viewerIsRequester = request.getRequester().getId().equals(viewerId);
        boolean contactVisible = request.getStatus() == SwapStatus.ACCEPTED
                || request.getStatus() == SwapStatus.COMPLETED;

        // The other student's email is shared only after the swap was accepted
        String contactEmail = contactVisible
                ? (viewerIsRequester ? request.getReceiver().getEmail() : request.getRequester().getEmail())
                : null;

        return new SwapRequestResponse(
                request.getId(),
                UserSummaryResponse.from(request.getRequester()),
                UserSummaryResponse.from(request.getReceiver()),
                new SkillResponse(request.getOfferedSkill().getId(), request.getOfferedSkill().getName(), null, null),
                new SkillResponse(request.getRequestedSkill().getId(), request.getRequestedSkill().getName(), null, null),
                request.getMessage(),
                request.getStatus().name(),
                request.getCreatedAt(),
                request.getUpdatedAt(),
                contactEmail,
                reviewedByMe);
    }

    /** A whole list at once. One extra query finds which completed swaps the viewer already reviewed. */
    public List<SwapRequestResponse> toResponses(List<ExchangeRequest> requests, Long viewerId) {
        List<Long> completedIds = requests.stream()
                .filter(request -> request.getStatus() == SwapStatus.COMPLETED)
                .map(ExchangeRequest::getId)
                .toList();

        Set<Long> reviewed = completedIds.isEmpty()
                ? Set.of()
                : new HashSet<>(reviewRepository.findReviewedRequestIds(viewerId, completedIds));

        return requests.stream()
                .map(request -> toResponse(request, viewerId, reviewed.contains(request.getId())))
                .toList();
    }
}
