package com.bassim.agilflowplatforme.dto.task;

import com.bassim.agilflowplatforme.enums.TaskPriority;
import com.bassim.agilflowplatforme.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record UpdateTaskRequest(
        @NotBlank String title,
        String description,
        @NotNull TaskStatus status,
        @NotNull TaskPriority priority,
        LocalDate dueDate,
        String assignedToId
) {}