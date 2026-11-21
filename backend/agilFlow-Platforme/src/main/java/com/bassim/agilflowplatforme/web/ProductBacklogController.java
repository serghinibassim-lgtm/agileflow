package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.backlog.BacklogItemResponse;
import com.bassim.agilflowplatforme.dto.backlog.CreateBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.backlog.UpdateBacklogItemRequest;
import com.bassim.agilflowplatforme.services.ProductBacklogService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/product-backlog")
public class ProductBacklogController {

    private final ProductBacklogService service;

    public ProductBacklogController(ProductBacklogService service) {
        this.service = service;
    }

    @GetMapping
    public List<BacklogItemResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public BacklogItemResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public BacklogItemResponse create(@Valid @RequestBody CreateBacklogItemRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public BacklogItemResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateBacklogItemRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}