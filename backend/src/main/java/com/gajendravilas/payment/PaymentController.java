package com.gajendravilas.payment;

import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.order.OrderDtos;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Razorpay payment signature verification and idempotent webhooks")
public class PaymentController {
    private final PaymentService paymentService;

    @PostMapping("/verify")
    @Operation(summary = "Verify Razorpay Checkout payment signature server-side")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDto>> verify(@Valid @RequestBody VerifyPaymentRequest req) {
        OrderDtos.OrderDto order = paymentService.verifyPayment(
                req.getRazorpayOrderId(), req.getRazorpayPaymentId(), req.getRazorpaySignature());
        return ResponseEntity.ok(ApiResponse.ok("Payment verified and order confirmed", order));
    }

    @PostMapping("/webhook/razorpay")
    @Operation(summary = "Idempotent Razorpay webhook receiver with HMAC-SHA256 verification")
    public ResponseEntity<ApiResponse<Void>> razorpayWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature,
            @RequestHeader(value = "X-Razorpay-Event-Id", required = false) String eventId
    ) {
        paymentService.handleRazorpayWebhook(rawPayload, signature, eventId);
        return ResponseEntity.ok(ApiResponse.ok("Webhook processed", null));
    }

    @Data
    public static class VerifyPaymentRequest {
        @NotBlank
        private String razorpayOrderId;
        @NotBlank
        private String razorpayPaymentId;
        @NotBlank
        private String razorpaySignature;
    }
}
