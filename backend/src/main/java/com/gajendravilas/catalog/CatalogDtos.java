package com.gajendravilas.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class CatalogDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryDto {
        private UUID id;
        private String name;
        private String slug;
        private String groupName;
        private String tagline;
        private String description;
        private String imageUrl;
        private int displayOrder;
        private boolean active;
        private boolean featured;
    }

    @Data
    public static class CategoryUpsertRequest {
        @NotBlank @Size(max = 120)
        private String name;
        @Size(max = 140)
        private String slug;
        @Size(max = 80)
        private String groupName;
        @Size(max = 180)
        private String tagline;
        private String description;
        @Size(max = 500)
        private String imageUrl;
        private int displayOrder;
        private boolean active = true;
        private boolean featured = false;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductImageDto {
        private UUID id;
        private String imageUrl;
        private String altText;
        private boolean primary;
        private int displayOrder;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VariantDto {
        private UUID id;
        private String sku;
        private String label;
        private int weightGrams;
        private BigDecimal mrp;
        private BigDecimal sellingPrice;
        private BigDecimal taxPercent;
        private boolean defaultVariant;
        private boolean active;
        private int availableStock;
        private boolean inStock;
        private boolean lowStock;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductDto {
        private UUID id;
        private UUID categoryId;
        private String categoryName;
        private String categorySlug;
        private String name;
        private String slug;
        private String shortDescription;
        private String description;
        private String allergenInfo;
        private Integer shelfLifeDays;
        private String shelfLifeNote;
        private String storageInstructions;
        private boolean perishable;
        private boolean sameDayDeliveryEligible;
        private boolean vegetarian;
        private boolean featured;
        private boolean bestSeller;
        private boolean festivalSpecial;
        private boolean giftHamper;
        private boolean active;
        private boolean published;
        private BigDecimal averageRating;
        private int reviewCount;
        private BigDecimal startingPrice;
        private BigDecimal startingMrp;
        private boolean inStock;
        private List<String> ingredients;
        private List<ProductImageDto> images;
        private List<VariantDto> variants;
    }

    @Data
    public static class VariantUpsertRequest {
        private UUID id;
        @NotBlank @Size(max = 80)
        private String sku;
        @NotBlank @Size(max = 80)
        private String label;
        @Min(1)
        private int weightGrams;
        @NotNull @DecimalMin("0.01")
        private BigDecimal mrp;
        @NotNull @DecimalMin("0.01")
        private BigDecimal sellingPrice;
        @DecimalMin("0.00") @DecimalMax("28.00")
        private BigDecimal taxPercent = new BigDecimal("5.00");
        private boolean defaultVariant = false;
        private boolean active = true;
        private int initialStock = 25;
        private int lowStockThreshold = 10;
    }

    @Data
    public static class ProductUpsertRequest {
        @NotNull
        private UUID categoryId;
        @NotBlank @Size(max = 180)
        private String name;
        @Size(max = 200)
        private String slug;
        @Size(max = 320)
        private String shortDescription;
        private String description;
        @Size(max = 320)
        private String allergenInfo;
        private Integer shelfLifeDays;
        @Size(max = 180)
        private String shelfLifeNote;
        @Size(max = 320)
        private String storageInstructions;
        private boolean perishable = true;
        private boolean sameDayDeliveryEligible = true;
        private boolean vegetarian = true;
        private boolean featured = false;
        private boolean bestSeller = false;
        private boolean festivalSpecial = false;
        private boolean giftHamper = false;
        private boolean active = true;
        private boolean published = true;
        private List<String> ingredients;
        private List<String> imageUrls;
        @NotEmpty @Valid
        private List<VariantUpsertRequest> variants;
    }
}
