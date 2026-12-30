package com.gajendravilas.customer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProductReviewRepository extends JpaRepository<ProductReview, UUID> {
    List<ProductReview> findByProductIdAndApprovedTrueOrderByCreatedAtDesc(UUID productId);
    List<ProductReview> findTop10ByApprovedTrueOrderByCreatedAtDesc();
}
