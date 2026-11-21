package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.notification.NotificationResponse;
import com.bassim.agilflowplatforme.entities.Notification;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.NotificationMapper;
import com.bassim.agilflowplatforme.repositories.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<NotificationResponse> findAll() {
        return notificationRepository.findAll().stream()
                .map(NotificationMapper::toResponse)
                .toList();
    }

    public NotificationResponse findById(UUID id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + id));
        return NotificationMapper.toResponse(n);
    }

    public void deleteById(UUID id) {
        if (!notificationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Notification not found with id: " + id);
        }
        notificationRepository.deleteById(id);
    }
}