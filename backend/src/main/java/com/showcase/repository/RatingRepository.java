package com.showcase.repository;

import com.showcase.model.ComponentRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<ComponentRating, Long> {

    List<ComponentRating> findByComponentId(Long componentId);

    Optional<ComponentRating> findByComponentIdAndUserId(Long componentId, Long userId);

    @Query("SELECT AVG(r.rating) FROM ComponentRating r WHERE r.component.id = :componentId")
    Double getAverageRating(@Param("componentId") Long componentId);

    @Query("SELECT COUNT(r) FROM ComponentRating r WHERE r.component.id = :componentId")
    Integer getTotalRatings(@Param("componentId") Long componentId);
}
