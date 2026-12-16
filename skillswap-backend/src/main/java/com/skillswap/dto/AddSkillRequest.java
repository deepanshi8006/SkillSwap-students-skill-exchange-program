package com.skillswap.dto;

import com.skillswap.entity.SkillLevel;
import com.skillswap.entity.SkillType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The JSON the React app sends to POST /api/users/me/skills. */
public record AddSkillRequest(
        @NotBlank(message = "Skill name is required")
        @Size(max = 50, message = "Skill name must be at most 50 characters")
        String skillName,

        // Only used when the skill does not exist yet. Blank means "Other".
        @Size(max = 50, message = "Category must be at most 50 characters")
        String category,

        @NotNull(message = "Choose whether you can teach or want to learn this skill")
        SkillType type,

        @NotNull(message = "Choose your level")
        SkillLevel level) {
}
