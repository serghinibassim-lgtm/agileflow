package com.bassim.agilflowplatforme.dto.user;

import java.util.Set;
import java.util.UUID;

public record UserResponse(
        String userId,
        String firstname,
        String lastname,
        String email,
        UUID organizationId,
        Set<String> roles,
        String profilePhoto
) {}