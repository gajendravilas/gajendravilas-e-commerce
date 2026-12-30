package com.gajendravilas.inventory;

import com.gajendravilas.catalog.ProductVariant;
import com.gajendravilas.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InventoryService {
    private final InventoryRepository inventoryRepository;
    private final StockMovementRepository stockMovementRepository;

    @Transactional
    public Inventory ensureInventory(ProductVariant variant, int initialQty, int lowStockThreshold) {
        return inventoryRepository.findByVariantId(variant.getId())
                .orElseGet(() -> inventoryRepository.save(Inventory.builder()
                        .variant(variant)
                        .stockQuantity(Math.max(0, initialQty))
                        .lowStockThreshold(Math.max(1, lowStockThreshold))
                        .trackInventory(true)
                        .build()));
    }

    @Transactional
    public void deductForOrder(UUID variantId, int quantity, String orderNumber, UUID actorId) {
        Inventory inv = inventoryRepository.findByVariantIdForUpdate(variantId)
                .orElseThrow(() -> ApiException.badRequest("Inventory record missing for selected variant"));
        if (!inv.isTrackInventory()) {
            return;
        }
        int available = inv.getAvailableQuantity();
        if (available < quantity) {
            throw ApiException.conflict("Insufficient stock for " + inv.getVariant().getProduct().getName()
                    + " (" + inv.getVariant().getLabel() + "). Available: " + available);
        }
        int before = inv.getStockQuantity();
        int after = before - quantity;
        inv.setStockQuantity(after);
        inventoryRepository.save(inv);

        stockMovementRepository.save(StockMovement.builder()
                .inventory(inv)
                .movementType("ORDER_DEDUCTION")
                .quantityDelta(-quantity)
                .quantityBefore(before)
                .quantityAfter(after)
                .referenceType("ORDER")
                .referenceId(orderNumber)
                .reason("Stock deducted for order " + orderNumber)
                .createdBy(actorId)
                .build());
    }

    @Transactional
    public void restoreForCancellation(UUID variantId, int quantity, String orderNumber, UUID actorId) {
        Inventory inv = inventoryRepository.findByVariantIdForUpdate(variantId).orElse(null);
        if (inv == null || !inv.isTrackInventory()) {
            return;
        }
        int before = inv.getStockQuantity();
        int after = before + quantity;
        inv.setStockQuantity(after);
        inventoryRepository.save(inv);

        stockMovementRepository.save(StockMovement.builder()
                .inventory(inv)
                .movementType("ORDER_CANCELLATION_RESTORE")
                .quantityDelta(quantity)
                .quantityBefore(before)
                .quantityAfter(after)
                .referenceType("ORDER")
                .referenceId(orderNumber)
                .reason("Stock restored on cancellation of order " + orderNumber)
                .createdBy(actorId)
                .build());
    }

    @Transactional
    public Inventory adjustStock(UUID variantId, int delta, Integer lowStockThreshold, String reason, UUID actorId) {
        Inventory inv = inventoryRepository.findByVariantIdForUpdate(variantId)
                .orElseThrow(() -> ApiException.notFound("Inventory record not found"));
        int before = inv.getStockQuantity();
        int after = before + delta;
        if (after < 0) {
            throw ApiException.badRequest("Stock quantity cannot be negative");
        }
        inv.setStockQuantity(after);
        if (lowStockThreshold != null && lowStockThreshold >= 0) {
            inv.setLowStockThreshold(lowStockThreshold);
        }
        inventoryRepository.save(inv);

        if (delta != 0) {
            stockMovementRepository.save(StockMovement.builder()
                    .inventory(inv)
                    .movementType(delta > 0 ? "RESTOCK" : "MANUAL_ADJUSTMENT")
                    .quantityDelta(delta)
                    .quantityBefore(before)
                    .quantityAfter(after)
                    .referenceType("ADMIN_ADJUSTMENT")
                    .reason(reason != null && !reason.isBlank() ? reason : "Manual inventory adjustment")
                    .createdBy(actorId)
                    .build());
        }
        return inv;
    }
}
