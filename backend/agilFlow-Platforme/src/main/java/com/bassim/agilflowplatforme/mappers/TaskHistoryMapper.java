package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.history.TaskHistoryResponse;
import com.bassim.agilflowplatforme.entities.TaskHistory;

import java.util.UUID;

public class TaskHistoryMapper {

    public static TaskHistoryResponse toResponse(TaskHistory t) {
        if (t == null) return null;
        UUID taskId = t.getTask() == null ? null : t.getTask().getId();
        String performedById = t.getPerformedBy() == null ? null : t.getPerformedBy().getUser_id();
        return new TaskHistoryResponse(t.getId(), t.getAction(), t.getOldValue(), t.getNewValue(), t.getDescription(), taskId, performedById, t.getCreatedAt());
    }
}