package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.team.CreateTeamRequest;
import com.bassim.agilflowplatforme.dto.team.TeamResponse;
import com.bassim.agilflowplatforme.dto.team.UpdateTeamRequest;
import com.bassim.agilflowplatforme.entities.Organization;
import com.bassim.agilflowplatforme.entities.Team;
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

    public TeamService(TeamRepository teamRepository, OrganizationRepository organizationRepository) {
        this.teamRepository = teamRepository;
        this.organizationRepository = organizationRepository;
    }

    public List<TeamResponse> findAll() {
        return teamRepository.findAll().stream()
                .map(TeamMapper::toResponse)
                .toList();
    }

    public TeamResponse findById(UUID id) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found with id: " + id));
        return TeamMapper.toResponse(team);
    }

    public TeamResponse create(CreateTeamRequest request) {
        Team team = TeamMapper.toEntity(request);
        if (request.organizationId() != null) {
            Organization organization = organizationRepository.findById(request.organizationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Organization not found with id: " + request.organizationId()));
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