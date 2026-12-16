package com.skillswap.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.skillswap.dto.CreateReviewRequest;
import com.skillswap.dto.ReviewResponse;
import com.skillswap.service.ReviewService;

import jakarta.validation.Valid;

/** POST /api/swaps/{id}/reviews and GET /api/users/{id}/reviews. */
@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/api/swaps/{id}/reviews")
    public ResponseEntity<ReviewResponse> create(@AuthenticationPrincipal Long userId,
                                                 @PathVariable Long id,
                                                 @Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewService.create(userId, id, request));
    }

    @GetMapping("/api/users/{id}/reviews")
    public List<ReviewResponse> reviewsAbout(@PathVariable Long id) {
        return reviewService.getReviewsAbout(id);
    }
}
