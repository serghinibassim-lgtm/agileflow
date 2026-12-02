package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.user.CreateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UpdateUserRequest;
import com.bassim.agilflowplatforme.dto.user.UserResponse;
import com.bassim.agilflowplatforme.entities.User;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

public class UserMapper {

    public static User toEntity(CreateUserRequest request) {
        if (request == null) return null;
        User user = new User();
        user.setFirstname(request.firstname());
        user.setLastname(request.lastname());
        user.setEmail(request.email());
        user.setPassword(request.password());
        return user;
    }

    public static void updateEntity(User user, UpdateUserRequest request) {
        if (user == null || request == null) return;
        user.setFirstname(request.firstname());
        user.setLastname(request.lastname());
        user.setEmail(request.email());
    }

    public static UserResponse toResponse(User user) {
        if (user == null) return null;
        Set<String> roles = user.getRoles() == null ? new HashSet<>() :
                user.getRoles().stream().map(r -> r.getRole().name()).collect(java.util.stream.Collectors.toSet());
        UUID orgId = user.getOrganization() == null ? null : user.getOrganization().getId();
        return new UserResponse(user.getUser_id(), user.getFirstname(), user.getLastname(), user.getEmail(), orgId, roles, user.getProfilePhoto());
    }
}