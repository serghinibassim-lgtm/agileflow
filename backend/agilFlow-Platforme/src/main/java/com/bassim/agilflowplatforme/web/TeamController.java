package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.team.CreateTeamRequest;
import com.bassim.agilflowplatforme.dto.team.TeamResponse;
import com.bassim.agilflowplatforme.dto.team.UpdateTeamRequest;
import com.bassim.agilflowplatforme.services.TeamService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public List<TeamResponse> getAll() {
        return teamService.findAll();
    }

    @GetMapping("/{id}")
    public TeamResponse getById(@PathVariable UUID id) {
        return teamService.findById(id);
    }

    @PostMapping
    public TeamResponse create(@Valid @RequestBody CreateTeamRequest request) {
        return teamService.create(request);
    }

    @PutMapping("/{id}")
    public TeamResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateTeamRequest request) {
        return teamService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        teamService.deleteById(id);
    }
}