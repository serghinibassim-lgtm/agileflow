package com.bassim.agilflowplatforme.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank String firstname,
        @NotBlank String lastname,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 4) String password,
        @NotBlank String organizationName,
        String organizationDescription,
        String organizationEmail,
        String organizationPhone,
        String organizationAddress
) {}