package com.bassim.agilflowplatforme.dto.sprint;

import com.bassim.agilflowplatforme.enums.SprintStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record CreateSprintRequest(
        @NotBlank String name,
        String goal,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @NotNull SprintStatus status,
        @NotNull UUID projectId,
        UUID teamId
) {}