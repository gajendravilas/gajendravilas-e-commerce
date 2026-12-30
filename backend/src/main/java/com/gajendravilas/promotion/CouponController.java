package com.gajendravilas.promotion;

import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/coupons")
@RequiredArgsConstructor
@Tag(name = "Coupons", description = "Coupon validation and discount calculation")
public class CouponController {
    private final CouponService couponService;

    @PostMapping("/validate")
    @Operation(summary = "Validate a coupon code against an order subtotal")
    public ResponseEntity<ApiResponse<Map<String, Object>>> validate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ValidateCouponRequest req
    ) {
        CouponService.CouponEvaluation eval = couponService.evaluate(
                req.getCode(),
                req.getSubtotal(),
                principal != null ? principal.getId() : null,
                principal != null ? principal.getEmail() : req.getEmail()
        );
        return ResponseEntity.ok(ApiResponse.ok("Coupon applied", Map.of(
                "code", eval.coupon().getCode(),
                "description", eval.coupon().getDescription() != null ? eval.coupon().getDescription() : "",
                "discountAmount", eval.discountAmount()
        )));
    }

    @Data
    public static class ValidateCouponRequest {
        @NotBlank
        private String code;
        @NotNull @DecimalMin("0.01")
        private BigDecimal subtotal;
        private String email;
    }
}
