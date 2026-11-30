package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.notification.NotificationResponse;
import com.bassim.agilflowplatforme.entities.Notification;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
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
    private final UserService userService;

    public NotificationService(NotificationRepository notificationRepository, UserService userService) {
        this.notificationRepository = notificationRepository;
        this.userService = userService;
    }

    public List<NotificationResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return notificationRepository.findAll().stream()
                .filter(n -> adminSys || (currentUser != null && currentUser.getOrganization() != null && n.getRecipient() != null && n.getRecipient().getOrganization() != null && currentUser.getOrganization().getId().equals(n.getRecipient().getOrganization().getId())))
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