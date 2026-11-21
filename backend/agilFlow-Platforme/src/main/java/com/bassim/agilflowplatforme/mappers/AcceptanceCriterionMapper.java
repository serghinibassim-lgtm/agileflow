package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.acceptancecriterion.AcceptanceCriterionResponse;
import com.bassim.agilflowplatforme.dto.acceptancecriterion.CreateAcceptanceCriterionRequest;
import com.bassim.agilflowplatforme.entities.AcceptanceCriterion;

import java.util.UUID;

public class AcceptanceCriterionMapper {

    public static AcceptanceCriterion toEntity(CreateAcceptanceCriterionRequest request) {
        if (request == null) return null;
        AcceptanceCriterion ac = new AcceptanceCriterion();
        ac.setDescription(request.description());
        return ac;
    }

    public static AcceptanceCriterionResponse toResponse(AcceptanceCriterion ac) {
        if (ac == null) return null;
        UUID backlogItemId = ac.getBacklogItem() == null ? null : ac.getBacklogItem().getId();
        return new AcceptanceCriterionResponse(ac.getId(), ac.getDescription(), ac.isCompleted(), backlogItemId);
    }
}