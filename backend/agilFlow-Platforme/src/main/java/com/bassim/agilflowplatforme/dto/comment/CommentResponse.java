package com.bassim.agilflowplatforme.dto.comment;

import java.time.LocalDateTime;
import java.util.UUID;

public record CommentResponse(
        UUID id,
        String content,
        UUID taskId,
        String authorId,
        LocalDateTime createdAt
) {}