package com.bassim.agilflowplatforme.dto.team;

import java.time.LocalDateTime;
import java.util.UUID;

public record TeamResponse(
        UUID id,
        String name,
        String description,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        UUID organizationId
) {}