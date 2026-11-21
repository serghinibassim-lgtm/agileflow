package com.bassim.agilflowplatforme.dto.task;

import com.bassim.agilflowplatforme.enums.TaskPriority;
import com.bassim.agilflowplatforme.enums.TaskStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public record TaskResponse(
        UUID id,
        String title,
        String description,
        TaskStatus status,
        TaskPriority priority,
        LocalDate dueDate,
        UUID sprintBacklogItemId,
        String assignedToId,
        String createdById,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}