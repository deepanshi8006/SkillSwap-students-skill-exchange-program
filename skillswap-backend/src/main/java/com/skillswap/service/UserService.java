package com.skillswap.service;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillswap.dto.SkillSearchType;
import com.skillswap.dto.UpdateProfileRequest;
import com.skillswap.dto.UserResponse;
import com.skillswap.entity.User;
import com.skillswap.exception.ResourceNotFoundException;
import com.skillswap.mapper.UserMapper;
import com.skillswap.repository.UserRepository;

/** Business rules for student profiles and for searching students. */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserService(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        return userMapper.toOwnResponse(findUser(userId));
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUser(userId);
        user.setName(request.name().trim());
        user.setUniversity(request.university().trim());
        user.setMajor(blankToNull(request.major()));
        user.setYear(request.year());
        user.setBio(blankToNull(request.bio()));
        return userMapper.toOwnResponse(userRepository.save(user));
    }

    /** Another student's public profile (or my own, with email, if the id is mine). */
    @Transactional(readOnly = true)
    public UserResponse getStudent(Long requesterId, Long studentId) {
        User user = findUser(studentId);
        return requesterId.equals(studentId)
                ? userMapper.toOwnResponse(user)
                : userMapper.toPublicResponse(user);
    }

    /**
     * Search other students by name, skill name or skill category.
     * An empty search returns everyone (except me).
     */
    @Transactional(readOnly = true)
    public List<UserResponse> searchStudents(Long requesterId, String search, SkillSearchType type) {
        String term = search == null ? "" : search.trim();

        List<User> students = term.isEmpty()
                ? userRepository.findByIdNotOrderByNameAsc(requesterId)
                : userRepository.search(requesterId, toLikePattern(term), type.skillTypes());

        return userMapper.toPublicResponses(students);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    // "50%" must search for a literal percent sign, so we escape LIKE's special characters with '!'
    private String toLikePattern(String term) {
        String escaped = term.toLowerCase(Locale.ROOT)
                .replace("!", "!!")
                .replace("%", "!%")
                .replace("_", "!_");
        return "%" + escaped + "%";
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
