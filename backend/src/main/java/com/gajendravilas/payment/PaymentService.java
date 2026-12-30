package com.gajendravilas.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.AuditService;
import com.gajendravilas.order.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {
    private final PaymentGateway paymentGateway;
    private final PaymentRepository paymentRepository;
    private final PaymentWebhookEventRepository webhookEventRepository;
    private final RefundRepository refundRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final AuditService auditService;
    private final ObjectMapper objectMapper;

    @Transactional
    public OrderDtos.OrderDto verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        Payment payment = paymentRepository.findByGatewayOrderId(razorpayOrderId)
                .orElseThrow(() -> ApiException.notFound("Payment order not found"));

        Order order = orderRepository.findById(payment.getOrderId())
                .orElseThrow(() -> ApiException.notFound("Associated order not found"));

        // Idempotent: if already captured, return order directly
        if ("CAPTURED".equalsIgnoreCase(payment.getStatus())) {
            return orderService.toDto(order);
        }

        boolean valid = paymentGateway.verifyCheckoutSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
        if (!valid) {
            payment.setStatus("FAILED");
            payment.setFailureReason("Invalid Razorpay payment signature");
            paymentRepository.save(payment);
            auditService.record(null, order.getCustomerEmail(), "PAYMENT_SIGNATURE_FAILED", "PAYMENT",
                    razorpayOrderId, "Rejected invalid Razorpay signature");
            throw ApiException.badRequest("Payment signature verification failed");
        }

        markPaymentCaptured(payment, order, razorpayPaymentId, razorpaySignature, "razorpay_checkout");
        return orderService.toDto(order);
    }

    @Transactional
    public void handleRazorpayWebhook(String rawPayload, String signatureHeader, String eventIdHeader) {
        boolean sigValid = paymentGateway.verifyWebhookSignature(rawPayload, signatureHeader);
        String eventType = "unknown";
        String eventId = (eventIdHeader != null && !eventIdHeader.isBlank())
                ? eventIdHeader
                : RazorpayPaymentGateway.hmacSha256Hex(rawPayload, "event-hash");

        JsonNode root = null;
        try {
            root = objectMapper.readTree(rawPayload);
            if (root.has("event")) {
                eventType = root.get("event").asText();
            }
        } catch (Exception ex) {
            log.warn("Invalid JSON in Razorpay webhook", ex);
        }

        // Duplicate webhook prevention (idempotency)
        if (webhookEventRepository.existsByGatewayEventId(eventId)) {
            log.info("Ignoring duplicate Razorpay webhook event {}", eventId);
            return;
        }

        PaymentWebhookEvent eventRecord = webhookEventRepository.save(PaymentWebhookEvent.builder()
                .gateway("RAZORPAY")
                .gatewayEventId(eventId)
                .eventType(eventType)
                .signatureValid(sigValid)
                .payload(rawPayload)
                .processed(false)
                .build());

        if (!sigValid) {
            eventRecord.setErrorMessage("Invalid X-Razorpay-Signature");
            webhookEventRepository.save(eventRecord);
            throw ApiException.unauthorized("Invalid webhook signature");
        }

        final String finalEventType = eventType;
        if (root != null) {
            JsonNode paymentEntity = root.path("payload").path("payment").path("entity");
            String gwOrderId = paymentEntity.path("order_id").asText(null);
            String gwPaymentId = paymentEntity.path("id").asText(null);
            String method = paymentEntity.path("method").asText(null);

            if (gwOrderId != null) {
                paymentRepository.findByGatewayOrderId(gwOrderId).ifPresent(payment -> {
                    Order order = orderRepository.findById(payment.getOrderId()).orElse(null);
                    if (order == null) return;
                    if ("payment.captured".equals(finalEventType) || "order.paid".equals(finalEventType)) {
                        if (!"CAPTURED".equalsIgnoreCase(payment.getStatus())) {
                            markPaymentCaptured(payment, order, gwPaymentId, signatureHeader, method != null ? method : "webhook");
                        }
                    } else if ("payment.failed".equals(finalEventType)) {
                        payment.setStatus("FAILED");
                        payment.setFailureReason(paymentEntity.path("error_description").asText("Payment failed at gateway"));
                        paymentRepository.save(payment);
                        order.setPaymentStatus("FAILED");
                        orderRepository.save(order);
                    }
                });
            }
        }

        eventRecord.setProcessed(true);
        eventRecord.setProcessedAt(Instant.now());
        webhookEventRepository.save(eventRecord);
    }

    @Transactional
    public Refund initiateRefund(UUID orderId, BigDecimal requestedAmount, String reason, UUID adminId, String adminEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        Payment payment = paymentRepository.findByOrderIdOrderByCreatedAtDesc(orderId).stream()
                .filter(p -> "CAPTURED".equalsIgnoreCase(p.getStatus()))
                .findFirst()
                .orElseThrow(() -> ApiException.badRequest("No captured online payment found for this order"));

        BigDecimal refundAmount = (requestedAmount != null && requestedAmount.compareTo(BigDecimal.ZERO) > 0)
                ? requestedAmount
                : payment.getAmount();
        if (refundAmount.compareTo(payment.getAmount()) > 0) {
            throw ApiException.badRequest("Refund amount cannot exceed captured payment amount");
        }

        String gwRefundId = paymentGateway.initiateRefund(payment.getGatewayPaymentId(), refundAmount, reason);
        Refund refund = refundRepository.save(Refund.builder()
                .orderId(order.getId())
                .paymentId(payment.getId())
                .gatewayRefundId(gwRefundId)
                .amount(refundAmount)
                .reason(reason)
                .status("PROCESSED")
                .initiatedBy(adminId)
                .completedAt(Instant.now())
                .build());

        OrderStatus prev = order.getStatus();
        order.setStatus(OrderStatus.REFUNDED);
        order.setPaymentStatus("REFUNDED");
        order.getStatusHistory().add(OrderStatusHistory.builder()
                .order(order)
                .fromStatus(prev.name())
                .toStatus(OrderStatus.REFUNDED.name())
                .note("Refund processed (" + gwRefundId + "): " + reason)
                .changedBy(adminId)
                .build());
        orderRepository.save(order);

        payment.setStatus("REFUNDED");
        paymentRepository.save(payment);

        auditService.record(adminId, adminEmail, "REFUND_PROCESSED", "ORDER", order.getOrderNumber(),
                "Amount: ₹" + refundAmount + ", RefundId: " + gwRefundId);
        return refund;
    }

    private void markPaymentCaptured(Payment payment, Order order, String gatewayPaymentId, String signature, String method) {
        payment.setGatewayPaymentId(gatewayPaymentId);
        payment.setGatewaySignature(signature);
        payment.setMethod(method);
        payment.setStatus("CAPTURED");
        payment.setVerifiedAt(Instant.now());
        paymentRepository.save(payment);

        OrderStatus prev = order.getStatus();
        order.setPaymentStatus("PAID");
        if (order.getStatus() == OrderStatus.PAYMENT_PENDING || order.getStatus() == OrderStatus.PENDING) {
            order.setStatus(OrderStatus.CONFIRMED);
            order.getStatusHistory().add(OrderStatusHistory.builder()
                    .order(order)
                    .fromStatus(prev.name())
                    .toStatus(OrderStatus.CONFIRMED.name())
                    .note("Payment verified (" + gatewayPaymentId + ")")
                    .build());
        }
        orderRepository.save(order);
        auditService.record(order.getUserId(), order.getCustomerEmail(), "PAYMENT_CAPTURED", "ORDER",
                order.getOrderNumber(), "Gateway payment " + gatewayPaymentId + " verified");
    }
}
