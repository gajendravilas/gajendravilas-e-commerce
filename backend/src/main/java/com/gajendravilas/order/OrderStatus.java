package com.gajendravilas.order;

public enum OrderStatus {
    PENDING,
    PAYMENT_PENDING,
    CONFIRMED,
    ACCEPTED,
    PREPARING,
    READY_FOR_PICKUP,
    OUT_FOR_DELIVERY,
    DELIVERED,
    CANCELLED,
    REFUND_INITIATED,
    REFUNDED
}
