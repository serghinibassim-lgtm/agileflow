package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse;
import com.bassim.agilflowplatforme.entities.ActivityHistory;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.ActivityHistoryMapper;
import com.bassim.agilflowplatforme.repositories.ActivityHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class ActivityService {

    private final ActivityHistoryRepository activityHistoryRepository;
    private final UserService userService;

    public ActivityService(ActivityHistoryRepository activityHistoryRepository, UserService userService) {
        this.activityHistoryRepository = activityHistoryRepository;
        this.userService = userService;
    }

    public List<ActivityHistoryResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return activityHistoryRepository.findAll().stream()
                .filter(a -> adminSys || (currentUser != null && currentUser.getOrganization() != null && a.getPerformedBy() != null && a.getPerformedBy().getOrganization() != null && currentUser.getOrganization().getId().equals(a.getPerformedBy().getOrganization().getId())))
                .map(ActivityHistoryMapper::toResponse)
                .toList();
    }

    public ActivityHistoryResponse findById(UUID id) {
        ActivityHistory a = activityHistoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ActivityHistory not found with id: " + id));
        return ActivityHistoryMapper.toResponse(a);
    }

    public void deleteById(UUID id) {
        if (!activityHistoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("ActivityHistory not found with id: " + id);
        }
        activityHistoryRepository.deleteById(id);
    }
}