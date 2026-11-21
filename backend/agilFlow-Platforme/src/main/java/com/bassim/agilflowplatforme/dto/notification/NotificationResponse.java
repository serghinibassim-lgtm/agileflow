package com.bassim.agilflowplatforme.dto.notification;

import com.bassim.agilflowplatforme.enums.NotificationType;

import java.time.LocalDateTime;
import java.util.UUID;

public record NotificationResponse(
        UUID id,
        String title,
        String message,
        NotificationType type,
        boolean read,
        String recipientId,
        LocalDateTime createdAt
) {}