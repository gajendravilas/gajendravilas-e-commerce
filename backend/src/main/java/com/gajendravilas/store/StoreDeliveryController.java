package com.gajendravilas.store;

import com.gajendravilas.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Stores & Delivery", description = "Store locations, pincode serviceability, and delivery slots")
public class StoreDeliveryController {
    private final StoreRepository storeRepository;
    private final DeliveryZoneRepository deliveryZoneRepository;
    private final DeliverySlotRepository deliverySlotRepository;

    @GetMapping("/stores")
    @Operation(summary = "List active Gajendra Vilas store locations")
    public ResponseEntity<ApiResponse<List<Store>>> getStores() {
        return ResponseEntity.ok(ApiResponse.ok(storeRepository.findByActiveTrueOrderByNameAsc()));
    }

    @GetMapping("/delivery/check")
    @Operation(summary = "Check postal-code delivery serviceability, fees, and same-day availability")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkPincode(@RequestParam String pincode) {
        String clean = pincode != null ? pincode.trim() : "";
        return deliveryZoneRepository.findByPincodeAndActiveTrue(clean)
                .map(z -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("serviceable", true);
                    map.put("pincode", z.getPincode());
                    map.put("areaName", z.getAreaName());
                    map.put("city", z.getCity());
                    map.put("state", z.getState());
                    map.put("minOrderAmount", z.getMinOrderAmount());
                    map.put("deliveryFee", z.getDeliveryFee());
                    map.put("freeDeliveryThreshold", z.getFreeDeliveryThreshold());
                    map.put("estimatedDays", z.getEstimatedDays());
                    map.put("sameDayAvailable", z.isSameDayAvailable());
                    map.put("codAvailable", z.isCodAvailable());
                    return ResponseEntity.ok(ApiResponse.ok(map));
                })
                .orElseGet(() -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("serviceable", false);
                    map.put("pincode", clean);
                    map.put("message", "Direct delivery is not yet configured for this pincode. Store pickup in Virudhunagar is available.");
                    return ResponseEntity.ok(ApiResponse.ok(map));
                });
    }

    @GetMapping("/delivery/slots")
    @Operation(summary = "List active delivery and pickup time slots")
    public ResponseEntity<ApiResponse<List<DeliverySlot>>> getDeliverySlots() {
        return ResponseEntity.ok(ApiResponse.ok(deliverySlotRepository.findByActiveTrueOrderByStartTimeAsc()));
    }
}
