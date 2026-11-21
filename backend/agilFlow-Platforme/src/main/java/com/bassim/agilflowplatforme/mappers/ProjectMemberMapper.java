package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.projectmember.AddProjectMemberRequest;
import com.bassim.agilflowplatforme.dto.projectmember.ProjectMemberResponse;
import com.bassim.agilflowplatforme.entities.ProjectMember;

import java.util.UUID;

public class ProjectMemberMapper {

    public static ProjectMember toEntity(AddProjectMemberRequest request) {
        if (request == null) return null;
        ProjectMember pm = new ProjectMember();
        return pm;
    }

    public static ProjectMemberResponse toResponse(ProjectMember pm) {
        if (pm == null) return null;
        String userId = pm.getUser() == null ? null : pm.getUser().getUser_id();
        UUID projectId = pm.getProject() == null ? null : pm.getProject().getId();
        String roleId = pm.getRole() == null ? null : pm.getRole().getRole_id();
        return new ProjectMemberResponse(pm.getId(), userId, projectId, roleId, pm.getJoinedAt());
    }
}