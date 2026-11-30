package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.project.CreateProjectRequest;
import com.bassim.agilflowplatforme.dto.project.ProjectResponse;
import com.bassim.agilflowplatforme.dto.project.UpdateProjectRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.ActivityHistory;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.Team;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.ProjectMapper;
import com.bassim.agilflowplatforme.repositories.ActivityHistoryRepository;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.TeamRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;
    private final UserService userService;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final ActivityHistoryRepository activityHistoryRepository;

    public ProjectService(ProjectRepository projectRepository, OrganizationRepository organizationRepository, UserService userService, UserRepository userRepository, TeamRepository teamRepository, ActivityHistoryRepository activityHistoryRepository) {
        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
        this.userService = userService;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.activityHistoryRepository = activityHistoryRepository;
    }

    public List<ProjectResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return projectRepository.findAll().stream()
                .filter(p -> adminSys || (currentUser != null && currentUser.getOrganization() != null && p.getOrganization() != null && currentUser.getOrganization().getId().equals(p.getOrganization().getId())))
                .map(ProjectMapper::toResponse)
                .toList();
    }

    public ProjectResponse findById(UUID id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && project.getOrganization() != null && !currentUser.getOrganization().getId().equals(project.getOrganization().getId())) {
            throw new ResourceNotFoundException("Project not found with id: " + id);
        }
        return ProjectMapper.toResponse(project);
    }

    public ProjectResponse create(CreateProjectRequest request) {
        Project project = ProjectMapper.toEntity(request);
        Organization organization = null;
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (currentUser != null && currentUser.getOrganization() != null) {
            organization = currentUser.getOrganization();
        } else if (request.organizationId() != null) {
            organization = organizationRepository.findById(request.organizationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + request.organizationId()));
        }
        if (organization != null) {
            project.setOrganization(organization);
        }
        // Product owner
        if (request.productOwnerId() != null) {
            User po = userRepository.findById(request.productOwnerId()).orElse(null);
            if (po != null) {
                // tenant check
                if (!adminSys && currentUser != null && currentUser.getOrganization() != null && po.getOrganization() != null && !currentUser.getOrganization().getId().equals(po.getOrganization().getId())) {
                    throw new ResourceNotFoundException("User not found with id: " + request.productOwnerId());
                }
                project.setProductOwner(po);
            }
        }
        // Teams
        if (request.teamIds() != null) {
            List<Team> teams = new ArrayList<>();
            for (UUID teamId : request.teamIds()) {
                Team team = teamRepository.findById(teamId).orElse(null);
                if (team == null) continue;
                if (!adminSys && currentUser != null && currentUser.getOrganization() != null && team.getOrganization() != null && !currentUser.getOrganization().getId().equals(team.getOrganization().getId())) {
                    continue;
                }
                teams.add(team);
            }
            project.setTeams(teams);
        }
        Project saved = projectRepository.save(project);
        recordHistory("CREATE", saved, currentUser, "Projet créé : " + saved.getName());
        return ProjectMapper.toResponse(saved);
    }

    public ProjectResponse update(UUID id, UpdateProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        // tenant check
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && project.getOrganization() != null && !currentUser.getOrganization().getId().equals(project.getOrganization().getId())) {
            throw new ResourceNotFoundException("Project not found with id: " + id);
        }
        ProjectMapper.updateEntity(project, request);
        // Product owner
        if (request.productOwnerId() != null) {
            User po = userRepository.findById(request.productOwnerId()).orElse(null);
            if (po != null) {
                if (!adminSys && currentUser != null && currentUser.getOrganization() != null && po.getOrganization() != null && !currentUser.getOrganization().getId().equals(po.getOrganization().getId())) {
                    throw new ResourceNotFoundException("User not found with id: " + request.productOwnerId());
                }
                project.setProductOwner(po);
            } else {
                project.setProductOwner(null);
            }
        } else {
            project.setProductOwner(null);
        }
        // Teams
        if (request.teamIds() != null) {
            List<Team> teams = new ArrayList<>();
            for (UUID teamId : request.teamIds()) {
                Team team = teamRepository.findById(teamId).orElse(null);
                if (team == null) continue;
                if (!adminSys && currentUser != null && currentUser.getOrganization() != null && team.getOrganization() != null && !currentUser.getOrganization().getId().equals(team.getOrganization().getId())) {
                    continue;
                }
                teams.add(team);
            }
            project.setTeams(teams);
        }
        Project saved = projectRepository.save(project);
        String action = request.archived() ? "ARCHIVE" : "UPDATE";
        String desc = request.archived() ? "Projet archivé : " + saved.getName() : "Projet modifié : " + saved.getName();
        recordHistory(action, saved, currentUser, desc);
        return ProjectMapper.toResponse(saved);
    }

    public void deleteById(UUID id) {
        Project project = projectRepository.findById(id).orElse(null);
        if (project == null) {
            throw new ResourceNotFoundException("Project not found with id: " + id);
        }
        User currentUser = userService.getCurrentUser();
        recordHistory("DELETE", project, currentUser, "Projet supprimé : " + project.getName());
        projectRepository.deleteById(id);
    }

    public List<com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse> getHistory(UUID id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && project.getOrganization() != null && !currentUser.getOrganization().getId().equals(project.getOrganization().getId())) {
            throw new ResourceNotFoundException("Project not found with id: " + id);
        }
        return activityHistoryRepository.findAll().stream()
                .filter(a -> "Project".equalsIgnoreCase(a.getEntityType()) && id.toString().equals(a.getEntityId()))
                .map(com.bassim.agilflowplatforme.mappers.ActivityHistoryMapper::toResponse)
                .toList();
    }

    private void recordHistory(String action, Project project, User performedBy, String description) {
        if (performedBy == null) return;
        ActivityHistory ah = new ActivityHistory();
        ah.setAction(action);
        ah.setEntityType("Project");
        ah.setEntityId(project.getId().toString());
        ah.setDescription(description);
        ah.setPerformedBy(performedBy);
        activityHistoryRepository.save(ah);
    }
}