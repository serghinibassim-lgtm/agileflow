package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.notification.NotificationResponse;
import com.bassim.agilflowplatforme.entities.Notification;

public class NotificationMapper {

    public static NotificationResponse toResponse(Notification n) {
        if (n == null) return null;
        String recipientId = n.getRecipient() == null ? null : n.getRecipient().getUser_id();
        return new NotificationResponse(n.getId(), n.getTitle(), n.getMessage(), n.getType(), n.isRead(), recipientId, n.getCreatedAt());
    }
}