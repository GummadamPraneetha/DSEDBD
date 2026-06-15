package com.showcase.controller;

import com.showcase.dto.RatingDTO;
import com.showcase.exception.ResourceNotFoundException;
import com.showcase.model.Component;
import com.showcase.model.ComponentRating;
import com.showcase.model.User;
import com.showcase.repository.ComponentRepository;
import com.showcase.repository.RatingRepository;
import com.showcase.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ratings")
@RequiredArgsConstructor
public class RatingController {

    private final RatingRepository ratingRepository;
    private final ComponentRepository componentRepository;
    private final UserRepository userRepository;

    @GetMapping("/component/{componentId}")
    public ResponseEntity<List<RatingDTO>> getComponentRatings(@PathVariable Long componentId) {
        List<RatingDTO> ratings = ratingRepository.findByComponentId(componentId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ratings);
    }

    @PostMapping
    public ResponseEntity<RatingDTO> createOrUpdateRating(
            @Valid @RequestBody RatingDTO dto,
            Authentication authentication) {

        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", authentication.getName()));

        Component component = componentRepository.findById(dto.getComponentId())
                .orElseThrow(() -> new ResourceNotFoundException("Component", "id", dto.getComponentId()));

        // Check if user already rated this component
        ComponentRating rating = ratingRepository
                .findByComponentIdAndUserId(dto.getComponentId(), user.getId())
                .orElse(ComponentRating.builder()
                        .component(component)
                        .user(user)
                        .build());

        rating.setRating(dto.getRating());
        rating.setReview(dto.getReview());
        ratingRepository.save(rating);

        return ResponseEntity.status(HttpStatus.CREATED).body(toDTO(rating));
    }

    private RatingDTO toDTO(ComponentRating rating) {
        return RatingDTO.builder()
                .id(rating.getId())
                .componentId(rating.getComponent().getId())
                .userId(rating.getUser().getId())
                .username(rating.getUser().getUsername())
                .rating(rating.getRating())
                .review(rating.getReview())
                .createdAt(rating.getCreatedAt())
                .build();
    }
}
