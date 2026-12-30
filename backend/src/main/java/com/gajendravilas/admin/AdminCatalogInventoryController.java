package com.gajendravilas.admin;

import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.catalog.CatalogDtos;
import com.gajendravilas.catalog.CatalogService;
import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.common.AuditService;
import com.gajendravilas.common.PageResponse;
import com.gajendravilas.inventory.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Catalog & Inventory", description = "Manage categories, products, variants, and stock levels")
public class AdminCatalogInventoryController {
    private final CatalogService catalogService;
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;
    private final InventoryService inventoryService;
    private final AuditService auditService;

    @GetMapping("/categories")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER','INVENTORY_MANAGER')")
    public ResponseEntity<ApiResponse<List<CatalogDtos.CategoryDto>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getAllCategoriesAdmin()));
    }

    @PostMapping("/categories")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<CatalogDtos.CategoryDto>> createCategory(
            @AuthenticationPrincipal UserPrincipal admin,
            @Valid @RequestBody CatalogDtos.CategoryUpsertRequest req
    ) {
        CatalogDtos.CategoryDto dto = catalogService.createCategory(req);
        auditService.record(admin.getId(), admin.getEmail(), "CATEGORY_CREATED", "CATEGORY", dto.getId().toString(), dto.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Category created", dto));
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<CatalogDtos.CategoryDto>> updateCategory(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id,
            @Valid @RequestBody CatalogDtos.CategoryUpsertRequest req
    ) {
        CatalogDtos.CategoryDto dto = catalogService.updateCategory(id, req);
        auditService.record(admin.getId(), admin.getEmail(), "CATEGORY_UPDATED", "CATEGORY", id.toString(), dto.getName());
        return ResponseEntity.ok(ApiResponse.ok("Category updated", dto));
    }

    @GetMapping("/products")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER','INVENTORY_MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<CatalogDtos.ProductDto>>> listProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listProductsAdmin(page, size)));
    }

    @PostMapping("/products")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Operation(summary = "Create a new product with variants and initial inventory")
    public ResponseEntity<ApiResponse<CatalogDtos.ProductDto>> createProduct(
            @AuthenticationPrincipal UserPrincipal admin,
            @Valid @RequestBody CatalogDtos.ProductUpsertRequest req
    ) {
        CatalogDtos.ProductDto dto = catalogService.createProduct(req);
        auditService.record(admin.getId(), admin.getEmail(), "PRODUCT_CREATED", "PRODUCT", dto.getId().toString(), dto.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Product created", dto));
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Operation(summary = "Update product details, variants, images, and flags")
    public ResponseEntity<ApiResponse<CatalogDtos.ProductDto>> updateProduct(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id,
            @Valid @RequestBody CatalogDtos.ProductUpsertRequest req
    ) {
        CatalogDtos.ProductDto dto = catalogService.updateProduct(id, req);
        auditService.record(admin.getId(), admin.getEmail(), "PRODUCT_UPDATED", "PRODUCT", id.toString(), dto.getName());
        return ResponseEntity.ok(ApiResponse.ok("Product updated", dto));
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Operation(summary = "Archive (soft-delete) a product")
    public ResponseEntity<ApiResponse<Void>> archiveProduct(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID id
    ) {
        catalogService.archiveProduct(id);
        auditService.record(admin.getId(), admin.getEmail(), "PRODUCT_ARCHIVED", "PRODUCT", id.toString(), "Soft deleted");
        return ResponseEntity.ok(ApiResponse.ok("Product archived", null));
    }

    @GetMapping("/inventory")
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','INVENTORY_MANAGER','STORE_MANAGER')")
    @Operation(summary = "List variant-level inventory with low-stock flags")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listInventory() {
        List<Map<String, Object>> list = inventoryRepository.findAllWithVariantAndProduct().stream()
                .map(inv -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("inventoryId", inv.getId());
                    m.put("variantId", inv.getVariant().getId());
                    m.put("productId", inv.getVariant().getProduct().getId());
                    m.put("productName", inv.getVariant().getProduct().getName());
                    m.put("variantLabel", inv.getVariant().getLabel());
                    m.put("sku", inv.getVariant().getSku());
                    m.put("stockQuantity", inv.getStockQuantity());
                    m.put("reservedQuantity", inv.getReservedQuantity());
                    m.put("availableQuantity", inv.getAvailableQuantity());
                    m.put("lowStockThreshold", inv.getLowStockThreshold());
                    m.put("lowStock", inv.isLowStock());
                    m.put("updatedAt", inv.getUpdatedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping("/inventory/{variantId}/adjust")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','INVENTORY_MANAGER')")
    @Operation(summary = "Adjust variant stock quantity and log stock movement")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adjustInventory(
            @AuthenticationPrincipal UserPrincipal admin,
            @PathVariable UUID variantId,
            @RequestBody StockAdjustRequest req
    ) {
        Inventory inv = inventoryService.adjustStock(
                variantId, req.getDelta(), req.getLowStockThreshold(), req.getReason(), admin.getId());
        auditService.record(admin.getId(), admin.getEmail(), "INVENTORY_ADJUSTED", "INVENTORY", variantId.toString(),
                "Delta: " + req.getDelta() + ", New Stock: " + inv.getStockQuantity());
        return ResponseEntity.ok(ApiResponse.ok("Inventory updated", Map.of(
                "variantId", variantId,
                "stockQuantity", inv.getStockQuantity(),
                "lowStockThreshold", inv.getLowStockThreshold(),
                "lowStock", inv.isLowStock()
        )));
    }

    @GetMapping("/inventory/movements")
    @Transactional(readOnly = true)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','INVENTORY_MANAGER')")
    public ResponseEntity<ApiResponse<PageResponse<Map<String, Object>>>> getMovements(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        var res = stockMovementRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
        List<Map<String, Object>> items = res.getContent().stream().map(sm -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", sm.getId());
            m.put("movementType", sm.getMovementType());
            m.put("quantityDelta", sm.getQuantityDelta());
            m.put("quantityBefore", sm.getQuantityBefore());
            m.put("quantityAfter", sm.getQuantityAfter());
            m.put("referenceType", sm.getReferenceType());
            m.put("referenceId", sm.getReferenceId());
            m.put("reason", sm.getReason());
            m.put("createdAt", sm.getCreatedAt());
            return m;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok(PageResponse.<Map<String, Object>>builder()
                .content(items)
                .page(res.getNumber())
                .size(res.getSize())
                .totalElements(res.getTotalElements())
                .totalPages(res.getTotalPages())
                .last(res.isLast())
                .build()));
    }

    @Data
    public static class StockAdjustRequest {
        private int delta;
        private Integer lowStockThreshold;
        private String reason;
    }
}
