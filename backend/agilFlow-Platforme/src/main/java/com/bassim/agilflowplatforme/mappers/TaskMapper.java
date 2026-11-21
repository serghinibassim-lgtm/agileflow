package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.task.CreateTaskRequest;
import com.bassim.agilflowplatforme.dto.task.TaskResponse;
import com.bassim.agilflowplatforme.dto.task.UpdateTaskRequest;
import com.bassim.agilflowplatforme.entities.Task;

import java.util.UUID;

public class TaskMapper {

    public static Task toEntity(CreateTaskRequest request) {
        if (request == null) return null;
        Task t = new Task();
        t.setTitle(request.title());
        t.setDescription(request.description());
        t.setStatus(request.status());
        t.setPriority(request.priority());
        t.setDueDate(request.dueDate());
        return t;
    }

    public static void updateEntity(Task t, UpdateTaskRequest request) {
        if (t == null || request == null) return;
        t.setTitle(request.title());
        t.setDescription(request.description());
        t.setStatus(request.status());
        t.setPriority(request.priority());
        t.setDueDate(request.dueDate());
    }

    public static TaskResponse toResponse(Task t) {
        if (t == null) return null;
        UUID sbiId = t.getSprintBacklogItem() == null ? null : t.getSprintBacklogItem().getId();
        String assignedToId = t.getAssignedTo() == null ? null : t.getAssignedTo().getUser_id();
        String createdById = t.getCreatedBy() == null ? null : t.getCreatedBy().getUser_id();
        return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(), t.getPriority(), t.getDueDate(), sbiId, assignedToId, createdById, t.getCreatedAt(), t.getUpdatedAt());
    }
}