package com.bassim.agilflowplatforme.dto.acceptancecriterion;

import java.util.UUID;

public record AcceptanceCriterionResponse(
        UUID id,
        String description,
        boolean completed,
        UUID backlogItemId
) {}