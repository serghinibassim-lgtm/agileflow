package com.bassim.agilflowplatforme.dto.projectmember;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddProjectMemberRequest(
        @NotBlank String userId,
        @NotNull UUID projectId,
        @NotBlank String roleId
) {}