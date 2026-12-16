package com.skillswap.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * A skill as the React app expects it: { id, name, category } and, when it is attached to a
 * student, also "level". Fields that are null are left out of the JSON.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record SkillResponse(Long id, String name, String category, String level) {
}
