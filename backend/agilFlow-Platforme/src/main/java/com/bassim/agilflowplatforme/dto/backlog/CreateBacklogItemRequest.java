package com.bassim.agilflowplatforme.dto.backlog;

import com.bassim.agilflowplatforme.enums.BacklogItemType;
import com.bassim.agilflowplatforme.enums.BacklogItemStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateBacklogItemRequest(
        @NotBlank String title,
        String description,
        @NotNull BacklogItemType type,
        @NotNull BacklogItemStatus status,
        Integer priority,
        Integer storyPoints,
        @NotNull UUID projectId,
        String createdById
) {}