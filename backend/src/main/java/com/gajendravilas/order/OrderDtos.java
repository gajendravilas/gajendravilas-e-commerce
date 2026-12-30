package com.gajendravilas.order;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class OrderDtos {

    @Data
    public static class CheckoutRequest {
        @NotBlank(message = "Customer name is required")
        private String customerName;
        @NotBlank @Email
        private String customerEmail;
        @NotBlank(message = "Phone number is required")
        private String customerPhone;

        @NotBlank
        private String fulfillmentType; // DELIVERY or PICKUP
        private UUID storeId;

        private String deliveryAddressLine1;
        private String deliveryAddressLine2;
        private String deliveryCity;
        private String deliveryState;
        private String deliveryPincode;

        private LocalDate deliveryDate;
        private String deliverySlotLabel;
        private String specialInstructions;

        private String couponCode;
        @NotBlank
        private String paymentMethod; // RAZORPAY or COD
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CheckoutResponse {
        private OrderDto order;
        private String razorpayKeyId;
        private String razorpayOrderId;
        private long amountInPaise;
        private String currency;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {
        private UUID id;
        private UUID productId;
        private UUID variantId;
        private String productName;
        private String variantLabel;
        private String sku;
        private String imageUrl;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal taxPercent;
        private BigDecimal taxAmount;
        private BigDecimal lineTotal;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusHistoryDto {
        private String fromStatus;
        private String toStatus;
        private String note;
        private Instant createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderDto {
        private UUID id;
        private String orderNumber;
        private UUID userId;
        private UUID storeId;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private String fulfillmentType;
        private String deliveryAddressLine1;
        private String deliveryAddressLine2;
        private String deliveryCity;
        private String deliveryState;
        private String deliveryPincode;
        private LocalDate deliveryDate;
        private String deliverySlotLabel;
        private String specialInstructions;
        private BigDecimal subtotal;
        private BigDecimal taxAmount;
        private BigDecimal deliveryCharge;
        private BigDecimal discountAmount;
        private String couponCode;
        private BigDecimal totalAmount;
        private String paymentMethod;
        private String paymentStatus;
        private OrderStatus status;
        private String cancellationReason;
        private Instant createdAt;
        private List<OrderItemDto> items;
        private List<StatusHistoryDto> statusHistory;
    }

    @Data
    public static class UpdateStatusRequest {
        @NotBlank
        private String status;
        private String note;
    }

    @Data
    public static class CancelOrderRequest {
        @NotBlank
        private String reason;
    }

    @Data
    public static class RefundRequest {
        private BigDecimal amount;
        @NotBlank
        private String reason;
    }
}
