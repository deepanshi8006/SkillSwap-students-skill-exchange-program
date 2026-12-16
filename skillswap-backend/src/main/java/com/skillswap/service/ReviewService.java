package com.skillswap.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillswap.dto.CreateReviewRequest;
import com.skillswap.dto.ReviewResponse;
import com.skillswap.dto.UserSummaryResponse;
import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.Review;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.exception.ConflictException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.UserRepository;

/** Rules for reviews: only the two students of a COMPLETED swap, each reviewing the other, once. */
@Service
public class ReviewService {

    private final ExchangeRequestRepository swapRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ReviewService(ExchangeRequestRepository swapRepository, ReviewRepository reviewRepository,
                         UserRepository userRepository) {
        this.swapRepository = swapRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewResponse create(Long reviewerId, Long requestId, CreateReviewRequest request) {
        ExchangeRequest swap = swapRepository.findDetailedById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        boolean isRequester = swap.getRequester().getId().equals(reviewerId);
        boolean isReceiver = swap.getReceiver().getId().equals(reviewerId);

        // Only the two students in the swap may review it (strangers just get "not found")
        if (!isRequester && !isReceiver) {
            throw new ResourceNotFoundException("Request not found");
        }
        if (swap.getStatus() != SwapStatus.COMPLETED) {
            throw new ConflictException("You can review a swap only after it is completed.");
        }
        if (reviewRepository.existsBySwapRequestIdAndReviewerId(requestId, reviewerId)) {
            throw new ConflictException("You have already reviewed this swap.");
        }

        // The reviewee is always the OTHER student; it cannot be chosen by the caller
        User reviewer = isRequester ? swap.getRequester() : swap.getReceiver();
        User reviewee = isRequester ? swap.getReceiver() : swap.getRequester();

        String comment = request.comment() == null || request.comment().isBlank()
                ? null
                : request.comment().trim();

        Review saved = reviewRepository.save(new Review(swap, reviewer, reviewee, request.rating(), comment));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsAbout(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("Student not found");
        }
        return reviewRepository.findByRevieweeWithReviewer(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    private ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
                review.getId(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt(),
                UserSummaryResponse.from(review.getReviewer()));
    }
}
