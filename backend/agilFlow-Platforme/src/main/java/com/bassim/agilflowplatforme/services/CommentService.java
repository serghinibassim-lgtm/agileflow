package com.bassim.agilflowplatforme.services;

import com.bassim.agilflowplatforme.dto.comment.CommentResponse;
import com.bassim.agilflowplatforme.dto.comment.CreateCommentRequest;
import com.bassim.agilflowplatforme.entities.Comment;
import com.bassim.agilflowplatforme.entities.Task;
import com.bassim.agilflowplatforme.entities.User;
import com.bassim.agilflowplatforme.exception.ResourceNotFoundException;
import com.bassim.agilflowplatforme.mappers.CommentMapper;
import com.bassim.agilflowplatforme.repositories.CommentRepository;
import com.bassim.agilflowplatforme.repositories.TaskRepository;
import com.bassim.agilflowplatforme.repositories.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class CommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public CommentService(CommentRepository commentRepository, TaskRepository taskRepository, UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<CommentResponse> findAll() {
        return commentRepository.findAll().stream()
                .map(CommentMapper::toResponse)
                .toList();
    }

    public CommentResponse findById(UUID id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with id: " + id));
        return CommentMapper.toResponse(comment);
    }

    public CommentResponse create(CreateCommentRequest request) {
        Comment comment = CommentMapper.toEntity(request);
        if (request.taskId() != null) {
            Task task = taskRepository.findById(request.taskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + request.taskId()));
            comment.setTask(task);
        }
        if (request.authorId() != null) {
            User author = userRepository.findById(request.authorId()).orElse(null);
            comment.setAuthor(author);
        }
        return CommentMapper.toResponse(commentRepository.save(comment));
    }

    public void deleteById(UUID id) {
        if (!commentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Comment not found with id: " + id);
        }
        commentRepository.deleteById(id);
    }
}