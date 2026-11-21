package com.bassim.agilflowplatforme.dto.sprintbacklog;

import java.util.UUID;

public record SprintBacklogItemResponse(
        UUID id,
        UUID sprintId,
        UUID backlogItemId,
        Integer plannedStoryPoints,
        String notes
) {}