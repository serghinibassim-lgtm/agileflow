package com.bassim.agilflowplatforme.mappers;

import com.bassim.agilflowplatforme.dto.comment.CommentResponse;
import com.bassim.agilflowplatforme.dto.comment.CreateCommentRequest;
import com.bassim.agilflowplatforme.entities.Comment;

import java.util.UUID;

public class CommentMapper {

    public static Comment toEntity(CreateCommentRequest request) {
        if (request == null) return null;
        Comment c = new Comment();
        c.setContent(request.content());
        return c;
    }

    public static CommentResponse toResponse(Comment c) {
        if (c == null) return null;
        UUID taskId = c.getTask() == null ? null : c.getTask().getId();
        String authorId = c.getAuthor() == null ? null : c.getAuthor().getUser_id();
        return new CommentResponse(c.getId(), c.getContent(), taskId, authorId, c.getCreatedAt());
    }
}