package com.showcase.repository;

import com.showcase.model.Component;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComponentRepository extends JpaRepository<Component, Long> {

    Optional<Component> findBySlug(String slug);

    Page<Component> findByCategoryId(Long categoryId, Pageable pageable);

    Page<Component> findByAuthorId(Long authorId, Pageable pageable);

    Page<Component> findByStatus(Component.Status status, Pageable pageable);

    Page<Component> findByFramework(String framework, Pageable pageable);

    @Query("SELECT c FROM Component c WHERE c.status = 'PUBLISHED' AND " +
           "(LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.framework) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Component> searchByNameOrFramework(@Param("query") String query, Pageable pageable);

    @Query("SELECT COUNT(c) FROM Component c WHERE c.category.id = :categoryId")
    Long countByCategoryId(@Param("categoryId") Long categoryId);

    List<Component> findTop10ByStatusOrderByDownloadCountDesc(Component.Status status);

    boolean existsBySlug(String slug);
}
