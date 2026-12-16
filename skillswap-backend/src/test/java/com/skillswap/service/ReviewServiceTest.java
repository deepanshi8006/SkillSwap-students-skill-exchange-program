package com.skillswap.service;

import static com.skillswap.TestData.swap;
import static com.skillswap.TestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.skillswap.dto.CreateReviewRequest;
import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.Review;
import com.skillswap.entity.SwapStatus;
import com.skillswap.entity.User;
import com.skillswap.exception.ConflictException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.repository.ExchangeRequestRepository;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.UserRepository;

/** Unit tests for the review rules (no database needed). */
@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    private static final long REQUESTER_ID = 1L;
    private static final long RECEIVER_ID = 2L;
    private static final long STRANGER_ID = 3L;
    private static final long REQUEST_ID = 10L;

    @Mock
    private ExchangeRequestRepository swapRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ReviewService reviewService;

    private final User requester = user(REQUESTER_ID, "Aarav");
    private final User receiver = user(RECEIVER_ID, "Priya");

    private ExchangeRequest givenSwapWithStatus(SwapStatus status) {
        ExchangeRequest swap = swap(REQUEST_ID, requester, receiver, status);
        when(swapRepository.findDetailedById(REQUEST_ID)).thenReturn(Optional.of(swap));
        return swap;
    }

    @ParameterizedTest
    @ValueSource(longs = {REQUESTER_ID, RECEIVER_ID})
    void bothStudentsCanReviewEachOtherAfterCompletion(long reviewerId) {
        givenSwapWithStatus(SwapStatus.COMPLETED);
        when(reviewRepository.existsBySwapRequestIdAndReviewerId(REQUEST_ID, reviewerId)).thenReturn(false);
        when(reviewRepository.save(any(Review.class))).thenAnswer(call -> call.getArgument(0));

        reviewService.create(reviewerId, REQUEST_ID, new CreateReviewRequest(5, "Great"));

        ArgumentCaptor<Review> captor = ArgumentCaptor.forClass(Review.class);
        verify(reviewRepository).save(captor.capture());
        Review saved = captor.getValue();
        long expectedRevieweeId = reviewerId == REQUESTER_ID ? RECEIVER_ID : REQUESTER_ID;
        assertEquals(reviewerId, saved.getReviewer().getId().longValue());
        // The reviewee is always the OTHER student, never chosen by the caller
        assertEquals(expectedRevieweeId, saved.getReviewee().getId().longValue());
        assertEquals(5, saved.getRating().intValue());
    }

    @Test
    void blankCommentIsStoredAsNull() {
        givenSwapWithStatus(SwapStatus.COMPLETED);
        when(reviewRepository.existsBySwapRequestIdAndReviewerId(REQUEST_ID, REQUESTER_ID)).thenReturn(false);
        when(reviewRepository.save(any(Review.class))).thenAnswer(call -> call.getArgument(0));

        reviewService.create(REQUESTER_ID, REQUEST_ID, new CreateReviewRequest(4, "   "));

        ArgumentCaptor<Review> captor = ArgumentCaptor.forClass(Review.class);
        verify(reviewRepository).save(captor.capture());
        assertNull(captor.getValue().getComment());
    }

    @Test
    void cannotReviewASwapThatIsNotCompleted() {
        givenSwapWithStatus(SwapStatus.ACCEPTED);

        assertThrows(ConflictException.class,
                () -> reviewService.create(REQUESTER_ID, REQUEST_ID, new CreateReviewRequest(5, "Great")));

        verify(reviewRepository, never()).save(any());
    }

    @Test
    void strangerCannotReviewASwap() {
        givenSwapWithStatus(SwapStatus.COMPLETED);

        assertThrows(ResourceNotFoundException.class,
                () -> reviewService.create(STRANGER_ID, REQUEST_ID, new CreateReviewRequest(5, "Great")));

        verify(reviewRepository, never()).save(any());
    }

    @Test
    void cannotReviewTheSameSwapTwice() {
        givenSwapWithStatus(SwapStatus.COMPLETED);
        when(reviewRepository.existsBySwapRequestIdAndReviewerId(REQUEST_ID, REQUESTER_ID)).thenReturn(true);

        assertThrows(ConflictException.class,
                () -> reviewService.create(REQUESTER_ID, REQUEST_ID, new CreateReviewRequest(5, "Again")));

        verify(reviewRepository, never()).save(any());
    }

    @Test
    void unknownSwapIsNotFound() {
        when(swapRepository.findDetailedById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> reviewService.create(REQUESTER_ID, 99L, new CreateReviewRequest(5, "Great")));
    }
}
