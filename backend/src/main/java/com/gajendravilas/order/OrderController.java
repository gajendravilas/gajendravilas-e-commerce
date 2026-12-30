package com.gajendravilas.order;

import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.common.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Checkout & Orders", description = "Checkout, customer order history, and public order tracking")
public class OrderController {
    private final OrderService orderService;

    @PostMapping("/checkout")
    @Operation(summary = "Create an order from the active cart (authenticated or guest)")
    public ResponseEntity<ApiResponse<OrderDtos.CheckoutResponse>> checkout(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "X-Guest-Token", required = false) String guestToken,
            @RequestHeader(value = "X-Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody OrderDtos.CheckoutRequest req
    ) {
        OrderDtos.CheckoutResponse res = orderService.checkout(
                principal != null ? principal.getId() : null, guestToken, idempotencyKey, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Order placed successfully", res));
    }

    @GetMapping("/orders")
    @Operation(summary = "List authenticated customer's orders")
    public ResponseEntity<ApiResponse<PageResponse<OrderDtos.OrderDto>>> myOrders(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getCustomerOrders(principal.getId(), page, size)));
    }

    @GetMapping("/orders/{orderId}")
    @Operation(summary = "Get details of a specific customer order")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDto>> orderDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID orderId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getCustomerOrderDetail(principal.getId(), orderId)));
    }

    @GetMapping("/orders/track/{orderNumber}")
    @Operation(summary = "Track order status by order number")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDto>> trackOrder(@PathVariable String orderNumber) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrderByNumber(orderNumber)));
    }
}
