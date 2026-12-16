package com.skillswap.dto;

import java.util.List;

import com.skillswap.entity.SkillType;

/** The "type" filter of the Explore page: search all skills, only offered ones, or only wanted ones. */
public enum SkillSearchType {
    ALL,
    OFFERED,
    WANTED;

    public List<SkillType> skillTypes() {
        return switch (this) {
            case ALL -> List.of(SkillType.OFFERED, SkillType.WANTED);
            case OFFERED -> List.of(SkillType.OFFERED);
            case WANTED -> List.of(SkillType.WANTED);
        };
    }
}
