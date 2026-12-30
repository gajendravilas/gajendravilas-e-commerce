package com.gajendravilas.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {
    Optional<Product> findBySlugAndDeletedAtIsNull(String slug);
    Optional<Product> findByIdAndDeletedAtIsNull(UUID id);
    boolean existsBySlug(String slug);

    @Query("""
            SELECT DISTINCT p FROM Product p
            LEFT JOIN p.variants v
            WHERE p.deletedAt IS NULL AND p.active = true AND p.published = true
              AND p.category.active = true
              AND (:categorySlug IS NULL OR p.category.slug = :categorySlug)
              AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(COALESCE(p.shortDescription, '')) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:bestSeller IS NULL OR p.bestSeller = :bestSeller)
              AND (:featured IS NULL OR p.featured = :featured)
              AND (:festivalSpecial IS NULL OR p.festivalSpecial = :festivalSpecial)
              AND (:giftHamper IS NULL OR p.giftHamper = :giftHamper)
              AND (:minPrice IS NULL OR v.sellingPrice >= :minPrice)
              AND (:maxPrice IS NULL OR v.sellingPrice <= :maxPrice)
            """)
    Page<Product> searchStorefront(
            @Param("categorySlug") String categorySlug,
            @Param("search") String search,
            @Param("bestSeller") Boolean bestSeller,
            @Param("featured") Boolean featured,
            @Param("festivalSpecial") Boolean festivalSpecial,
            @Param("giftHamper") Boolean giftHamper,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable pageable
    );

    List<Product> findTop8ByCategoryIdAndIdNotAndActiveTrueAndPublishedTrueAndDeletedAtIsNull(UUID categoryId, UUID excludeId);

    Page<Product> findByDeletedAtIsNull(Pageable pageable);
}
