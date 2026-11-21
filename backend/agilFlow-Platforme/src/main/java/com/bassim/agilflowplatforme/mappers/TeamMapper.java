package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.team.CreateTeamRequest;
import com.bassim.agilflowplatforme.dto.team.TeamResponse;
import com.bassim.agilflowplatforme.dto.team.UpdateTeamRequest;
import com.bassim.agilflowplatforme.entities.Team;

import java.util.UUID;

public class TeamMapper {

    public static Team toEntity(CreateTeamRequest request) {
        if (request == null) return null;
        Team t = new Team();
        t.setName(request.name());
        t.setDescription(request.description());
        return t;
    }

    public static void updateEntity(Team t, UpdateTeamRequest request) {
        if (t == null || request == null) return;
        t.setName(request.name());
        t.setDescription(request.description());
    }

    public static TeamResponse toResponse(Team t) {
        if (t == null) return null;
        UUID orgId = t.getOrganization() == null ? null : t.getOrganization().getId();
        return new TeamResponse(t.getId(), t.getName(), t.getDescription(), t.getCreatedAt(), t.getUpdatedAt(), orgId);
    }
}