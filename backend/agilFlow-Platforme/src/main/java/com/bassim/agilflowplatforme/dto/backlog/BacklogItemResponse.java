package com.bassim.agilflowplatforme.dto.backlog;

import com.bassim.agilflowplatforme.enums.BacklogItemType;
import com.bassim.agilflowplatforme.enums.BacklogItemStatus;

import java.time.LocalDateTime;
import java.util.UUID;

public record BacklogItemResponse(
        UUID id,
        String title,
        String description,
        BacklogItemType type,
        BacklogItemStatus status,
        Integer priority,
        Integer storyPoints,
        UUID projectId,
        String createdById,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}