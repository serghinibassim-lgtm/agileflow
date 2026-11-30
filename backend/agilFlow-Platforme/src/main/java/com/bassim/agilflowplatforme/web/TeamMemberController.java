package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.teammember.AddTeamMemberRequest;
import com.bassim.agilflowplatforme.dto.teammember.TeamMemberResponse;
import com.bassim.agilflowplatforme.dto.teammember.UpdateTeamMemberRequest;
import com.bassim.agilflowplatforme.services.TeamMemberService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/team-members")
public class TeamMemberController {

    private final TeamMemberService service;

    public TeamMemberController(TeamMemberService service) {
        this.service = service;
    }

    @GetMapping
    public List<TeamMemberResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public TeamMemberResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public TeamMemberResponse add(@Valid @RequestBody AddTeamMemberRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public TeamMemberResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateTeamMemberRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}