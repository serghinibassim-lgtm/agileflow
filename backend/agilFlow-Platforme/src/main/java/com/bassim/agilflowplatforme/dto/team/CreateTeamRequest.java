package com.bassim.agilflowplatforme.dto.team;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateTeamRequest(
        @NotBlank String name,
        String description,
        @NotNull UUID organizationId
) {}