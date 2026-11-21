package com.bassim.agilflowplatforme.web;

import com.bassim.agilflowplatforme.dto.comment.CommentResponse;
import com.bassim.agilflowplatforme.dto.comment.CreateCommentRequest;
import com.bassim.agilflowplatforme.services.CommentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/comments")
public class CommentController {

    private final CommentService service;

    public CommentController(CommentService service) {
        this.service = service;
    }

    @GetMapping
    public List<CommentResponse> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public CommentResponse getById(@PathVariable UUID id) {
        return service.findById(id);
    }

    @PostMapping
    public CommentResponse create(@Valid @RequestBody CreateCommentRequest request) {
        return service.create(request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        service.deleteById(id);
    }
}