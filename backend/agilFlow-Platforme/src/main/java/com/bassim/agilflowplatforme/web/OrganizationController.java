package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.organization.CreateOrganizationRequest;
import com.bassim.agilflowplatforme.dto.organization.OrganizationResponse;
import com.bassim.agilflowplatforme.dto.organization.UpdateOrganizationRequest;
import com.bassim.agilflowplatforme.services.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping
    public List<OrganizationResponse> getAll() {
        return organizationService.findAll();
    }

    @GetMapping("/{id}")
    public OrganizationResponse getById(@PathVariable UUID id) {
        return organizationService.findById(id);
    }

    @PostMapping
    public OrganizationResponse create(@Valid @RequestBody CreateOrganizationRequest request) {
        return organizationService.create(request);
    }

    @PutMapping("/{id}")
    public OrganizationResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateOrganizationRequest request) {
        return organizationService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        organizationService.deleteById(id);
    }
}