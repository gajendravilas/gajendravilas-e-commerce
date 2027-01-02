package com.gajendravilas.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class CartDtos {

    @Data
    public static class AddItemRequest {
        @NotNull
        private UUID variantId;
        @Min(1)
        private int quantity = 1;
    }

    @Data
    public static class UpdateItemRequest {
        @Min(0)
        private int quantity;
        private UUID newVariantId;
    }

    @Data
    public static class ApplyCouponRequest {
        private String couponCode;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartItemDto {
        private UUID id;
        private UUID productId;
        private String productSlug;
        private String productName;
        private String imageUrl;
        private UUID variantId;
        private String variantLabel;
        private String sku;
        private BigDecimal unitPrice;
        private BigDecimal mrp;
        private BigDecimal taxPercent;
        private int quantity;
        private BigDecimal lineSubtotal;
        private BigDecimal lineTax;
        private int availableStock;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartDto {
        private UUID cartId;
        private String guestToken;
        private int totalItemCount;
        private List<CartItemDto> items;
        private String couponCode;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal taxAmount;
        private BigDecimal estimatedDeliveryCharge;
        private BigDecimal freeDeliveryThreshold;
        private BigDecimal minOrderAmount;
        private BigDecimal totalAmount;
    }
}
