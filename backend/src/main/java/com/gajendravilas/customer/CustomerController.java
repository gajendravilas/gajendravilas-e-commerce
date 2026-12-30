package com.gajendravilas.customer;

import com.gajendravilas.auth.User;
import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.auth.UserRepository;
import com.gajendravilas.catalog.CatalogDtos;
import com.gajendravilas.catalog.CatalogService;
import com.gajendravilas.catalog.Product;
import com.gajendravilas.catalog.ProductRepository;
import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Customer Account & Reviews", description = "Profile, address book, wishlist, and product reviews")
public class CustomerController {
    private final UserRepository userRepository;
    private final CustomerProfileRepository profileRepository;
    private final CustomerAddressRepository addressRepository;
    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final ProductReviewRepository reviewRepository;
    private final CatalogService catalogService;

    @GetMapping("/account/profile")
    @Operation(summary = "Get authenticated customer profile and notification preferences")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId()).orElseThrow();
        CustomerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> profileRepository.save(CustomerProfile.builder().userId(user.getId()).build()));
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", user.getId());
        res.put("fullName", user.getFullName());
        res.put("email", user.getEmail());
        res.put("phone", user.getPhone());
        res.put("segment", profile.getSegment());
        res.put("emailNotifications", profile.isEmailNotifications());
        res.put("smsNotifications", profile.isSmsNotifications());
        res.put("whatsappNotifications", profile.isWhatsappNotifications());
        return ResponseEntity.ok(ApiResponse.ok(res));
    }

    @PutMapping("/account/profile")
    @Transactional
    @Operation(summary = "Update customer profile and notification preferences")
    public ResponseEntity<ApiResponse<Void>> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest req
    ) {
        User user = userRepository.findById(principal.getId()).orElseThrow();
        user.setFullName(req.getFullName().trim());
        user.setPhone(req.getPhone());
        userRepository.save(user);

        CustomerProfile profile = profileRepository.findByUserId(user.getId())
                .orElseGet(() -> CustomerProfile.builder().userId(user.getId()).build());
        profile.setEmailNotifications(req.isEmailNotifications());
        profile.setSmsNotifications(req.isSmsNotifications());
        profile.setWhatsappNotifications(req.isWhatsappNotifications());
        profileRepository.save(profile);
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", null));
    }

    @GetMapping("/account/addresses")
    @Operation(summary = "List saved customer addresses")
    public ResponseEntity<ApiResponse<List<CustomerAddress>>> getAddresses(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(principal.getId())));
    }

    @PostMapping("/account/addresses")
    @Transactional
    @Operation(summary = "Add a new delivery address")
    public ResponseEntity<ApiResponse<CustomerAddress>> addAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddressRequest req
    ) {
        if (req.isDefaultAddress()) {
            clearDefaultAddresses(principal.getId());
        }
        CustomerAddress addr = CustomerAddress.builder()
                .userId(principal.getId())
                .label(req.getLabel() != null ? req.getLabel() : "Home")
                .recipientName(req.getRecipientName().trim())
                .phone(req.getPhone().trim())
                .line1(req.getLine1().trim())
                .line2(req.getLine2())
                .landmark(req.getLandmark())
                .city(req.getCity().trim())
                .state(req.getState() != null ? req.getState().trim() : "Tamil Nadu")
                .pincode(req.getPincode().trim())
                .defaultAddress(req.isDefaultAddress())
                .build();
        return ResponseEntity.ok(ApiResponse.ok("Address saved", addressRepository.save(addr)));
    }

    @DeleteMapping("/account/addresses/{id}")
    @Transactional
    @Operation(summary = "Delete a saved delivery address")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        CustomerAddress addr = addressRepository.findByIdAndUserId(id, principal.getId())
                .orElseThrow(() -> ApiException.notFound("Address not found"));
        addressRepository.delete(addr);
        return ResponseEntity.ok(ApiResponse.ok("Address deleted", null));
    }

    @GetMapping("/account/wishlist")
    @Transactional(readOnly = true)
    @Operation(summary = "Get customer wishlist products")
    public ResponseEntity<ApiResponse<List<CatalogDtos.ProductDto>>> getWishlist(@AuthenticationPrincipal UserPrincipal principal) {
        Optional<Wishlist> wl = wishlistRepository.findByUserId(principal.getId());
        if (wl.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.ok(List.of()));
        }
        List<CatalogDtos.ProductDto> products = wl.get().getItems().stream()
                .map(i -> productRepository.findByIdAndDeletedAtIsNull(i.getProductId()).orElse(null))
                .filter(Objects::nonNull)
                .map(catalogService::toProductDto)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(products));
    }

    @PostMapping("/account/wishlist/{productId}")
    @Transactional
    @Operation(summary = "Toggle product in customer wishlist")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleWishlist(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID productId
    ) {
        productRepository.findByIdAndDeletedAtIsNull(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        Wishlist wl = wishlistRepository.findByUserId(principal.getId())
                .orElseGet(() -> wishlistRepository.save(Wishlist.builder().userId(principal.getId()).build()));
        Optional<WishlistItem> existing = wl.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst();
        boolean added;
        if (existing.isPresent()) {
            wl.getItems().remove(existing.get());
            added = false;
        } else {
            wl.getItems().add(WishlistItem.builder().wishlist(wl).productId(productId).build());
            added = true;
        }
        wishlistRepository.save(wl);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("wishlisted", added, "count", wl.getItems().size())));
    }

    @GetMapping("/products/{productId}/reviews")
    @Operation(summary = "List approved customer reviews for a product")
    public ResponseEntity<ApiResponse<List<ProductReview>>> getProductReviews(@PathVariable UUID productId) {
        return ResponseEntity.ok(ApiResponse.ok(reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId)));
    }

    @GetMapping("/content/reviews")
    @Operation(summary = "Get recent approved customer reviews for homepage testimonials")
    public ResponseEntity<ApiResponse<List<ProductReview>>> getRecentReviews() {
        return ResponseEntity.ok(ApiResponse.ok(reviewRepository.findTop10ByApprovedTrueOrderByCreatedAtDesc()));
    }

    @PostMapping("/products/{productId}/reviews")
    @Transactional
    @Operation(summary = "Submit a product review")
    public ResponseEntity<ApiResponse<ProductReview>> addReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID productId,
            @Valid @RequestBody CreateReviewRequest req
    ) {
        Product product = productRepository.findByIdAndDeletedAtIsNull(productId)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        ProductReview review = reviewRepository.save(ProductReview.builder()
                .productId(productId)
                .userId(principal.getId())
                .reviewerName(principal.getFullName())
                .reviewerLocation(req.getLocation())
                .rating(req.getRating())
                .title(req.getTitle())
                .comment(req.getComment().trim())
                .verifiedPurchase(true)
                .approved(true)
                .build());

        List<ProductReview> all = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId);
        double avg = all.stream().mapToInt(ProductReview::getRating).average().orElse(0.0);
        product.setReviewCount(all.size());
        product.setAverageRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        productRepository.save(product);

        return ResponseEntity.ok(ApiResponse.ok("Thank you for your review!", review));
    }

    private void clearDefaultAddresses(UUID userId) {
        List<CustomerAddress> list = addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(userId);
        for (CustomerAddress a : list) {
            if (a.isDefaultAddress()) {
                a.setDefaultAddress(false);
                addressRepository.save(a);
            }
        }
    }

    @Data
    public static class UpdateProfileRequest {
        @NotBlank @Size(max = 150)
        private String fullName;
        @Size(max = 25)
        private String phone;
        private boolean emailNotifications = true;
        private boolean smsNotifications = true;
        private boolean whatsappNotifications = true;
    }

    @Data
    public static class AddressRequest {
        private String label;
        @NotBlank private String recipientName;
        @NotBlank private String phone;
        @NotBlank private String line1;
        private String line2;
        private String landmark;
        @NotBlank private String city;
        private String state;
        @NotBlank private String pincode;
        private boolean defaultAddress = false;
    }

    @Data
    public static class CreateReviewRequest {
        @Min(1) @Max(5)
        private int rating;
        @Size(max = 180)
        private String title;
        @NotBlank @Size(max = 2000)
        private String comment;
        @Size(max = 120)
        private String location;
    }
}
