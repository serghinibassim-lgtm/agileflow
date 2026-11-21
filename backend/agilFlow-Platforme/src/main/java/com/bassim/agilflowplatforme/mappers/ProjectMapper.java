package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.project.CreateProjectRequest;
import com.bassim.agilflowplatforme.dto.project.ProjectResponse;
import com.bassim.agilflowplatforme.dto.project.UpdateProjectRequest;
import com.bassim.agilflowplatforme.entities.Project;

import java.util.UUID;

public class ProjectMapper {

    public static Project toEntity(CreateProjectRequest request) {
        if (request == null) return null;
        Project p = new Project();
        p.setName(request.name());
        p.setDescription(request.description());
        p.setStartDate(request.startDate());
        p.setEndDate(request.endDate());
        p.setStatus(request.status());
        return p;
    }

    public static void updateEntity(Project p, UpdateProjectRequest request) {
        if (p == null || request == null) return;
        p.setName(request.name());
        p.setDescription(request.description());
        p.setStartDate(request.startDate());
        p.setEndDate(request.endDate());
        p.setStatus(request.status());
    }

    public static ProjectResponse toResponse(Project p) {
        if (p == null) return null;
        UUID orgId = p.getOrganization() == null ? null : p.getOrganization().getId();
        return new ProjectResponse(p.getId(), p.getName(), p.getDescription(), p.getStartDate(), p.getEndDate(), p.getStatus(), p.getCreatedAt(), p.getUpdatedAt(), orgId);
    }
}