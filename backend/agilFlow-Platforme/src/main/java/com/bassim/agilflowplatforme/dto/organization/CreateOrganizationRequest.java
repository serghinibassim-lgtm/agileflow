package com.bassim.agilflowplatforme.dto.organization;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateOrganizationRequest(
        @NotBlank String name,
        String description,
        @Email String email,
        String phone,
        String address
) {}