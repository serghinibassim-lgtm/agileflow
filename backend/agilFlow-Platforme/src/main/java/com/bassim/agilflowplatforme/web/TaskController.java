package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.task.CreateTaskRequest;
import com.bassim.agilflowplatforme.dto.task.TaskResponse;
import com.bassim.agilflowplatforme.dto.task.UpdateTaskRequest;
import com.bassim.agilflowplatforme.enums.TaskStatus;
import com.bassim.agilflowplatforme.services.TaskService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<TaskResponse> getAll(@RequestParam(required = false) UUID assignedTo,
                                     @RequestParam(required = false) TaskStatus status) {
        return service.findAll(assignedTo, status);
    }

    @GetMapping("/{id}")
    public TaskResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public TaskResponse create(@Valid @RequestBody CreateTaskRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public TaskResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateTaskRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}