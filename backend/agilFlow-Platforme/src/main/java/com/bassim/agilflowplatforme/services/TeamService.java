package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.team.CreateTeamRequest;
import com.bassim.agilflowplatforme.dto.team.TeamResponse;
import com.bassim.agilflowplatforme.dto.team.UpdateTeamRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Team;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.TeamMapper;
import com.bassim.agilflowplatforme.repositories.OrganizationRepository;
import com.bassim.agilflowplatforme.repositories.TeamRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class TeamService {

    private final TeamRepository teamRepository;
    private final OrganizationRepository organizationRepository;
    private final UserService userService;

    public TeamService(TeamRepository teamRepository, OrganizationRepository organizationRepository, UserService userService) {
        this.teamRepository = teamRepository;
        this.organizationRepository = organizationRepository;
        this.userService = userService;
    }

    public List<TeamResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return teamRepository.findAll().stream()
                .filter(t -> adminSys || (currentUser != null && currentUser.getOrganization() != null && t.getOrganization() != null && currentUser.getOrganization().getId().equals(t.getOrganization().getId())))
                .map(TeamMapper::toResponse)
                .toList();
    }

    public TeamResponse findById(UUID id) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found with id: " + id));
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        if (!adminSys && currentUser != null && currentUser.getOrganization() != null && team.getOrganization() != null && !currentUser.getOrganization().getId().equals(team.getOrganization().getId())) {
            throw new ResourceNotFoundException("Team not found with id: " + id);
        }
        return TeamMapper.toResponse(team);
    }

    public TeamResponse create(CreateTeamRequest request) {
        Team team = TeamMapper.toEntity(request);
        Organization organization = null;
        User currentUser = userService.getCurrentUser();
        if (currentUser != null && currentUser.getOrganization() != null) {
            organization = currentUser.getOrganization();
        } else if (request.organizationId() != null) {
            organization = organizationRepository.findById(request.organizationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + request.organizationId()));
        }
        if (organization != null) {
            team.setOrganization(organization);
        }
        return TeamMapper.toResponse(teamRepository.save(team));
    }

    public TeamResponse update(UUID id, UpdateTeamRequest request) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found with id: " + id));
        TeamMapper.updateEntity(team, request);
        return TeamMapper.toResponse(teamRepository.save(team));
    }

    public void deleteById(UUID id) {
        if (!teamRepository.existsById(id)) {
            throw new ResourceNotFoundException("Team not found with id: " + id);
        }
        teamRepository.deleteById(id);
    }
}