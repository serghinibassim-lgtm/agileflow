package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse;
import com.bassim.agilflowplatforme.dto.sprint.CreateSprintRequest;
import com.bassim.agilflowplatforme.dto.sprint.SprintReportResponse;
import com.bassim.agilflowplatforme.dto.sprint.SprintResponse;
import com.bassim.agilflowplatforme.dto.sprint.UpdateSprintRequest;
import com.bassim.agilflowplatforme.services.SprintService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/sprints")
public class SprintController {

    private final SprintService service;

    public SprintController(SprintService service) {
        this.service = service;
    }

    @GetMapping
    public List<SprintResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public SprintResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @GetMapping("/{id}/history")
    public List<ActivityHistoryResponse> getHistory(@PathVariable UUID id) {
        return service.getHistory(id);
    }

    @GetMapping("/{id}/report")
    public SprintReportResponse getReport(@PathVariable UUID id) {
        return service.getReport(id);
    }

    @PostMapping
    public SprintResponse create(@Valid @RequestBody CreateSprintRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public SprintResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateSprintRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}