package com.skillswap.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.skillswap.entity.SkillType;
import com.skillswap.entity.User;

/**
 * A repository is an interface that talks to the database for us.
 * Spring builds simple methods just from their NAMES (findByEmail -> WHERE email = ?).
 * For more complex questions we write the query ourselves with @Query (JPQL: SQL written
 * in terms of our Java classes instead of table names).
 */
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // Everyone except me, sorted by name (used when the search box is empty)
    List<User> findByIdNotOrderByNameAsc(Long excludeId);

    /**
     * Students (other than me) whose NAME matches, or who have a skill of one of the given
     * types whose name or category matches. "pattern" looks like %python% (lowercase).
     * escape '!' lets us search for a literal % or _ safely.
     */
    @Query("""
            select u from User u
            where u.id <> :excludeId
              and (
                lower(u.name) like :pattern escape '!'
                or exists (
                    select us.id from UserSkill us
                    where us.user = u
                      and us.type in :types
                      and (lower(us.skill.name) like :pattern escape '!'
                           or lower(us.skill.category) like :pattern escape '!')
                )
              )
            order by u.name
            """)
    List<User> search(@Param("excludeId") Long excludeId,
                      @Param("pattern") String pattern,
                      @Param("types") List<SkillType> types);
}
