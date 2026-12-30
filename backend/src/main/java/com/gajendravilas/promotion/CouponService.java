package com.gajendravilas.promotion;

import com.gajendravilas.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CouponService {
    private final CouponRepository couponRepository;
    private final CouponRedemptionRepository redemptionRepository;

    @Transactional(readOnly = true)
    public CouponEvaluation evaluate(String rawCode, BigDecimal subtotal, UUID userId, String email) {
        if (rawCode == null || rawCode.isBlank()) {
            return new CouponEvaluation(null, BigDecimal.ZERO);
        }
        Coupon coupon = couponRepository.findByCodeIgnoreCase(rawCode.trim())
                .orElseThrow(() -> ApiException.badRequest("Invalid coupon code"));

        Instant now = Instant.now();
        if (!coupon.isActive()) {
            throw ApiException.badRequest("This coupon is no longer active");
        }
        if (now.isBefore(coupon.getStartsAt()) || now.isAfter(coupon.getExpiresAt())) {
            throw ApiException.badRequest("This coupon has expired or is not yet valid");
        }
        if (coupon.getUsageLimit() != null && coupon.getTimesUsed() >= coupon.getUsageLimit()) {
            throw ApiException.badRequest("This coupon has reached its maximum usage limit");
        }
        if (subtotal.compareTo(coupon.getMinOrderValue()) < 0) {
            throw ApiException.badRequest("Minimum order value of ₹" + coupon.getMinOrderValue() + " is required for " + coupon.getCode());
        }
        if (userId != null) {
            long used = redemptionRepository.countByCouponIdAndUserId(coupon.getId(), userId);
            if (used >= coupon.getPerCustomerLimit()) {
                throw ApiException.badRequest("You have already used this coupon the maximum number of times");
            }
        } else if (email != null && !email.isBlank()) {
            long used = redemptionRepository.countByCouponIdAndCustomerEmailIgnoreCase(coupon.getId(), email.trim());
            if (used >= coupon.getPerCustomerLimit()) {
                throw ApiException.badRequest("This email has already redeemed this coupon");
            }
        }

        BigDecimal discount;
        if ("PERCENTAGE".equalsIgnoreCase(coupon.getDiscountType())) {
            discount = subtotal.multiply(coupon.getDiscountValue())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscountAmount() != null && discount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                discount = coupon.getMaxDiscountAmount();
            }
        } else {
            discount = coupon.getDiscountValue();
        }
        if (discount.compareTo(subtotal) > 0) {
            discount = subtotal;
        }
        return new CouponEvaluation(coupon, discount.setScale(2, RoundingMode.HALF_UP));
    }

    @Transactional
    public void recordRedemption(Coupon coupon, UUID orderId, UUID userId, String email, BigDecimal discountApplied) {
        if (coupon == null) return;
        coupon.setTimesUsed(coupon.getTimesUsed() + 1);
        couponRepository.save(coupon);
        redemptionRepository.save(CouponRedemption.builder()
                .couponId(coupon.getId())
                .orderId(orderId)
                .userId(userId)
                .customerEmail(email)
                .discountApplied(discountApplied)
                .build());
    }

    public record CouponEvaluation(Coupon coupon, BigDecimal discountAmount) {}
}
