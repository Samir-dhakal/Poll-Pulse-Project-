package com.pollpulse.controller;

import com.pollpulse.controller.dto.CreatePollRequest;
import com.pollpulse.controller.dto.VoteRequest;
import com.pollpulse.model.Poll;
import com.pollpulse.security.CustomUserDetails;
import com.pollpulse.service.PollService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/polls")
@CrossOrigin(origins = "${app.frontend-origin}")
public class PollController {
    private final PollService pollService;

    public PollController(PollService pollService) {
        this.pollService = pollService;
    }

    @PostMapping
    public ResponseEntity<Void> create(@Valid @RequestBody CreatePollRequest request, Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Long id = pollService.createPoll(request, userDetails.getId());
        return ResponseEntity.created(URI.create("/api/polls/" + id)).build();
    }

    @GetMapping
    public List<Poll> list() {
        return pollService.getAllPolls();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Poll> get(@PathVariable Long id) {
        Poll p = pollService.getPoll(id);
        return p == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(p);
    }

    @PostMapping("/{id}/vote")
    public ResponseEntity<?> vote(@PathVariable Long id, @Valid @RequestBody VoteRequest request,
            Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        try {
            boolean ok = pollService.vote(id, request.getOptionId(), userDetails.getId());
            return ok ? ResponseEntity.noContent().build() : ResponseEntity.badRequest().body(java.util.Map.of("error", "Failed to vote. Please try again."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/vote")
    public ResponseEntity<Void> unvote(@PathVariable Long id, Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        boolean ok = pollService.unvote(id, userDetails.getId());
        return ok ? ResponseEntity.noContent().build() : ResponseEntity.badRequest().build();
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<Void> close(@PathVariable Long id, Authentication authentication) {
        Poll poll = pollService.getPoll(id);
        if (poll == null) {
            return ResponseEntity.notFound().build();
        }
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        if (poll.getUserId() == null || !poll.getUserId().equals(userDetails.getId())) {
            return ResponseEntity.status(403).build();
        }
        boolean ok = pollService.close(id);
        return ok ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        boolean ok = pollService.deletePoll(id, userDetails.getId());
        return ok ? ResponseEntity.noContent().build() : ResponseEntity.status(403).build();
    }
}
