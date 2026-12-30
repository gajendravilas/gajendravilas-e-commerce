package com.gajendravilas.cart;

import com.gajendravilas.auth.UserPrincipal;
import com.gajendravilas.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
@Tag(name = "Shopping Cart", description = "Authenticated and guest cart operations with server-side totals")
public class CartController {
    private final CartService cartService;

    @GetMapping
    @Operation(summary = "Get active shopping cart with server-calculated prices, tax, and discount")
    public ResponseEntity<ApiResponse<CartDtos.CartDto>> getCart(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "X-Guest-Token", required = false) String guestToken
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(
                principal != null ? principal.getId() : null,
                principal != null ? principal.getEmail() : null,
                guestToken)));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a product weight variant to cart")
    public ResponseEntity<ApiResponse<CartDtos.CartDto>> addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "X-Guest-Token", required = false) String guestToken,
            @Valid @RequestBody CartDtos.AddItemRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Added to shopping bag", cartService.addItem(
                principal != null ? principal.getId() : null,
                principal != null ? principal.getEmail() : null,
                guestToken, req)));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update item quantity or switch weight variant")
    public ResponseEntity<ApiResponse<CartDtos.CartDto>> updateItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "X-Guest-Token", required = false) String guestToken,
            @PathVariable UUID itemId,
            @Valid @RequestBody CartDtos.UpdateItemRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.updateItem(
                principal != null ? principal.getId() : null,
                principal != null ? principal.getEmail() : null,
                guestToken, itemId, req)));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove an item from the cart")
    public ResponseEntity<ApiResponse<CartDtos.CartDto>> removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "X-Guest-Token", required = false) String guestToken,
            @PathVariable UUID itemId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.removeItem(
                principal != null ? principal.getId() : null,
                principal != null ? principal.getEmail() : null,
                guestToken, itemId)));
    }

    @PostMapping("/coupon")
    @Operation(summary = "Apply or remove a coupon code on the cart")
    public ResponseEntity<ApiResponse<CartDtos.CartDto>> applyCoupon(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "X-Guest-Token", required = false) String guestToken,
            @RequestBody CartDtos.ApplyCouponRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.applyCoupon(
                principal != null ? principal.getId() : null,
                principal != null ? principal.getEmail() : null,
                guestToken, req.getCouponCode())));
    }
}
