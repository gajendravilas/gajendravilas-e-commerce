package com.gajendravilas.admin;

import com.gajendravilas.auth.User;
import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.auth.UserRepository;
import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.common.AuditService;
import com.gajendravilas.common.PageResponse;
import com.gajendravilas.order.*;
import com.gajendravilas.payment.PaymentService;
import com.gajendravilas.payment.Refund;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Orders & Customers", description = "Order lifecycle management, refunds, and customer directory")
public class AdminOrderCustomerController {
    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final PaymentService paymentService;
    private final UserRepository userRepository;
    private final AuditService auditService;

    @GetMapping("/orders")
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER','STORE_MANAGER')")
    @Operation(summary = "Search and filter all orders")
    public ResponseEntity<ApiResponse<PageResponse<OrderDtos.OrderDto>>> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        OrderStatus st = null;
        if (status != null && !status.isBlank()) {
            try {
                st = OrderStatus.valueOf(status.trim().toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw ApiException.badRequest("Invalid order status: " + status);
            }
        }
        String query = (q != null && !q.isBlank()) ? q.trim() : null;
        Page<Order> res = orderRepository.searchAdmin(st, query, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.<OrderDtos.OrderDto>builder()
                .content(res.getContent().stream().map(orderService::toDto).toList())
                .page(res.getNumber())
                .size(res.getSize())
                .totalElements(res.getTotalElements())
                .totalPages(res.getTotalPages())
                .last(res.isLast())
                .build()));
    }

    @PatchMapping("/orders/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER','STORE_MANAGER')")
    @Operation(summary = "Advance or update order fulfillment status")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDto>> updateOrderStatus(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.UpdateStatusRequest req
    ) {
        OrderStatus target;
        try {
            target = OrderStatus.valueOf(req.getStatus().trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw ApiException.badRequest("Invalid status: " + req.getStatus());
        }
        OrderDtos.OrderDto dto = orderService.updateStatus(id, target, req.getNote(), admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.ok("Order status updated", dto));
    }

    @PostMapping("/orders/{id}/cancel")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER')")
    @Operation(summary = "Cancel an order and restore variant inventory")
    public ResponseEntity<ApiResponse<OrderDtos.OrderDto>> cancelOrder(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.CancelOrderRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Order cancelled",
                orderService.cancelOrder(id, req.getReason(), admin.getId(), admin.getEmail())));
    }

    @PostMapping("/orders/{id}/refund")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER')")
    @Operation(summary = "Initiate a full or partial refund for a paid order")
    public ResponseEntity<ApiResponse<Refund>> refundOrder(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id,
            @Valid @RequestBody OrderDtos.RefundRequest req
    ) {
        Refund refund = paymentService.initiateRefund(id, req.getAmount(), req.getReason(), admin.getId(), admin.getEmail());
        return ResponseEntity.ok(ApiResponse.ok("Refund processed", refund));
    }

    @GetMapping("/customers")
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER','STORE_MANAGER')")
    @Operation(summary = "List and search registered customers")
    public ResponseEntity<ApiResponse<PageResponse<Map<String, Object>>>> listCustomers(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        String query = (q != null && !q.isBlank()) ? q.trim() : null;
        Page<User> users = userRepository.searchCustomers(query, PageRequest.of(page, size));
        List<Map<String, Object>> list = users.getContent().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("fullName", u.getFullName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhone());
            m.put("active", u.isActive());
            m.put("createdAt", u.getCreatedAt());
            m.put("lastLoginAt", u.getLastLoginAt());
            m.put("orderCount", orderRepository.findByUserIdOrderByCreatedAtDesc(u.getId(), PageRequest.of(0, 1)).getTotalElements());
            return m;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.<Map<String, Object>>builder()
                .content(list)
                .page(users.getNumber())
                .size(users.getSize())
                .totalElements(users.getTotalElements())
                .totalPages(users.getTotalPages())
                .last(users.isLast())
                .build()));
    }

    @PatchMapping("/customers/{id}/status")
    @Transactional
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> toggleCustomerStatus(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> body
    ) {
        User u = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("Customer not found"));
        boolean active = body.getOrDefault("active", true);
        u.setActive(active);
        userRepository.save(u);
        auditService.record(admin.getId(), admin.getEmail(), "CUSTOMER_STATUS_UPDATED", "USER", id.toString(), "active=" + active);
        return ResponseEntity.ok(ApiResponse.ok("Customer status updated", null));
    }
}
