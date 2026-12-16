package com.skillswap.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * The "join table" row that links ONE student to ONE skill (many-to-many relationship).
 * It also stores whether the student offers or wants the skill, and their level.
 * The unique constraint means a student can list a given skill only once, either as
 * OFFERED or as WANTED, never both.
 */
@Entity
@Table(name = "user_skills",
        uniqueConstraints = @UniqueConstraint(name = "uk_user_skill", columnNames = {"user_id", "skill_id"}))
public class UserSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // LAZY = do not load the full User/Skill until we actually need it
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "skill_id", nullable = false)
    private Skill skill;

    // STRING stores the word ("OFFERED") instead of a number, which is safer if the enum changes
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SkillType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SkillLevel level;

    protected UserSkill() {
    }

    public UserSkill(User user, Skill skill, SkillType type, SkillLevel level) {
        this.user = user;
        this.skill = skill;
        this.type = type;
        this.level = level;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Skill getSkill() { return skill; }
    public SkillType getType() { return type; }
    public SkillLevel getLevel() { return level; }
}
