package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class PurgeService {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    public PurgeService(OrganizationRepository organizationRepository,
                        UserRepository userRepository,
                        ProjectRepository projectRepository) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
    }

    @Scheduled(cron = "0 0 2 * * *")
    @Transactional
    public void purgeSoftDeleted() {
        LocalDateTime threshold = LocalDateTime.now().minusDays(30);
        organizationRepository.deleteAll(organizationRepository.findByDeletedTrueAndDeletedAtBefore(threshold));
        userRepository.deleteAll(userRepository.findByDeletedTrueAndDeletedAtBefore(threshold));
        projectRepository.deleteAll(projectRepository.findByDeletedTrueAndDeletedAtBefore(threshold));
    }
}