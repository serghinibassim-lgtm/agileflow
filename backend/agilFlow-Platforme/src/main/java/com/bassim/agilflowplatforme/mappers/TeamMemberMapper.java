package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.teammember.AddTeamMemberRequest;
import com.bassim.agilflowplatforme.dto.teammember.TeamMemberResponse;
import com.bassim.agilflowplatforme.dto.teammember.UpdateTeamMemberRequest;
import com.bassim.agilflowplatforme.entities.TeamMember;

import java.util.UUID;

public class TeamMemberMapper {

    public static TeamMember toEntity(AddTeamMemberRequest request) {
        if (request == null) return null;
        TeamMember tm = new TeamMember();
        tm.setResponsibility(request.responsibility());
        return tm;
    }

    public static void updateEntity(TeamMember tm, UpdateTeamMemberRequest request) {
        if (tm == null || request == null) return;
        tm.setResponsibility(request.responsibility());
    }

    public static TeamMemberResponse toResponse(TeamMember tm) {
        if (tm == null) return null;
        String userId = tm.getUser() == null ? null : tm.getUser().getUser_id();
        UUID teamId = tm.getTeam() == null ? null : tm.getTeam().getId();
        return new TeamMemberResponse(tm.getId(), userId, teamId, tm.getResponsibility(), tm.getJoinedAt());
    }
}