package com.skillswap.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillswap.dto.AddSkillRequest;
import com.skillswap.dto.UserResponse;
import com.skillswap.entity.SkillType;
import com.skillswap.service.SkillService;

import jakarta.validation.Valid;

/** Manage MY skill lists. Both endpoints return my updated profile. */
@RestController
@RequestMapping("/api/users/me/skills")
public class UserSkillController {

    private final SkillService skillService;

    public UserSkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @PostMapping
    public ResponseEntity<UserResponse> addSkill(@AuthenticationPrincipal Long userId,
                                                 @Valid @RequestBody AddSkillRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(skillService.addSkillToUser(userId, request));
    }

    // DELETE /api/users/me/skills/3?type=OFFERED
    @DeleteMapping("/{skillId}")
    public UserResponse removeSkill(@AuthenticationPrincipal Long userId,
                                    @PathVariable Long skillId,
                                    @RequestParam SkillType type) {
        return skillService.removeSkillFromUser(userId, skillId, type);
    }
}
