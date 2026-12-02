package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.user.CreateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UpdateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UpdateProfileRequest;
import com.bassim.agilflowplatforme.dto.user.ChangePasswordRequest;
import com.bassim.agilflowplatforme.dto.user.UserResponse;
import com.bassim.agilflowplatforme.services.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

        @GetMapping("/users/me")
    public UserResponse getCurrentUser() {
        return userService.getCurrentUserResponse();
    }

@GetMapping("/users")
    public List<UserResponse> displayUsers() {
        return userService.findAll();
    }

    @GetMapping("/users/{id}")
    public UserResponse getUser(@PathVariable String id) {
        return userService.findById(id);
    }

    @PostMapping("/users")
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return userService.create(request);
    }

    @PutMapping("/users/{id}")
    public UserResponse updateUser(@PathVariable String id, @Valid @RequestBody UpdateUserRequest request) {
        return userService.update(id, request);
    }

    @PutMapping("/users/{id}/profile")
    public UserResponse updateProfile(@PathVariable String id, @Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(id, request);
    }

    @PutMapping("/users/{id}/password")
    public void changePassword(@PathVariable String id, @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(id, request);
    }

    @DeleteMapping("/users/{id}")
    public void deleteUser(@PathVariable String id) {
        userService.deleteById(id);
    }



}