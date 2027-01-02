package com.gajendravilas;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gajendravilas.payment.RazorpayPaymentGateway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GajendraVilasIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullEndToEndStorefrontPaymentAndAdminSecurityFlow() throws Exception {
        // 1. Public catalog, stores, and pincode check work without authentication
        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(13));

        mockMvc.perform(get("/api/v1/stores"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(4));

        mockMvc.perform(get("/api/v1/delivery/check?pincode=626001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.serviceable").value(true))
                .andExpect(jsonPath("$.data.sameDayAvailable").value(true));

        // 2. Unauthenticated access to admin endpoints is rejected (401)
        mockMvc.perform(get("/api/v1/admin/dashboard"))
                .andExpect(status().isUnauthorized());

        // 3. Customer registration + refresh token rotation
        String customerEmail = "cust-" + UUID.randomUUID().toString().substring(0, 6) + "@example.com";
        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Ananya Sundaram",
                                "email", customerEmail,
                                "password", "SweetPass@2026",
                                "phone", "+91 9876543210"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regRes.getResponse().getContentAsString());
        String customerToken = regJson.get("data").get("accessToken").asText();
        String refreshToken = regJson.get("data").get("refreshToken").asText();

        // Customer cannot access /api/v1/admin/** (403 Forbidden)
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Rotate refresh token
        MvcResult refRes = mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isOk())
                .andReturn();
        customerToken = objectMapper.readTree(refRes.getResponse().getContentAsString())
                .get("data").get("accessToken").asText();

        // Reusing old refresh token fails (token reuse detection)
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("refreshToken", refreshToken))))
                .andExpect(status().isUnauthorized());

        // 4. Add product variant (Tirunelveli Wheat Halwa 500g = Rs. 380 x 2 = Rs. 760) to cart & apply coupon GV1978
        String variantId = "77777777-7777-7777-7777-777777777702";
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("variantId", variantId, "quantity", 2))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalItemCount").value(2))
                .andExpect(jsonPath("$.data.subtotal").value(760.00));

        mockMvc.perform(post("/api/v1/cart/coupon")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("couponCode", "GV1978"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.couponCode").value("GV1978"))
                .andExpect(jsonPath("$.data.discountAmount").value(76.00));

        // 5. Checkout with Razorpay + Idempotency Key
        String idemKey = "idem-" + UUID.randomUUID();
        Map<String, Object> checkoutBody = Map.ofEntries(
                Map.entry("customerName", "Ananya Sundaram"),
                Map.entry("customerEmail", customerEmail),
                Map.entry("customerPhone", "+91 9876543210"),
                Map.entry("fulfillmentType", "DELIVERY"),
                Map.entry("deliveryAddressLine1", "12 Temple Street"),
                Map.entry("deliveryCity", "Virudhunagar"),
                Map.entry("deliveryState", "Tamil Nadu"),
                Map.entry("deliveryPincode", "626001"),
                Map.entry("deliverySlotLabel", "Morning (10:00 AM - 1:00 PM)"),
                Map.entry("couponCode", "GV1978"),
                Map.entry("paymentMethod", "RAZORPAY")
        );
        MvcResult checkoutRes = mockMvc.perform(post("/api/v1/checkout")
                        .header("Authorization", "Bearer " + customerToken)
                        .header("X-Idempotency-Key", idemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(checkoutBody)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.order.status").value("PAYMENT_PENDING"))
                .andExpect(jsonPath("$.data.razorpayOrderId").isNotEmpty())
                .andReturn();

        JsonNode checkoutJson = objectMapper.readTree(checkoutRes.getResponse().getContentAsString());
        String orderId = checkoutJson.get("data").get("order").get("id").asText();
        String orderNumber = checkoutJson.get("data").get("order").get("orderNumber").asText();
        String rzpOrderId = checkoutJson.get("data").get("razorpayOrderId").asText();

        // Duplicate checkout with same idempotency key returns same order
        mockMvc.perform(post("/api/v1/checkout")
                        .header("Authorization", "Bearer " + customerToken)
                        .header("X-Idempotency-Key", idemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(checkoutBody)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.order.orderNumber").value(orderNumber));

        // 6. Verify payment: tampered signature rejected, valid signature confirms order
        String rzpPayId = "pay_test_" + UUID.randomUUID().toString().substring(0, 8);
        mockMvc.perform(post("/api/v1/payments/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "razorpayOrderId", rzpOrderId,
                                "razorpayPaymentId", rzpPayId,
                                "razorpaySignature", "invalid_sig"
                        ))))
                .andExpect(status().isBadRequest());

        String validSig = RazorpayPaymentGateway.hmacSha256Hex(rzpOrderId + "|" + rzpPayId, "rzp_test_unit_secret");
        mockMvc.perform(post("/api/v1/payments/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "razorpayOrderId", rzpOrderId,
                                "razorpayPaymentId", rzpPayId,
                                "razorpaySignature", validSig
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.data.paymentStatus").value("PAID"));

        // 7. Webhook verification & duplicate idempotency
        String webhookPayload = "{\"event\":\"payment.captured\",\"payload\":{\"payment\":{\"entity\":{\"id\":\""
                + rzpPayId + "\",\"order_id\":\"" + rzpOrderId + "\",\"method\":\"upi\"}}}}";
        String webhookSig = RazorpayPaymentGateway.hmacSha256Hex(webhookPayload, "whsec_unit_test_secret");
        String eventId = "evt_" + UUID.randomUUID();

        mockMvc.perform(post("/api/v1/payments/webhook/razorpay")
                        .header("X-Razorpay-Signature", "wrong_sig")
                        .header("X-Razorpay-Event-Id", "evt_bad_" + UUID.randomUUID())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookPayload))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/payments/webhook/razorpay")
                        .header("X-Razorpay-Signature", webhookSig)
                        .header("X-Razorpay-Event-Id", eventId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookPayload))
                .andExpect(status().isOk());

        // Duplicate webhook with same event ID is safely ignored
        mockMvc.perform(post("/api/v1/payments/webhook/razorpay")
                        .header("X-Razorpay-Signature", webhookSig)
                        .header("X-Razorpay-Event-Id", eventId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookPayload))
                .andExpect(status().isOk());

        // 8. Admin login, dashboard KPIs, order status progression, inventory adjust, and CSV export
        MvcResult adminLogin = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@gajendravilas.com",
                                "password", "ChangeMe@GV1978!"
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString())
                .get("data").get("accessToken").asText();

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalOrders").value(1));

        mockMvc.perform(patch("/api/v1/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "PREPARING",
                                "note", "Fresh batch started in Virudhunagar kitchen"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PREPARING"));

        mockMvc.perform(post("/api/v1/admin/inventory/" + variantId + "/adjust")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "delta", 15,
                                "reason", "Morning kitchen restock"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.stockQuantity").value(53)); // 40 - 2 + 15

        // Export CSV & Excel
        MvcResult csvRes = mockMvc.perform(get("/api/v1/admin/reports/orders/csv")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(csvRes.getResponse().getContentAsString()).contains(orderNumber);

        mockMvc.perform(get("/api/v1/admin/reports/orders/xlsx")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // Refund order
        mockMvc.perform(post("/api/v1/admin/orders/" + orderId + "/refund")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "Customer requested test refund"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PROCESSED"));

        // Customer can track order by order number
        mockMvc.perform(get("/api/v1/orders/track/" + orderNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REFUNDED"));

        // 9. Customer Mobile Number + OTP Login flow
        MvcResult otpReqRes = mockMvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("phone", "9876501234"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.phone").value("+919876501234"))
                .andExpect(jsonPath("$.data.demoOtp").isNotEmpty())
                .andReturn();
        String demoOtp = objectMapper.readTree(otpReqRes.getResponse().getContentAsString())
                .get("data").get("demoOtp").asText();

        // Wrong OTP is rejected
        mockMvc.perform(post("/api/v1/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("phone", "9876501234", "otp", "000000"))))
                .andExpect(status().isUnauthorized());

        // Valid OTP creates customer & returns JWT
        mockMvc.perform(post("/api/v1/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "phone", "9876501234",
                                "otp", demoOtp,
                                "fullName", "Senthil Murugan"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.user.fullName").value("Senthil Murugan"))
                .andExpect(jsonPath("$.data.user.phone").value("+919876501234"));
    }
}
