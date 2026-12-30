package com.gajendravilas.admin;

import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.common.AuditService;
import com.gajendravilas.content.*;
import com.gajendravilas.order.Order;
import com.gajendravilas.order.OrderRepository;
import com.gajendravilas.promotion.Coupon;
import com.gajendravilas.promotion.CouponRepository;
import com.gajendravilas.store.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Operations & Reports", description = "Coupons, stores, delivery zones, CMS content, settings, and CSV/Excel exports")
public class AdminOperationsController {
    private final CouponRepository couponRepository;
    private final StoreRepository storeRepository;
    private final DeliveryZoneRepository deliveryZoneRepository;
    private final DeliverySlotRepository deliverySlotRepository;
    private final HomepageBannerRepository bannerRepository;
    private final ApplicationSettingRepository settingRepository;
    private final OrderRepository orderRepository;
    private final AuditService auditService;

    // --- Coupons ---
    @GetMapping("/coupons")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<List<Coupon>>> listCoupons() {
        return ResponseEntity.ok(ApiResponse.ok(couponRepository.findAll()));
    }

    @PostMapping("/coupons")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Coupon>> createCoupon(@AuthenticationPrincipal UserPrincipal admin, @RequestBody Coupon req) {
        req.setId(null);
        req.setCode(req.getCode().trim().toUpperCase());
        Coupon saved = couponRepository.save(req);
        auditService.record(admin.getId(), admin.getEmail(), "COUPON_CREATED", "COUPON", saved.getCode(), "Created coupon");
        return ResponseEntity.ok(ApiResponse.ok("Coupon created", saved));
    }

    @PutMapping("/coupons/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Coupon>> updateCoupon(@PathVariable UUID id, @RequestBody Coupon req) {
        Coupon c = couponRepository.findById(id).orElseThrow(() -> ApiException.notFound("Coupon not found"));
        c.setCode(req.getCode().trim().toUpperCase());
        c.setDescription(req.getDescription());
        c.setDiscountType(req.getDiscountType());
        c.setDiscountValue(req.getDiscountValue());
        c.setMinOrderValue(req.getMinOrderValue());
        c.setMaxDiscountAmount(req.getMaxDiscountAmount());
        c.setStartsAt(req.getStartsAt());
        c.setExpiresAt(req.getExpiresAt());
        c.setUsageLimit(req.getUsageLimit());
        c.setPerCustomerLimit(req.getPerCustomerLimit());
        c.setActive(req.isActive());
        return ResponseEntity.ok(ApiResponse.ok("Coupon updated", couponRepository.save(c)));
    }

    @DeleteMapping("/coupons/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCoupon(@PathVariable UUID id) {
        couponRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Coupon deleted", null));
    }

    // --- Stores & Delivery ---
    @GetMapping("/stores")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER')")
    public ResponseEntity<ApiResponse<List<Store>>> listStores() {
        return ResponseEntity.ok(ApiResponse.ok(storeRepository.findAll()));
    }

    @PostMapping("/stores")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Store>> saveStore(@RequestBody Store store) {
        return ResponseEntity.ok(ApiResponse.ok("Store saved", storeRepository.save(store)));
    }

    @PutMapping("/stores/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER')")
    public ResponseEntity<ApiResponse<Store>> updateStore(@PathVariable UUID id, @RequestBody Store req) {
        Store s = storeRepository.findById(id).orElseThrow(() -> ApiException.notFound("Store not found"));
        s.setName(req.getName());
        s.setAddressLine1(req.getAddressLine1());
        s.setAddressLine2(req.getAddressLine2());
        s.setCity(req.getCity());
        s.setState(req.getState());
        s.setPincode(req.getPincode());
        s.setPhone(req.getPhone());
        s.setOpeningHours(req.getOpeningHours());
        s.setGoogleMapsUrl(req.getGoogleMapsUrl());
        s.setActive(req.isActive());
        s.setPickupEnabled(req.isPickupEnabled());
        s.setDeliveryEnabled(req.isDeliveryEnabled());
        s.setDeliveryRadiusKm(req.getDeliveryRadiusKm());
        return ResponseEntity.ok(ApiResponse.ok("Store updated", storeRepository.save(s)));
    }

    @GetMapping("/delivery-zones")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER')")
    public ResponseEntity<ApiResponse<List<DeliveryZone>>> listZones() {
        return ResponseEntity.ok(ApiResponse.ok(deliveryZoneRepository.findAllByOrderByPincodeAsc()));
    }

    @PostMapping("/delivery-zones")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER')")
    public ResponseEntity<ApiResponse<DeliveryZone>> saveZone(@RequestBody DeliveryZone zone) {
        return ResponseEntity.ok(ApiResponse.ok("Delivery zone saved", deliveryZoneRepository.save(zone)));
    }

    @GetMapping("/delivery-slots")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','STORE_MANAGER')")
    public ResponseEntity<ApiResponse<List<DeliverySlot>>> listSlots() {
        return ResponseEntity.ok(ApiResponse.ok(deliverySlotRepository.findAll()));
    }

    // --- Content & Settings ---
    @GetMapping("/banners")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<List<HomepageBanner>>> listBanners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerRepository.findAllByOrderBySlotAscDisplayOrderAsc()));
    }

    @PostMapping("/banners")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<HomepageBanner>> saveBanner(@RequestBody HomepageBanner banner) {
        return ResponseEntity.ok(ApiResponse.ok("Banner saved", bannerRepository.save(banner)));
    }

    @DeleteMapping("/banners/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteBanner(@PathVariable UUID id) {
        bannerRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Banner deleted", null));
    }

    @GetMapping("/settings")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<List<ApplicationSetting>>> listSettings() {
        return ResponseEntity.ok(ApiResponse.ok(settingRepository.findAll()));
    }

    @PutMapping("/settings")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ResponseEntity<ApiResponse<List<ApplicationSetting>>> updateSettings(
            @AuthenticationPrincipal UserPrincipal admin,
            @RequestBody Map<String, String> updates
    ) {
        for (Map.Entry<String, String> e : updates.entrySet()) {
            ApplicationSetting s = settingRepository.findById(e.getKey())
                    .orElse(ApplicationSetting.builder().settingKey(e.getKey()).build());
            s.setSettingValue(e.getValue());
            settingRepository.save(s);
        }
        auditService.record(admin.getId(), admin.getEmail(), "SETTINGS_UPDATED", "SETTINGS", "BULK", updates.keySet().toString());
        return ResponseEntity.ok(ApiResponse.ok("Settings updated", settingRepository.findAll()));
    }

    // --- Reports (CSV & Excel .xlsx) ---
    @GetMapping("/reports/orders/csv")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER')")
    @Operation(summary = "Export orders report as CSV")
    public ResponseEntity<byte[]> exportOrdersCsv() {
        StringBuilder sb = new StringBuilder();
        sb.append("OrderNumber,Date,CustomerName,Email,Phone,Fulfillment,PaymentMethod,PaymentStatus,OrderStatus,Subtotal,Tax,Delivery,Discount,Total\n");
        for (Order o : orderRepository.findAll()) {
            sb.append(csv(o.getOrderNumber())).append(',')
                    .append(o.getCreatedAt()).append(',')
                    .append(csv(o.getCustomerName())).append(',')
                    .append(csv(o.getCustomerEmail())).append(',')
                    .append(csv(o.getCustomerPhone())).append(',')
                    .append(o.getFulfillmentType()).append(',')
                    .append(o.getPaymentMethod()).append(',')
                    .append(o.getPaymentStatus()).append(',')
                    .append(o.getStatus()).append(',')
                    .append(o.getSubtotal()).append(',')
                    .append(o.getTaxAmount()).append(',')
                    .append(o.getDeliveryCharge()).append(',')
                    .append(o.getDiscountAmount()).append(',')
                    .append(o.getTotalAmount()).append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=gajendravilas-orders-report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(sb.toString().getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping("/reports/orders/xlsx")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','ORDER_MANAGER')")
    @Operation(summary = "Export orders report as Excel (.xlsx)")
    public ResponseEntity<byte[]> exportOrdersExcel() throws Exception {
        try (XSSFWorkbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet("Orders");
            String[] cols = {"Order Number", "Date", "Customer", "Email", "Phone", "Fulfillment", "Payment", "Status", "Subtotal", "Tax", "Delivery", "Discount", "Total"};
            Row header = sheet.createRow(0);
            for (int i = 0; i < cols.length; i++) header.createCell(i).setCellValue(cols[i]);

            int r = 1;
            for (Order o : orderRepository.findAll()) {
                Row row = sheet.createRow(r++);
                row.createCell(0).setCellValue(o.getOrderNumber());
                row.createCell(1).setCellValue(o.getCreatedAt().toString());
                row.createCell(2).setCellValue(o.getCustomerName());
                row.createCell(3).setCellValue(o.getCustomerEmail());
                row.createCell(4).setCellValue(o.getCustomerPhone());
                row.createCell(5).setCellValue(o.getFulfillmentType());
                row.createCell(6).setCellValue(o.getPaymentMethod() + " (" + o.getPaymentStatus() + ")");
                row.createCell(7).setCellValue(o.getStatus().name());
                row.createCell(8).setCellValue(o.getSubtotal().doubleValue());
                row.createCell(9).setCellValue(o.getTaxAmount().doubleValue());
                row.createCell(10).setCellValue(o.getDeliveryCharge().doubleValue());
                row.createCell(11).setCellValue(o.getDiscountAmount().doubleValue());
                row.createCell(12).setCellValue(o.getTotalAmount().doubleValue());
            }
            wb.write(out);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=gajendravilas-orders-report.xlsx")
                    .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(out.toByteArray());
        }
    }

    private String csv(String v) {
        if (v == null) return "";
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }
}
