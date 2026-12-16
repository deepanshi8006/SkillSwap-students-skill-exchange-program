package com.skillswap.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillswap.dto.SkillSearchType;
import com.skillswap.dto.UpdateProfileRequest;
import com.skillswap.dto.UserResponse;
import com.skillswap.service.UserService;

import jakarta.validation.Valid;

/** Endpoints about students: my profile, other profiles, and searching. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // @AuthenticationPrincipal gives us the user id that JwtAuthFilter put into the request.
    // The id comes from the signed token, NOT from the URL or body, so nobody can pretend to be someone else.
    @GetMapping("/me")
    public UserResponse getMe(@AuthenticationPrincipal Long userId) {
        return userService.getCurrentUser(userId);
    }

    @PutMapping("/me")
    public UserResponse updateMe(@AuthenticationPrincipal Long userId,
                                 @Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(userId, request);
    }

    // GET /api/users?search=python&type=OFFERED
    @GetMapping
    public List<UserResponse> search(@AuthenticationPrincipal Long userId,
                                     @RequestParam(required = false) String search,
                                     @RequestParam(defaultValue = "ALL") SkillSearchType type) {
        return userService.searchStudents(userId, search, type);
    }

    // GET /api/users/5. "/me" above is matched first because a fixed word beats a {variable}.
    @GetMapping("/{id}")
    public UserResponse getStudent(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return userService.getStudent(userId, id);
    }
}
