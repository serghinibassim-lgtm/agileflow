package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.backlog.BacklogItemResponse;
import com.bassim.agilflowplatforme.dto.backlog.CreateBacklogItemRequest;
import com.bassim.agilflowplatforme.dto.backlog.UpdateBacklogItemRequest;
import com.bassim.agilflowplatforme.entities.ProductBacklogItem;

import java.util.UUID;

public class ProductBacklogItemMapper {

    public static ProductBacklogItem toEntity(CreateBacklogItemRequest request) {
        if (request == null) return null;
        ProductBacklogItem item = new ProductBacklogItem();
        item.setTitle(request.title());
        item.setDescription(request.description());
        item.setType(request.type());
        item.setStatus(request.status());
        item.setPriority(request.priority());
        item.setStoryPoints(request.storyPoints());
        return item;
    }

    public static void updateEntity(ProductBacklogItem item, UpdateBacklogItemRequest request) {
        if (item == null || request == null) return;
        item.setTitle(request.title());
        item.setDescription(request.description());
        item.setType(request.type());
        item.setStatus(request.status());
        item.setPriority(request.priority());
        item.setStoryPoints(request.storyPoints());
    }

    public static BacklogItemResponse toResponse(ProductBacklogItem item) {
        if (item == null) return null;
        UUID projectId = item.getProject() == null ? null : item.getProject().getId();
        String createdById = item.getCreatedBy() == null ? null : item.getCreatedBy().getUser_id();
        return new BacklogItemResponse(item.getId(), item.getTitle(), item.getDescription(), item.getType(), item.getStatus(), item.getPriority(), item.getStoryPoints(), projectId, createdById, item.getCreatedAt(), item.getUpdatedAt());
    }
}