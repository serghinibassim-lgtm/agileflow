package com.bassim.agilflowplatforme.dto.project;

import com.bassim.agilflowplatforme.enums.ProjectStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record ProjectResponse(
        UUID id,
        String name,
        String description,
        LocalDate startDate,
        LocalDate endDate,
        ProjectStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        UUID organizationId,
        String productOwnerId,
        String productOwnerName,
        List<UUID> teamIds,
        List<String> teamNames,
        boolean archived
) {}