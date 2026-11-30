package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.project.CreateProjectRequest;
import com.bassim.agilflowplatforme.dto.project.ProjectResponse;
import com.bassim.agilflowplatforme.dto.project.UpdateProjectRequest;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.Team;
import com.bassim.agilflowplatforme.entities.User;

import java.util.ArrayList;
import java.util.List;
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
        p.setArchived(false);
        return p;
    }

    public static void updateEntity(Project p, UpdateProjectRequest request) {
        if (p == null || request == null) return;
        p.setName(request.name());
        p.setDescription(request.description());
        p.setStartDate(request.startDate());
        p.setEndDate(request.endDate());
        p.setStatus(request.status());
        p.setArchived(request.archived());
    }

    public static ProjectResponse toResponse(Project p) {
        if (p == null) return null;
        UUID orgId = p.getOrganization() == null ? null : p.getOrganization().getId();
        String poId = p.getProductOwner() == null ? null : p.getProductOwner().getUser_id();
        String poName = p.getProductOwner() == null ? null : (p.getProductOwner().getFirstname() + " " + p.getProductOwner().getLastname()).trim();
        List<UUID> teamIds = new ArrayList<>();
        List<String> teamNames = new ArrayList<>();
        if (p.getTeams() != null) {
            for (Team t : p.getTeams()) {
                try { teamIds.add(t.getId()); } catch (Exception ignored) {}
                teamNames.add(t.getName());
            }
        }
        return new ProjectResponse(p.getId(), p.getName(), p.getDescription(), p.getStartDate(), p.getEndDate(), p.getStatus(), p.getCreatedAt(), p.getUpdatedAt(), orgId, poId, poName, teamIds, teamNames, Boolean.TRUE.equals(p.getArchived()));
    }
}