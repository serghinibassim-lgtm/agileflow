package com.bassim.agilflowplatforme.dto.history;

import java.time.LocalDateTime;
import java.util.UUID;

public record ActivityHistoryResponse(
        UUID id,
        String action,
        String entityType,
        String entityId,
        String description,
        String performedById,
        LocalDateTime createdAt
) {}