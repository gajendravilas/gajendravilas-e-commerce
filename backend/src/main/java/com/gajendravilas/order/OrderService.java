package com.gajendravilas.order;

import com.gajendravilas.cart.Cart;
import com.gajendravilas.cart.CartItem;
import com.gajendravilas.cart.CartService;
import com.gajendravilas.catalog.Product;
import com.gajendravilas.catalog.ProductVariant;
import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.AuditService;
import com.gajendravilas.common.PageResponse;
import com.gajendravilas.content.ApplicationSetting;
import com.gajendravilas.content.ApplicationSettingRepository;
import com.gajendravilas.inventory.InventoryService;
import com.gajendravilas.payment.Payment;
import com.gajendravilas.payment.PaymentGateway;
import com.gajendravilas.payment.PaymentRepository;
import com.gajendravilas.promotion.CouponService;
import com.gajendravilas.store.DeliveryZone;
import com.gajendravilas.store.DeliveryZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final CartService cartService;
    private final InventoryService inventoryService;
    private final CouponService couponService;
    private final DeliveryZoneRepository deliveryZoneRepository;
    private final ApplicationSettingRepository settingRepository;
    private final PaymentGateway paymentGateway;
    private final PaymentRepository paymentRepository;
    private final AuditService auditService;

    @Transactional
    public OrderDtos.CheckoutResponse checkout(
            UUID userId,
            String guestToken,
            String idempotencyKey,
            OrderDtos.CheckoutRequest req
    ) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<Order> existing = orderRepository.findByIdempotencyKey(idempotencyKey.trim());
            if (existing.isPresent()) {
                return buildCheckoutResponse(existing.get());
            }
        }

        Cart cart = cartService.resolveOrCreateCart(userId, guestToken);
        if (cart.getItems().isEmpty()) {
            throw ApiException.badRequest("Your shopping bag is empty");
        }

        boolean isPickup = "PICKUP".equalsIgnoreCase(req.getFulfillmentType());
        boolean isCod = "COD".equalsIgnoreCase(req.getPaymentMethod());

        if (isCod && !settingBool("checkout.cod_enabled", true)) {
            throw ApiException.badRequest("Cash on Delivery is currently disabled by store administration");
        }

        // Compute authoritative server-side subtotal & tax
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal taxTotal = BigDecimal.ZERO;
        for (CartItem item : cart.getItems()) {
            ProductVariant v = item.getVariant();
            if (!v.isActive() || !v.getProduct().isActive() || !v.getProduct().isPublished()) {
                throw ApiException.badRequest(v.getProduct().getName() + " is no longer available");
            }
            BigDecimal lineSub = v.getSellingPrice().multiply(BigDecimal.valueOf(item.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTax = lineSub.multiply(v.getTaxPercent()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineSub);
            taxTotal = taxTotal.add(lineTax);
        }

        // Enforce configurable global minimum order amount (default Rs. 500)
        BigDecimal globalMinOrder = settingDecimal("checkout.min_order_amount", "500.00");
        if (subtotal.compareTo(globalMinOrder) < 0) {
            throw ApiException.badRequest("Minimum order value is ₹" + globalMinOrder.stripTrailingZeros().toPlainString()
                    + ". Please add ₹" + globalMinOrder.subtract(subtotal).setScale(2, RoundingMode.HALF_UP) + " more to checkout.");
        }

        // Validate delivery zone & delivery charge
        BigDecimal deliveryCharge = BigDecimal.ZERO;
        if (!isPickup) {
            if (req.getDeliveryAddressLine1() == null || req.getDeliveryAddressLine1().isBlank()
                    || req.getDeliveryPincode() == null || req.getDeliveryPincode().isBlank()) {
                throw ApiException.badRequest("Delivery address and pincode are required for home delivery");
            }
            Optional<DeliveryZone> zoneOpt = deliveryZoneRepository.findByPincodeAndActiveTrue(req.getDeliveryPincode().trim());
            BigDecimal minOrder;
            BigDecimal fee;
            BigDecimal freeThreshold;
            if (zoneOpt.isPresent()) {
                DeliveryZone z = zoneOpt.get();
                if (isCod && !z.isCodAvailable()) {
                    throw ApiException.badRequest("Cash on Delivery is not available for pincode " + z.getPincode());
                }
                minOrder = z.getMinOrderAmount();
                fee = z.getDeliveryFee();
                freeThreshold = z.getFreeDeliveryThreshold();
            } else {
                minOrder = settingDecimal("checkout.min_order_amount", "150.00");
                fee = settingDecimal("checkout.default_delivery_fee", "60.00");
                freeThreshold = settingDecimal("checkout.free_delivery_threshold", "999.00");
            }
            if (subtotal.compareTo(minOrder) < 0) {
                throw ApiException.badRequest("Minimum order subtotal of ₹" + minOrder + " is required for delivery");
            }
            deliveryCharge = subtotal.compareTo(freeThreshold) >= 0 ? BigDecimal.ZERO : fee;
        }

        // Validate coupon server-side
        String codeToUse = (req.getCouponCode() != null && !req.getCouponCode().isBlank())
                ? req.getCouponCode()
                : cart.getCouponCode();
        CouponService.CouponEvaluation couponEval = couponService.evaluate(codeToUse, subtotal, userId, req.getCustomerEmail());
        BigDecimal discount = couponEval.discountAmount();

        BigDecimal totalAmount = subtotal.subtract(discount).add(taxTotal).add(deliveryCharge)
                .max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);

        String orderNumber = generateOrderNumber();

        // Concurrency-safe inventory deduction
        for (CartItem item : cart.getItems()) {
            inventoryService.deductForOrder(item.getVariant().getId(), item.getQuantity(), orderNumber, userId);
        }

        OrderStatus initialStatus = isCod ? OrderStatus.CONFIRMED : OrderStatus.PAYMENT_PENDING;
        Order order = Order.builder()
                .orderNumber(orderNumber)
                .idempotencyKey(idempotencyKey != null && !idempotencyKey.isBlank() ? idempotencyKey.trim() : null)
                .userId(userId)
                .storeId(req.getStoreId())
                .customerName(req.getCustomerName().trim())
                .customerEmail(req.getCustomerEmail().trim().toLowerCase())
                .customerPhone(req.getCustomerPhone().trim())
                .fulfillmentType(isPickup ? "PICKUP" : "DELIVERY")
                .deliveryAddressLine1(req.getDeliveryAddressLine1())
                .deliveryAddressLine2(req.getDeliveryAddressLine2())
                .deliveryCity(req.getDeliveryCity())
                .deliveryState(req.getDeliveryState())
                .deliveryPincode(req.getDeliveryPincode())
                .deliveryDate(req.getDeliveryDate())
                .deliverySlotLabel(req.getDeliverySlotLabel())
                .specialInstructions(req.getSpecialInstructions())
                .subtotal(subtotal)
                .taxAmount(taxTotal)
                .deliveryCharge(deliveryCharge)
                .discountAmount(discount)
                .couponCode(couponEval.coupon() != null ? couponEval.coupon().getCode() : null)
                .totalAmount(totalAmount)
                .paymentMethod(isCod ? "COD" : "RAZORPAY")
                .paymentStatus(isCod ? "PENDING" : "PENDING")
                .status(initialStatus)
                .build();

        for (CartItem ci : cart.getItems()) {
            ProductVariant v = ci.getVariant();
            Product p = v.getProduct();
            BigDecimal lineSub = v.getSellingPrice().multiply(BigDecimal.valueOf(ci.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTax = lineSub.multiply(v.getTaxPercent()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            String img = p.getImages().isEmpty() ? null : p.getImages().get(0).getImageUrl();

            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .productId(p.getId())
                    .variantId(v.getId())
                    .productNameSnapshot(p.getName())
                    .variantLabelSnapshot(v.getLabel())
                    .skuSnapshot(v.getSku())
                    .imageUrlSnapshot(img)
                    .quantity(ci.getQuantity())
                    .unitPriceSnapshot(v.getSellingPrice())
                    .taxPercentSnapshot(v.getTaxPercent())
                    .taxAmount(lineTax)
                    .lineTotal(lineSub.add(lineTax))
                    .build());
        }

        order.getStatusHistory().add(OrderStatusHistory.builder()
                .order(order)
                .fromStatus(null)
                .toStatus(initialStatus.name())
                .note(isCod ? "Order placed with Cash on Delivery" : "Order created awaiting online payment")
                .changedBy(userId)
                .build());

        order = orderRepository.saveAndFlush(order);

        if (couponEval.coupon() != null) {
            couponService.recordRedemption(couponEval.coupon(), order.getId(), userId, order.getCustomerEmail(), discount);
        }

        if (!isCod) {
            String gatewayOrderId = paymentGateway.createGatewayOrder(order.getOrderNumber(), order.getTotalAmount());
            paymentRepository.save(Payment.builder()
                    .orderId(order.getId())
                    .gateway(paymentGateway.gatewayName())
                    .gatewayOrderId(gatewayOrderId)
                    .amount(order.getTotalAmount())
                    .currency("INR")
                    .status("CREATED")
                    .build());
        }

        cartService.clearCart(cart);
        auditService.record(userId, order.getCustomerEmail(), "ORDER_CREATED", "ORDER", order.getOrderNumber(),
                "Total: ₹" + order.getTotalAmount() + ", Method: " + order.getPaymentMethod());

        return buildCheckoutResponse(order);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderDtos.OrderDto> getCustomerOrders(UUID userId, int page, int size) {
        Page<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size))));
        return PageResponse.<OrderDtos.OrderDto>builder()
                .content(orders.getContent().stream().map(this::toDto).toList())
                .page(orders.getNumber())
                .size(orders.getSize())
                .totalElements(orders.getTotalElements())
                .totalPages(orders.getTotalPages())
                .last(orders.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderDto getOrderByNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber.trim().toUpperCase())
                .orElseThrow(() -> ApiException.notFound("Order not found: " + orderNumber));
        return toDto(order);
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderDto getCustomerOrderDetail(UUID userId, UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        if (order.getUserId() == null || !order.getUserId().equals(userId)) {
            throw ApiException.forbidden("You cannot view this order");
        }
        return toDto(order);
    }

    @Transactional
    public OrderDtos.OrderDto updateStatus(UUID orderId, OrderStatus targetStatus, String note, UUID actorId, String actorEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        OrderStatus previous = order.getStatus();
        if (previous == targetStatus) {
            return toDto(order);
        }
        if (targetStatus == OrderStatus.CANCELLED && previous != OrderStatus.CANCELLED) {
            return cancelOrder(orderId, note != null ? note : "Cancelled by administrator", actorId, actorEmail);
        }
        order.setStatus(targetStatus);
        if (targetStatus == OrderStatus.DELIVERED && "COD".equalsIgnoreCase(order.getPaymentMethod())) {
            order.setPaymentStatus("PAID");
        }
        order.getStatusHistory().add(OrderStatusHistory.builder()
                .order(order)
                .fromStatus(previous.name())
                .toStatus(targetStatus.name())
                .note(note)
                .changedBy(actorId)
                .build());
        order = orderRepository.save(order);
        auditService.record(actorId, actorEmail, "ORDER_STATUS_UPDATED", "ORDER", order.getOrderNumber(),
                previous + " -> " + targetStatus);
        return toDto(order);
    }

    @Transactional
    public OrderDtos.OrderDto cancelOrder(UUID orderId, String reason, UUID actorId, String actorEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.CANCELLED || order.getStatus() == OrderStatus.REFUNDED) {
            throw ApiException.badRequest("Order in status " + order.getStatus() + " cannot be cancelled");
        }
        OrderStatus previous = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationReason(reason);
        order.setCancelledAt(Instant.now());
        order.getStatusHistory().add(OrderStatusHistory.builder()
                .order(order)
                .fromStatus(previous.name())
                .toStatus(OrderStatus.CANCELLED.name())
                .note(reason)
                .changedBy(actorId)
                .build());

        // Restore variant inventory atomically
        for (OrderItem item : order.getItems()) {
            if (item.getVariantId() != null) {
                inventoryService.restoreForCancellation(item.getVariantId(), item.getQuantity(), order.getOrderNumber(), actorId);
            }
        }

        order = orderRepository.save(order);
        auditService.record(actorId, actorEmail, "ORDER_CANCELLED", "ORDER", order.getOrderNumber(), reason);
        return toDto(order);
    }

    private OrderDtos.CheckoutResponse buildCheckoutResponse(Order order) {
        String rzpOrderId = paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId()).stream()
                .findFirst().map(Payment::getGatewayOrderId).orElse(null);
        return OrderDtos.CheckoutResponse.builder()
                .order(toDto(order))
                .razorpayKeyId("RAZORPAY".equalsIgnoreCase(order.getPaymentMethod()) ? paymentGateway.publicKey() : null)
                .razorpayOrderId(rzpOrderId)
                .amountInPaise(order.getTotalAmount().multiply(new BigDecimal("100")).longValue())
                .currency("INR")
                .build();
    }

    public OrderDtos.OrderDto toDto(Order o) {
        return OrderDtos.OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .userId(o.getUserId())
                .storeId(o.getStoreId())
                .customerName(o.getCustomerName())
                .customerEmail(o.getCustomerEmail())
                .customerPhone(o.getCustomerPhone())
                .fulfillmentType(o.getFulfillmentType())
                .deliveryAddressLine1(o.getDeliveryAddressLine1())
                .deliveryAddressLine2(o.getDeliveryAddressLine2())
                .deliveryCity(o.getDeliveryCity())
                .deliveryState(o.getDeliveryState())
                .deliveryPincode(o.getDeliveryPincode())
                .deliveryDate(o.getDeliveryDate())
                .deliverySlotLabel(o.getDeliverySlotLabel())
                .specialInstructions(o.getSpecialInstructions())
                .subtotal(o.getSubtotal())
                .taxAmount(o.getTaxAmount())
                .deliveryCharge(o.getDeliveryCharge())
                .discountAmount(o.getDiscountAmount())
                .couponCode(o.getCouponCode())
                .totalAmount(o.getTotalAmount())
                .paymentMethod(o.getPaymentMethod())
                .paymentStatus(o.getPaymentStatus())
                .status(o.getStatus())
                .cancellationReason(o.getCancellationReason())
                .createdAt(o.getCreatedAt())
                .items(o.getItems().stream().map(i -> OrderDtos.OrderItemDto.builder()
                        .id(i.getId())
                        .productId(i.getProductId())
                        .variantId(i.getVariantId())
                        .productName(i.getProductNameSnapshot())
                        .variantLabel(i.getVariantLabelSnapshot())
                        .sku(i.getSkuSnapshot())
                        .imageUrl(i.getImageUrlSnapshot())
                        .quantity(i.getQuantity())
                        .unitPrice(i.getUnitPriceSnapshot())
                        .taxPercent(i.getTaxPercentSnapshot())
                        .taxAmount(i.getTaxAmount())
                        .lineTotal(i.getLineTotal())
                        .build()).toList())
                .statusHistory(o.getStatusHistory().stream().map(h -> OrderDtos.StatusHistoryDto.builder()
                        .fromStatus(h.getFromStatus())
                        .toStatus(h.getToStatus())
                        .note(h.getNote())
                        .createdAt(h.getCreatedAt())
                        .build()).toList())
                .build();
    }

    private String generateOrderNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String rand = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "GV-" + datePart + "-" + rand;
    }

    private BigDecimal settingDecimal(String key, String fallback) {
        return settingRepository.findById(key)
                .map(ApplicationSetting::getSettingValue)
                .map(BigDecimal::new)
                .orElse(new BigDecimal(fallback));
    }

    private boolean settingBool(String key, boolean fallback) {
        return settingRepository.findById(key)
                .map(s -> Boolean.parseBoolean(s.getSettingValue()))
                .orElse(fallback);
    }
}
