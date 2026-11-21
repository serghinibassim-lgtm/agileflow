package com.bassim.agilflowplatforme.dto.history;

import java.time.LocalDateTime;
import java.util.UUID;

public record TaskHistoryResponse(
        UUID id,
        String action,
        String oldValue,
        String newValue,
        String description,
        UUID taskId,
        String performedById,
        LocalDateTime createdAt
) {}