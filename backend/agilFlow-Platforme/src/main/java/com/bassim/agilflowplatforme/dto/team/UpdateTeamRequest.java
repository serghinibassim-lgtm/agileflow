package com.bassim.agilflowplatforme.dto.team;

import jakarta.validation.constraints.NotBlank;

public record UpdateTeamRequest(
        @NotBlank String name,
        String description
) {}