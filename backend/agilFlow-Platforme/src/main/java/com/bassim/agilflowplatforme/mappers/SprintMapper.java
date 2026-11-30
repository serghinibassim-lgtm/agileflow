package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.sprint.CreateSprintRequest;
import com.bassim.agilflowplatforme.dto.sprint.SprintResponse;
import com.bassim.agilflowplatforme.dto.sprint.UpdateSprintRequest;
import com.bassim.agilflowplatforme.entities.Sprint;

import java.util.UUID;

public class SprintMapper {

    public static Sprint toEntity(CreateSprintRequest request) {
        if (request == null) return null;
        Sprint s = new Sprint();
        s.setName(request.name());
        s.setGoal(request.goal());
        s.setStartDate(request.startDate());
        s.setEndDate(request.endDate());
        s.setStatus(request.status());
        return s;
    }

    public static void updateEntity(Sprint s, UpdateSprintRequest request) {
        if (s == null || request == null) return;
        s.setName(request.name());
        s.setGoal(request.goal());
        s.setStartDate(request.startDate());
        s.setEndDate(request.endDate());
        s.setStatus(request.status());
    }

    public static SprintResponse toResponse(Sprint s) {
        if (s == null) return null;
        UUID projectId = s.getProject() == null ? null : s.getProject().getId();
        UUID teamId = s.getTeam() == null ? null : s.getTeam().getId();
        String teamName = s.getTeam() == null ? null : s.getTeam().getName();
        return new SprintResponse(s.getId(), s.getName(), s.getGoal(), s.getStartDate(), s.getEndDate(), s.getStatus(), projectId, teamId, teamName, s.getCreatedAt(), s.getUpdatedAt());
    }
}