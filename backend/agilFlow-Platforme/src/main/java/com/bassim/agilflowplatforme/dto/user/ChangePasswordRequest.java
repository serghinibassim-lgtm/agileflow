package com.bassim.agilflowplatforme.dto.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        String oldPassword,
        @NotBlank @Size(min = 4) String newPassword
) {}
