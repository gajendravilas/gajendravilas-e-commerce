package com.gajendravilas.payment;

import java.math.BigDecimal;

/**
 * Payment gateway abstraction allowing Razorpay or future payment providers.
 */
public interface PaymentGateway {
    String gatewayName();
    String publicKey();
    String createGatewayOrder(String receiptNumber, BigDecimal amountInr);
    boolean verifyCheckoutSignature(String gatewayOrderId, String gatewayPaymentId, String signature);
    boolean verifyWebhookSignature(String rawPayload, String signatureHeader);
    String initiateRefund(String gatewayPaymentId, BigDecimal amountInr, String reason);
}
