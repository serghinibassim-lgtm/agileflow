package com.bassim.agilflowplatforme.dto.task;

import com.bassim.agilflowplatforme.enums.TaskPriority;
import com.bassim.agilflowplatforme.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record CreateTaskRequest(
        @NotBlank String title,
        String description,
        @NotNull TaskStatus status,
        @NotNull TaskPriority priority,
        LocalDate dueDate,
        @NotNull UUID sprintBacklogItemId,
        String assignedToId,
        String createdById
) {}