package com.skillswap.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.skillswap.entity.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsBySwapRequestIdAndReviewerId(Long swapRequestId, Long reviewerId);

    // Reviews ABOUT a student, newest first, with the author loaded
    @Query("select r from Review r join fetch r.reviewer where r.reviewee.id = :userId order by r.createdAt desc")
    List<Review> findByRevieweeWithReviewer(@Param("userId") Long userId);

    // Rows of [userId, number of reviews, average rating]
    @Query("select r.reviewee.id, count(r), avg(r.rating) from Review r "
            + "where r.reviewee.id in :userIds group by r.reviewee.id")
    List<Object[]> aggregateByReviewee(@Param("userIds") Collection<Long> userIds);

    // Which of these swaps has this student already reviewed?
    @Query("select r.swapRequest.id from Review r "
            + "where r.reviewer.id = :reviewerId and r.swapRequest.id in :requestIds")
    List<Long> findReviewedRequestIds(@Param("reviewerId") Long reviewerId,
                                      @Param("requestIds") Collection<Long> requestIds);
}
