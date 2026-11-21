package com.bassim.agilflowplatforme.dto.sprintbacklog;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddSprintBacklogItemRequest(
        @NotNull UUID sprintId,
        @NotNull UUID backlogItemId,
        @NotNull Integer plannedStoryPoints,
        String notes
) {}