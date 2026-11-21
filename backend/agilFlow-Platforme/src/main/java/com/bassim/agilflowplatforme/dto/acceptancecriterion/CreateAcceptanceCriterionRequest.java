package com.bassim.agilflowplatforme.dto.acceptancecriterion;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateAcceptanceCriterionRequest(
        @NotBlank String description,
        @NotNull UUID backlogItemId
) {}