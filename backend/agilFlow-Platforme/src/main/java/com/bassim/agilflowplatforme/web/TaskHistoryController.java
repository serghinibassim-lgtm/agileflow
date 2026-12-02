package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.history.TaskHistoryResponse;
import com.bassim.agilflowplatforme.services.TaskHistoryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/task-history")
public class TaskHistoryController {

    private final TaskHistoryService service;

    public TaskHistoryController(TaskHistoryService service) {
        this.service = service;
    }

    @GetMapping
    public List<TaskHistoryResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public TaskHistoryResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @GetMapping("/task/{taskId}")
    public List<TaskHistoryResponse> getByTask(@PathVariable UUID taskId) {
        return service.findByTaskId(taskId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}