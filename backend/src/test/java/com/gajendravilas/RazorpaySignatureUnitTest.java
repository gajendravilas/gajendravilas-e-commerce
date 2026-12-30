package com.gajendravilas;

import com.gajendravilas.payment.RazorpayPaymentGateway;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class RazorpaySignatureUnitTest {

    @Test
    void verifiesValidAndInvalidCheckoutSignatures() {
        RazorpayPaymentGateway gw = new RazorpayPaymentGateway(
                false, "rzp_test_key", "secret_123", "whsec_456", "https://api.razorpay.com/v1");

        String orderId = "order_ABC123";
        String paymentId = "pay_XYZ789";
        String validSig = RazorpayPaymentGateway.hmacSha256Hex(orderId + "|" + paymentId, "secret_123");

        assertThat(gw.verifyCheckoutSignature(orderId, paymentId, validSig)).isTrue();
        assertThat(gw.verifyCheckoutSignature(orderId, paymentId, "tampered_signature")).isFalse();
        assertThat(gw.verifyCheckoutSignature(orderId, "pay_OTHER", validSig)).isFalse();
    }

    @Test
    void verifiesValidAndInvalidWebhookSignatures() {
        RazorpayPaymentGateway gw = new RazorpayPaymentGateway(
                false, "rzp_test_key", "secret_123", "whsec_456", "https://api.razorpay.com/v1");

        String payload = "{\"event\":\"payment.captured\",\"payload\":{\"payment\":{\"entity\":{\"id\":\"pay_1\",\"order_id\":\"order_1\"}}}}";
        String validSig = RazorpayPaymentGateway.hmacSha256Hex(payload, "whsec_456");

        assertThat(gw.verifyWebhookSignature(payload, validSig)).isTrue();
        assertThat(gw.verifyWebhookSignature(payload, "bad_sig")).isFalse();
        assertThat(gw.verifyWebhookSignature(payload + " ", validSig)).isFalse();
    }
}
