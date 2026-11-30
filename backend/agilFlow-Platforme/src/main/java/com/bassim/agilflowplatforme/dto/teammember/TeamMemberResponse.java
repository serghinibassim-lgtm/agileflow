package com.bassim.agilflowplatforme.dto.teammember;

import java.time.LocalDateTime;
import java.util.UUID;

public record TeamMemberResponse(
        UUID id,
        String userId,
        UUID teamId,
        String responsibility,
        LocalDateTime joinedAt
) {}