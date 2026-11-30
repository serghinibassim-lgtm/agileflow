package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.projectmember.AddProjectMemberRequest;
import com.bassim.agilflowplatforme.dto.projectmember.ProjectMemberResponse;
import com.bassim.agilflowplatforme.entities.Project;
import com.bassim.agilflowplatforme.entities.ProjectMember;
import com.bassim.agilflowplatforme.entities.Role;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.ProjectMemberMapper;
import com.bassim.agilflowplatforme.repositories.ProjectMemberRepository;
import com.bassim.agilflowplatforme.repositories.ProjectRepository;
import com.bassim.agilflowplatforme.repositories.RoleRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class ProjectMemberService {

    private final ProjectMemberRepository repository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final RoleRepository roleRepository;
    private final UserService userService;

    public ProjectMemberService(ProjectMemberRepository repository, UserRepository userRepository,
                               ProjectRepository projectRepository, RoleRepository roleRepository, UserService userService) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.roleRepository = roleRepository;
        this.userService = userService;
    }

    public List<ProjectMemberResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return repository.findAll().stream()
                .filter(pm -> adminSys || (currentUser != null && currentUser.getOrganization() != null && (
                        (pm.getProject() != null && pm.getProject().getOrganization() != null && currentUser.getOrganization().getId().equals(pm.getProject().getOrganization().getId())) ||
                        (pm.getUser() != null && pm.getUser().getOrganization() != null && currentUser.getOrganization().getId().equals(pm.getUser().getOrganization().getId())))))
                .map(ProjectMemberMapper::toResponse)
                .toList();
    }

    public ProjectMemberResponse findById(UUID id) {
        ProjectMember pm = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProjectMember not found with id: " + id));
        return ProjectMemberMapper.toResponse(pm);
    }

    public ProjectMemberResponse create(AddProjectMemberRequest request) {
        ProjectMember pm = ProjectMemberMapper.toEntity(request);
        if (request.userId() != null) {
            User user = userRepository.findById(request.userId()).orElse(null);
            pm.setUser(user);
        }
        if (request.projectId() != null) {
            Project project = projectRepository.findById(request.projectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + request.projectId()));
            pm.setProject(project);
        }
        if (request.roleId() != null) {
            Role role = roleRepository.findById(request.roleId()).orElse(null);
            pm.setRole(role);
        }
        return ProjectMemberMapper.toResponse(repository.save(pm));
    }

    public void deleteById(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("ProjectMember not found with id: " + id);
        }
        repository.deleteById(id);
    }
}