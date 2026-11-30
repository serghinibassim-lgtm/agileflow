package com.bassim.agilflowplatforme.dto.sprint;

import com.bassim.agilflowplatforme.enums.SprintStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record SprintResponse(
        UUID id,
        String name,
        String goal,
        LocalDate startDate,
        LocalDate endDate,
        SprintStatus status,
        UUID projectId,
        UUID teamId,
        String teamName,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}