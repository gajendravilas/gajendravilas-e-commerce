package com.gajendravilas.admin;

import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.common.AuditLog;
import com.gajendravilas.common.AuditLogRepository;
import com.gajendravilas.common.PageResponse;
import com.gajendravilas.inventory.Inventory;
import com.gajendravilas.inventory.InventoryRepository;
import com.gajendravilas.order.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Dashboard", description = "Real-time database analytics and audit logs")
public class AdminDashboardController {
    private final OrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;
    private final OrderService orderService;
    private final AuditLogRepository auditLogRepository;

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER','INVENTORY_MANAGER','ORDER_MANAGER')")
    @Operation(summary = "Get real-time dashboard KPIs, charts, low-stock items, and recent orders")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        Instant startOfToday = LocalDate.now(ZoneId.of("Asia/Kolkata"))
                .atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant();

        BigDecimal todaySales = orderRepository.sumSalesSince(startOfToday);
        BigDecimal totalRevenue = orderRepository.sumTotalRevenue();
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING)
                + orderRepository.countByStatus(OrderStatus.PAYMENT_PENDING)
                + orderRepository.countByStatus(OrderStatus.CONFIRMED)
                + orderRepository.countByStatus(OrderStatus.ACCEPTED)
                + orderRepository.countByStatus(OrderStatus.PREPARING);
        long completedOrders = orderRepository.countByStatus(OrderStatus.DELIVERED);
        long cancelledOrders = orderRepository.countByStatus(OrderStatus.CANCELLED)
                + orderRepository.countByStatus(OrderStatus.REFUNDED);

        // Order status breakdown
        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        for (OrderStatus s : OrderStatus.values()) {
            long c = orderRepository.countByStatus(s);
            if (c > 0) statusBreakdown.put(s.name(), c);
        }

        // Last 7 days sales chart & top-selling products from real orders
        Instant sevenDaysAgo = Instant.now().minus(7, ChronoUnit.DAYS);
        List<Order> recentRangeOrders = orderRepository.findByCreatedAtBetweenOrderByCreatedAtDesc(sevenDaysAgo, Instant.now());

        Map<String, BigDecimal> dailySales = new LinkedHashMap<>();
        ZoneId ist = ZoneId.of("Asia/Kolkata");
        for (int i = 6; i >= 0; i--) {
            LocalDate d = LocalDate.now(ist).minusDays(i);
            dailySales.put(d.toString(), BigDecimal.ZERO);
        }
        Map<String, Integer> productSalesQty = new HashMap<>();
        Map<String, BigDecimal> productSalesRev = new HashMap<>();

        for (Order o : recentRangeOrders) {
            if (o.getStatus() == OrderStatus.CANCELLED || o.getStatus() == OrderStatus.REFUNDED) continue;
            String dayKey = o.getCreatedAt().atZone(ist).toLocalDate().toString();
            dailySales.computeIfPresent(dayKey, (k, v) -> v.add(o.getTotalAmount()));
            for (OrderItem item : o.getItems()) {
                productSalesQty.merge(item.getProductNameSnapshot(), item.getQuantity(), Integer::sum);
                productSalesRev.merge(item.getProductNameSnapshot(), item.getLineTotal(), BigDecimal::add);
            }
        }

        List<Map<String, Object>> salesChart = dailySales.entrySet().stream()
                .map(e -> Map.<String, Object>of("date", e.getKey(), "revenue", e.getValue()))
                .toList();

        List<Map<String, Object>> topProducts = productSalesQty.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(e -> Map.<String, Object>of(
                        "productName", e.getKey(),
                        "unitsSold", e.getValue(),
                        "revenue", productSalesRev.getOrDefault(e.getKey(), BigDecimal.ZERO)
                ))
                .toList();

        List<Map<String, Object>> lowStock = inventoryRepository.findLowStockItems().stream()
                .map(inv -> Map.<String, Object>of(
                        "variantId", inv.getVariant().getId(),
                        "sku", inv.getVariant().getSku(),
                        "productName", inv.getVariant().getProduct().getName(),
                        "variantLabel", inv.getVariant().getLabel(),
                        "stockQuantity", inv.getStockQuantity(),
                        "lowStockThreshold", inv.getLowStockThreshold()
                ))
                .toList();

        List<OrderDtos.OrderDto> recentOrders = orderRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .map(orderService::toDto)
                .toList();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("todaySales", todaySales);
        payload.put("totalRevenue", totalRevenue);
        payload.put("totalOrders", totalOrders);
        payload.put("pendingOrders", pendingOrders);
        payload.put("completedOrders", completedOrders);
        payload.put("cancelledOrders", cancelledOrders);
        payload.put("orderStatusBreakdown", statusBreakdown);
        payload.put("salesChart", salesChart);
        payload.put("topSellingProducts", topProducts);
        payload.put("lowStockProducts", lowStock);
        payload.put("recentOrders", recentOrders);
        return ResponseEntity.ok(ApiResponse.ok(payload));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Operation(summary = "View security and administrative audit logs")
    public ResponseEntity<ApiResponse<PageResponse<AuditLog>>> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.from(
                auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)))));
    }
}
