package com.gajendravilas.promotion;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CouponRedemptionRepository extends JpaRepository<CouponRedemption, UUID> {
    long countByCouponIdAndUserId(UUID couponId, UUID userId);
    long countByCouponIdAndCustomerEmailIgnoreCase(UUID couponId, String customerEmail);
}
