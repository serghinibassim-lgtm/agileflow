package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.sprintbacklog.AddSprintBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.sprintbacklog.SprintBacklogItemResponse;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;

import java.util.UUID;

public class SprintBacklogItemMapper {

    public static SprintBacklogItem toEntity(AddSprintBacklogItemRequest request) {
        if (request == null) return null;
        SprintBacklogItem sbi = new SprintBacklogItem();
        sbi.setPlannedStoryPoints(request.plannedStoryPoints());
        sbi.setNotes(request.notes());
        return sbi;
    }

    public static SprintBacklogItemResponse toResponse(SprintBacklogItem sbi) {
        if (sbi == null) return null;
        UUID sprintId = sbi.getSprint() == null ? null : sbi.getSprint().getId();
        UUID backlogItemId = sbi.getBacklogItem() == null ? null : sbi.getBacklogItem().getId();
        return new SprintBacklogItemResponse(sbi.getId(), sprintId, backlogItemId, sbi.getPlannedStoryPoints(), sbi.getNotes());
    }
}