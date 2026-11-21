package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.history.ActivityHistoryResponse;
import com.bassim.agilflowplatforme.services.ActivityService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/activity-history")
public class ActivityHistoryController {

    private final ActivityService service;

    public ActivityHistoryController(ActivityService service) {
        this.service = service;
    }

    @GetMapping
    public List<ActivityHistoryResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ActivityHistoryResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}