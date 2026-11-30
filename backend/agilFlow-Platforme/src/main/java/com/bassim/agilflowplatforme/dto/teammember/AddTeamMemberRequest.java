package com.bassim.agilflowplatforme.dto.teammember;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddTeamMemberRequest(
        @NotBlank String userId,
        @NotNull UUID teamId,
        String responsibility
) {}