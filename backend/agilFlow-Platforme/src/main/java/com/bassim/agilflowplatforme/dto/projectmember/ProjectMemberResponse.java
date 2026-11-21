package com.bassim.agilflowplatforme.dto.projectmember;

import java.time.LocalDateTime;
import java.util.UUID;

public record ProjectMemberResponse(
        UUID id,
        String userId,
        UUID projectId,
        String roleId,
        LocalDateTime joinedAt
) {}