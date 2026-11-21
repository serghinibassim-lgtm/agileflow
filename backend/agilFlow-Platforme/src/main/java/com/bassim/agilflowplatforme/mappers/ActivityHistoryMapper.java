package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse;
import com.bassim.agilflowplatforme.entities.ActivityHistory;

public class ActivityHistoryMapper {

    public static ActivityHistoryResponse toResponse(ActivityHistory a) {
        if (a == null) return null;
        String performedById = a.getPerformedBy() == null ? null : a.getPerformedBy().getUser_id();
        return new ActivityHistoryResponse(a.getId(), a.getAction(), a.getEntityType(), a.getEntityId(), a.getDescription(), performedById, a.getCreatedAt());
    }
}