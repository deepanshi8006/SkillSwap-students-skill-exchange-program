package com.skillswap.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.skillswap.entity.Skill;

public interface SkillRepository extends JpaRepository<Skill, Long> {

    // "IgnoreCase" makes the match ignore upper/lower case: "python" finds "Python"
    Optional<Skill> findByNameIgnoreCase(String name);

    List<Skill> findAllByOrderByNameAsc();

    @Query("select distinct s.category from Skill s")
    List<String> findDistinctCategories();
}
