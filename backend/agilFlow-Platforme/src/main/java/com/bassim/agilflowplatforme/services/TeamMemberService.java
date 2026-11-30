package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.teammember.AddTeamMemberRequest;
import com.bassim.agilflowplatforme.dto.teammember.TeamMemberResponse;
import com.bassim.agilflowplatforme.dto.teammember.UpdateTeamMemberRequest;
import com.bassim.agilflowplatforme.entities.Team;
import com.bassim.agilflowplatforme.entities.TeamMember;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.enums.RoleName;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.TeamMemberMapper;
import com.bassim.agilflowplatforme.repositories.TeamMemberRepository;
import com.bassim.agilflowplatforme.repositories.TeamRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class TeamMemberService {

    private final TeamMemberRepository repository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final UserService userService;

    public TeamMemberService(TeamMemberRepository repository, UserRepository userRepository, TeamRepository teamRepository, UserService userService) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.userService = userService;
    }

    public List<TeamMemberResponse> findAll() {
        User currentUser = userService.getCurrentUser();
        boolean adminSys = currentUser != null && currentUser.getRoles().stream().anyMatch(r -> r.getRole() == RoleName.ADMIN_SYS);
        return repository.findAll().stream()
                .filter(tm -> adminSys || (currentUser != null && currentUser.getOrganization() != null && (
                        (tm.getTeam() != null && tm.getTeam().getOrganization() != null && currentUser.getOrganization().getId().equals(tm.getTeam().getOrganization().getId())) ||
                        (tm.getUser() != null && tm.getUser().getOrganization() != null && currentUser.getOrganization().getId().equals(tm.getUser().getOrganization().getId())))))
                .map(TeamMemberMapper::toResponse)
                .toList();
    }

    public TeamMemberResponse findById(UUID id) {
        TeamMember tm = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TeamMember not found with id: " + id));
        return TeamMemberMapper.toResponse(tm);
    }

    public TeamMemberResponse create(AddTeamMemberRequest request) {
        TeamMember tm = TeamMemberMapper.toEntity(request);
        if (request.userId() != null) {
            User user = userRepository.findById(request.userId()).orElse(null);
            tm.setUser(user);
        }
        if (request.teamId() != null) {
            Team team = teamRepository.findById(request.teamId())
                    .orElseThrow(() -> new ResourceNotFoundException("Team not found with id: " + request.teamId()));
            tm.setTeam(team);
        }
        return TeamMemberMapper.toResponse(repository.save(tm));
    }

    public TeamMemberResponse update(UUID id, UpdateTeamMemberRequest request) {
        TeamMember tm = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TeamMember not found with id: " + id));
        TeamMemberMapper.updateEntity(tm, request);
        return TeamMemberMapper.toResponse(repository.save(tm));
    }

    public void deleteById(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResourceNotFoundException("TeamMember not found with id: " + id);
        }
        repository.deleteById(id);
    }
}