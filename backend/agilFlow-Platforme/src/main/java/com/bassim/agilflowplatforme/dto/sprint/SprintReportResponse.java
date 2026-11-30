package com.bassim.agilflowplatforme.dto.sprint;

import java.time.LocalDate;
import java.util.UUID;

public record SprintReportResponse(
        UUID sprintId,
        String sprintName,
        String goal,
        LocalDate startDate,
        LocalDate endDate,
        String status,
        String teamName,
        long totalTasks,
        long todoTasks,
        long inProgressTasks,
        long inReviewTasks,
        long doneTasks,
        long blockedTasks,
        int plannedStoryPoints,
        int completedStoryPoints
) {}