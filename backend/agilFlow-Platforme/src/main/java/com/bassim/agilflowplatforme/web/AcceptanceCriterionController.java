package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.acceptancecriterion.AcceptanceCriterionResponse;
import com.bassim.agilflowplatforme.dto.acceptancecriterion.CreateAcceptanceCriterionRequest;
import com.bassim.agilflowplatforme.services.AcceptanceCriterionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/acceptance-criteria")
public class AcceptanceCriterionController {

    private final AcceptanceCriterionService service;

    public AcceptanceCriterionController(AcceptanceCriterionService service) {
        this.service = service;
    }

    @GetMapping
    public List<AcceptanceCriterionResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public AcceptanceCriterionResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public AcceptanceCriterionResponse create(@Valid @RequestBody CreateAcceptanceCriterionRequest request) {
        return service.create(request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}