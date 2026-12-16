package com.skillswap.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.skillswap.entity.SkillType;
import com.skillswap.entity.UserSkill;

public interface UserSkillRepository extends JpaRepository<UserSkill, Long> {

    // "join fetch" loads the Skill in the same SQL query (avoids one extra query per row)
    @Query("select us from UserSkill us join fetch us.skill s where us.user.id = :userId order by s.name")
    List<UserSkill> findAllWithSkillByUserId(@Param("userId") Long userId);

    // Same, for many students at once (used by search results)
    @Query("select us from UserSkill us join fetch us.skill s join fetch us.user u "
            + "where u.id in :userIds order by s.name")
    List<UserSkill> findAllWithSkillByUserIdIn(@Param("userIds") Collection<Long> userIds);

    Optional<UserSkill> findByUserIdAndSkillId(Long userId, Long skillId);

    Optional<UserSkill> findByUserIdAndSkillIdAndType(Long userId, Long skillId, SkillType type);
}
