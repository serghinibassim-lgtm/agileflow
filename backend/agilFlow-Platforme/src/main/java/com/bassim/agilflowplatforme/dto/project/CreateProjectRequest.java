package com.bassim.agilflowplatforme.dto.project;

import com.bassim.agilflowplatforme.enums.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record CreateProjectRequest(
        @NotBlank String name,
        String description,
        @NotNull LocalDate startDate,
        LocalDate endDate,
        @NotNull ProjectStatus status,
        @NotNull UUID organizationId,
        String productOwnerId,
        List<UUID> teamIds
) {}