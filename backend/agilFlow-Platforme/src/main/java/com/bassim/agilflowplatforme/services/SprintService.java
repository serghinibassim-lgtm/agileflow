package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.sprint.CreateSprintRequest;
import com.bassim.agilflowplatforme.dto.sprint.SprintResponse;
import com.bassim.agilflowplatforme.dto.sprint.UpdateSprintRequest;
import com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse;
import com.bassim.agilflowplatforme.dto.sprint.SprintReportResponse;
import com.bassim.agilflowplatforme.entities.ActivityHistory;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.Sprint;
import com.bassim.agilflowplatforme.entities.SprintBacklogItem;
import com.bassim.agilflowplatforme.entities.Task;
import com.bassim.agilflowplatforme.entities.Team;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.ActivityHistoryMapper;
import com.bassim.agilflowplatforme.mappers.SprintMapper;
import com.bassim.agilflowplatforme.repositories.ActivityHistoryRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.SprintBacklogItemRepository;
import com.bassim.agilflowplatforme.repositories.SprintRepository;
import com.bassim.agilflowplatforme.repositories.TaskRepository;
import com.bassim.agilflowplatforme.repositories.TeamRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class SprintService {

    private final SprintRepository sprintRepository;
    private final ProjectRepository projectRepository;
    private final TeamRepository teamRepository;
    private final UserService userService;
    private final ActivityHistoryRepository activityHistoryRepository;
    private final SprintBacklogItemRepository sprintBacklogItemRepository;
    private final TaskRepository taskRepository;

    public SprintService(SprintRepository sprintRepository, ProjectRepository projectRepository, TeamRepository teamRepository, UserService userService, ActivityHistoryRepository activityHistoryRepository, SprintBacklogItemRepository sprintBacklogItemRepository, TaskRepository taskRepository) {
        this.sprintRepository = sprintRepository;
        this.projectRepository = projectRepository;
        this.teamRepository = teamRepository;
        this.userService = userService;
        this.activityHistoryRepository = activityHistoryRepository;
        this.sprintBacklogItemRepository = sprintBacklogItemRepository;
        this.taskRepository = taskRepository;
    }

    public List<SprintResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return sprintRepository.findAll().stream()
                .filter(s -> adminSys || (currentUser != null && currentUser.getOrganization() != null && s.getProject() != null && s.getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(s.getProject().getOrganization().getId())))
                .map(SprintMapper::toResponse)
                .toList();
    }

    public SprintResponse findById(UUID id) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sprint.getProject() != null && sprint.getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sprint.getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("Sprint not found with id: " + id);
        }
        return SprintMapper.toResponse(sprint);
    }

    public SprintResponse create(CreateSprintRequest request) {
        Sprint sprint = SprintMapper.toEntity(request);
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (request.projectId() != null) {
            Project project = projectRepository.findById(request.projectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + request.projectId()));
            if (!adminSys && currentUser != null && currentUser.getOrganization() != null && project.getOrganization() != null && !currentUser.getOrganization().getId().equals(project.getOrganization().getId())) {
                throw new ResourceNotFoundException("Project not found with id: " + request.projectId());
            }
            sprint.setProject(project);
        }
        if (request.teamId() != null) {
            Team team = teamRepository.findById(request.teamId()).orElse(null);
            if (team != null) {
                if (!adminSys && currentUser != null && currentUser.getOrganization() != null && team.getOrganization() != null && !currentUser.getOrganization().getId().equals(team.getOrganization().getId())) {
                    throw new ResourceNotFoundException("Team not found with id: " + request.teamId());
                }
                sprint.setTeam(team);
            }
        }
        Sprint saved = sprintRepository.save(sprint);
        recordHistory("CREATE", saved, currentUser, "Sprint créé : " + saved.getName());
        return SprintMapper.toResponse(saved);
    }

    public SprintResponse update(UUID id, UpdateSprintRequest request) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sprint.getProject() != null && sprint.getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sprint.getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("Sprint not found with id: " + id);
        }
        SprintMapper.updateEntity(sprint, request);
        if (request.teamId() != null) {
            Team team = teamRepository.findById(request.teamId()).orElse(null);
            if (team != null) {
                if (!adminSys && currentUser != null && currentUser.getOrganization() != null && team.getOrganization() != null && !currentUser.getOrganization().getId().equals(team.getOrganization().getId())) {
                    throw new ResourceNotFoundException("Team not found with id: " + request.teamId());
                }
                sprint.setTeam(team);
            }
        } else {
            sprint.setTeam(null);
        }
        Sprint saved = sprintRepository.save(sprint);
        recordHistory("UPDATE", saved, currentUser, "Sprint modifié : " + saved.getName());
        return SprintMapper.toResponse(saved);
    }

    public void deleteById(UUID id) {
        Sprint sprint = sprintRepository.findById(id).orElse(null);
        if (sprint == null) {
            throw new ResourceNotFoundException("Sprint not found with id: " + id);
        }
        User currentUser = userService.getCurrentUser();
        recordHistory("DELETE", sprint, currentUser, "Sprint supprimé : " + sprint.getName());
        sprintRepository.deleteById(id);
    }

    public List<ActivityHistoryResponse> getHistory(UUID id) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sprint.getProject() != null && sprint.getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sprint.getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("Sprint not found with id: " + id);
        }
        return activityHistoryRepository.findAll().stream()
                .filter(a -> "Sprint".equalsIgnoreCase(a.getEntityType()) && id.toString().equals(a.getEntityId()))
                .map(ActivityHistoryMapper::toResponse)
                .toList();
    }

    public SprintReportResponse getReport(UUID id) {
        Sprint sprint = sprintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sprint not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && sprint.getProject() != null && sprint.getProject().getOrganization() != null && !currentUser.getOrganization().getId().equals(sprint.getProject().getOrganization().getId())) {
            throw new ResourceNotFoundException("Sprint not found with id: " + id);
        }
        long total = 0, todo = 0, inProgress = 0, inReview = 0, done = 0, blocked = 0;
        int planned = 0, completed = 0;
        for (SprintBacklogItem sbi : sprintBacklogItemRepository.findAll()) {
            if (sbi.getSprint() == null || !id.equals(sbi.getSprint().getId())) continue;
            planned += sbi.getPlannedStoryPoints() == null ? 0 : sbi.getPlannedStoryPoints();
            for (Task t : taskRepository.findAll()) {
                if (t.getSprintBacklogItem() == null || !sbi.getId().equals(t.getSprintBacklogItem().getId())) continue;
                total++;
                switch (t.getStatus()) {
                    case TODO -> todo++;
                    case IN_PROGRESS -> inProgress++;
                    case IN_REVIEW -> inReview++;
                    case DONE -> { done++; completed += sbi.getPlannedStoryPoints() == null ? 0 : sbi.getPlannedStoryPoints(); }
                    case BLOCKED -> blocked++;
                }
            }
        }
        return new SprintReportResponse(
                sprint.getId(),
                sprint.getName(),
                sprint.getGoal(),
                sprint.getStartDate(),
                sprint.getEndDate(),
                sprint.getStatus().name(),
                sprint.getTeam() == null ? null : sprint.getTeam().getName(),
                total, todo, inProgress, inReview, done, blocked,
                planned, completed
        );
    }

    private void recordHistory(String action, Sprint sprint, User performedBy, String description) {
        if (performedBy == null) return;
        ActivityHistory ah = new ActivityHistory();
        ah.setAction(action);
        ah.setEntityType("Sprint");
        ah.setEntityId(sprint.getId().toString());
        ah.setDescription(description);
        ah.setPerformedBy(performedBy);
        activityHistoryRepository.save(ah);
    }
}