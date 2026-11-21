package com.bassim.agilflowplatforme.dto.comment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateCommentRequest(
        @NotBlank String content,
        @NotNull UUID taskId,
        @NotBlank String authorId
) {}