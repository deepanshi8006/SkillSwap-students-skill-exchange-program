package com.skillswap.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillswap.dto.AddSkillRequest;
import com.skillswap.dto.SkillResponse;
import com.skillswap.dto.UserResponse;
import com.skillswap.entity.Skill;
import com.skillswap.entity.SkillType;
import com.skillswap.entity.User;
import com.skillswap.entity.UserSkill;
import com.skillswap.exception.ConflictException;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.mapper.UserMapper;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.UserRepository;
import com.skillswap.repository.UserSkillRepository;

/** Business rules for the skills catalogue and for each student's skill lists. */
@Service
public class SkillService {

    private static final String DEFAULT_CATEGORY = "Other";

    private final SkillRepository skillRepository;
    private final UserSkillRepository userSkillRepository;
    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public SkillService(SkillRepository skillRepository, UserSkillRepository userSkillRepository,
                        UserRepository userRepository, UserMapper userMapper) {
        this.skillRepository = skillRepository;
        this.userSkillRepository = userSkillRepository;
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> getAllSkills() {
        return skillRepository.findAllByOrderByNameAsc().stream()
                .map(skill -> new SkillResponse(skill.getId(), skill.getName(), skill.getCategory(), null))
                .toList();
    }

    /**
     * Adds a skill to the logged-in student's "offered" or "wanted" list.
     * If a skill with that name exists (ignoring upper/lower case) it is reused,
     * otherwise a new skill is created.
     */
    @Transactional
    public UserResponse addSkillToUser(Long userId, AddSkillRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Skill skill = findOrCreateSkill(request.skillName(), request.category());

        userSkillRepository.findByUserIdAndSkillId(userId, skill.getId()).ifPresent(existing -> {
            if (existing.getType() == request.type()) {
                throw new ConflictException("You have already added this skill to that list");
            }
            throw new ConflictException("This skill is already in your other list. Remove it there first.");
        });

        userSkillRepository.save(new UserSkill(user, skill, request.type(), request.level()));
        return userMapper.toOwnResponse(user);
    }

    @Transactional
    public UserResponse removeSkillFromUser(Long userId, Long skillId, SkillType type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        UserSkill userSkill = userSkillRepository.findByUserIdAndSkillIdAndType(userId, skillId, type)
                .orElseThrow(() -> new ResourceNotFoundException("That skill is not in your list"));

        userSkillRepository.delete(userSkill);
        return userMapper.toOwnResponse(user);
    }

    // Duplicate prevention: "  python ", "PYTHON" and "Python" all find the same skill
    private Skill findOrCreateSkill(String rawName, String rawCategory) {
        String name = collapseSpaces(rawName);
        return skillRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> skillRepository.save(new Skill(name, resolveCategory(rawCategory))));
    }

    // If the category already exists in a different casing ("music" vs "Music"), reuse the existing one
    private String resolveCategory(String rawCategory) {
        String category = rawCategory == null || rawCategory.isBlank()
                ? DEFAULT_CATEGORY
                : collapseSpaces(rawCategory);

        return skillRepository.findDistinctCategories().stream()
                .filter(existing -> existing.equalsIgnoreCase(category))
                .findFirst()
                .orElse(category);
    }

    private String collapseSpaces(String value) {
        return value.trim().replaceAll("\\s+", " ");
    }
}
