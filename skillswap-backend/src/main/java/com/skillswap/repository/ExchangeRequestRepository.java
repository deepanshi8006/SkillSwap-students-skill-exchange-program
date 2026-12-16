package com.skillswap.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.skillswap.entity.ExchangeRequest;
import com.skillswap.entity.SwapStatus;

public interface ExchangeRequestRepository extends JpaRepository<ExchangeRequest, Long> {

    // "join fetch" loads the people and skills in the same query, so building the response
    // does not trigger many extra queries.
    @Query("""
            select r from ExchangeRequest r
            join fetch r.requester join fetch r.receiver
            join fetch r.offeredSkill join fetch r.requestedSkill
            where r.receiver.id = :userId
            order by r.createdAt desc
            """)
    List<ExchangeRequest> findIncoming(@Param("userId") Long userId);

    @Query("""
            select r from ExchangeRequest r
            join fetch r.requester join fetch r.receiver
            join fetch r.offeredSkill join fetch r.requestedSkill
            where r.requester.id = :userId
            order by r.createdAt desc
            """)
    List<ExchangeRequest> findOutgoing(@Param("userId") Long userId);

    @Query("""
            select r from ExchangeRequest r
            join fetch r.requester join fetch r.receiver
            join fetch r.offeredSkill join fetch r.requestedSkill
            where r.id = :id
            """)
    Optional<ExchangeRequest> findDetailedById(@Param("id") Long id);

    boolean existsByRequesterIdAndReceiverIdAndOfferedSkillIdAndRequestedSkillIdAndStatus(
            Long requesterId, Long receiverId, Long offeredSkillId, Long requestedSkillId, SwapStatus status);

    // Rows of [userId, count]: how many swaps with this status each student SENT
    @Query("select r.requester.id, count(r) from ExchangeRequest r "
            + "where r.status = :status and r.requester.id in :userIds group by r.requester.id")
    List<Object[]> countByRequester(@Param("status") SwapStatus status, @Param("userIds") Collection<Long> userIds);

    // Rows of [userId, count]: how many swaps with this status each student RECEIVED
    @Query("select r.receiver.id, count(r) from ExchangeRequest r "
            + "where r.status = :status and r.receiver.id in :userIds group by r.receiver.id")
    List<Object[]> countByReceiver(@Param("status") SwapStatus status, @Param("userIds") Collection<Long> userIds);
}
