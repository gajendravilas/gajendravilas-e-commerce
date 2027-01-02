package com.gajendravilas.cart;

import com.gajendravilas.catalog.Product;
import com.gajendravilas.catalog.ProductVariant;
import com.gajendravilas.catalog.ProductVariantRepository;
import com.gajendravilas.common.ApiException;
import com.gajendravilas.content.ApplicationSetting;
import com.gajendravilas.content.ApplicationSettingRepository;
import com.gajendravilas.inventory.Inventory;
import com.gajendravilas.inventory.InventoryRepository;
import com.gajendravilas.promotion.CouponService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CartService {
    private final CartRepository cartRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryRepository inventoryRepository;
    private final CouponService couponService;
    private final ApplicationSettingRepository settingRepository;

    @Transactional
    public Cart resolveOrCreateCart(UUID userId, String guestToken) {
        if (userId != null) {
            Optional<Cart> userCartOpt = cartRepository.findByUserId(userId);
            if (guestToken != null && !guestToken.isBlank()) {
                Optional<Cart> guestCartOpt = cartRepository.findByGuestToken(guestToken);
                if (guestCartOpt.isPresent()) {
                    Cart guestCart = guestCartOpt.get();
                    if (userCartOpt.isPresent()) {
                        Cart userCart = userCartOpt.get();
                        mergeGuestIntoUser(guestCart, userCart);
                        cartRepository.delete(guestCart);
                        return cartRepository.save(userCart);
                    } else {
                        guestCart.setUserId(userId);
                        guestCart.setGuestToken(null);
                        return cartRepository.save(guestCart);
                    }
                }
            }
            return userCartOpt.orElseGet(() -> cartRepository.save(Cart.builder().userId(userId).build()));
        }

        String token = (guestToken != null && !guestToken.isBlank()) ? guestToken : UUID.randomUUID().toString();
        return cartRepository.findByGuestToken(token)
                .orElseGet(() -> cartRepository.save(Cart.builder().guestToken(token).build()));
    }

    private void mergeGuestIntoUser(Cart guestCart, Cart userCart) {
        for (CartItem gi : guestCart.getItems()) {
            Optional<CartItem> match = userCart.getItems().stream()
                    .filter(ui -> ui.getVariant().getId().equals(gi.getVariant().getId()))
                    .findFirst();
            if (match.isPresent()) {
                match.get().setQuantity(match.get().getQuantity() + gi.getQuantity());
            } else {
                userCart.getItems().add(CartItem.builder()
                        .cart(userCart)
                        .variant(gi.getVariant())
                        .quantity(gi.getQuantity())
                        .build());
            }
        }
        if (userCart.getCouponCode() == null && guestCart.getCouponCode() != null) {
            userCart.setCouponCode(guestCart.getCouponCode());
        }
    }

    @Transactional
    public CartDtos.CartDto getCart(UUID userId, String email, String guestToken) {
        Cart cart = resolveOrCreateCart(userId, guestToken);
        return toDto(cart, userId, email);
    }

    @Transactional
    public CartDtos.CartDto addItem(UUID userId, String email, String guestToken, CartDtos.AddItemRequest req) {
        Cart cart = resolveOrCreateCart(userId, guestToken);
        ProductVariant variant = variantRepository.findById(req.getVariantId())
                .orElseThrow(() -> ApiException.notFound("Selected product weight variant not found"));
        if (!variant.isActive() || !variant.getProduct().isActive() || !variant.getProduct().isPublished()) {
            throw ApiException.badRequest("This product variant is currently unavailable");
        }
        Inventory inv = inventoryRepository.findByVariantId(variant.getId()).orElse(null);

        Optional<CartItem> existing = cart.getItems().stream()
                .filter(i -> i.getVariant().getId().equals(variant.getId()))
                .findFirst();
        int newQty = req.getQuantity() + existing.map(CartItem::getQuantity).orElse(0);
        if (inv != null && inv.isTrackInventory() && inv.getAvailableQuantity() < newQty) {
            throw ApiException.conflict("Only " + inv.getAvailableQuantity() + " unit(s) available for " + variant.getProduct().getName() + " (" + variant.getLabel() + ")");
        }

        if (existing.isPresent()) {
            existing.get().setQuantity(newQty);
        } else {
            cart.getItems().add(CartItem.builder()
                    .cart(cart)
                    .variant(variant)
                    .quantity(newQty)
                    .build());
        }
        cartRepository.save(cart);
        return toDto(cart, userId, email);
    }

    @Transactional
    public CartDtos.CartDto updateItem(UUID userId, String email, String guestToken, UUID itemId, CartDtos.UpdateItemRequest req) {
        Cart cart = resolveOrCreateCart(userId, guestToken);
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("Cart item not found"));

        if (req.getQuantity() <= 0) {
            cart.getItems().remove(item);
        } else {
            ProductVariant targetVariant = item.getVariant();
            if (req.getNewVariantId() != null && !req.getNewVariantId().equals(targetVariant.getId())) {
                targetVariant = variantRepository.findById(req.getNewVariantId())
                        .orElseThrow(() -> ApiException.notFound("Target variant not found"));
                item.setVariant(targetVariant);
            }
            Inventory inv = inventoryRepository.findByVariantId(targetVariant.getId()).orElse(null);
            if (inv != null && inv.isTrackInventory() && inv.getAvailableQuantity() < req.getQuantity()) {
                throw ApiException.conflict("Only " + inv.getAvailableQuantity() + " unit(s) available");
            }
            item.setQuantity(req.getQuantity());
        }
        cartRepository.save(cart);
        return toDto(cart, userId, email);
    }

    @Transactional
    public CartDtos.CartDto removeItem(UUID userId, String email, String guestToken, UUID itemId) {
        Cart cart = resolveOrCreateCart(userId, guestToken);
        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        cartRepository.save(cart);
        return toDto(cart, userId, email);
    }

    @Transactional
    public CartDtos.CartDto applyCoupon(UUID userId, String email, String guestToken, String couponCode) {
        Cart cart = resolveOrCreateCart(userId, guestToken);
        if (couponCode == null || couponCode.isBlank()) {
            cart.setCouponCode(null);
            cartRepository.save(cart);
            return toDto(cart, userId, email);
        }
        BigDecimal subtotal = computeSubtotal(cart);
        couponService.evaluate(couponCode, subtotal, userId, email);
        cart.setCouponCode(couponCode.trim().toUpperCase());
        cartRepository.save(cart);
        return toDto(cart, userId, email);
    }

    @Transactional
    public void clearCart(Cart cart) {
        cart.getItems().clear();
        cart.setCouponCode(null);
        cartRepository.save(cart);
    }

    private BigDecimal computeSubtotal(Cart cart) {
        BigDecimal sum = BigDecimal.ZERO;
        for (CartItem item : cart.getItems()) {
            sum = sum.add(item.getVariant().getSellingPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        return sum.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal settingDecimal(String key, String fallback) {
        return settingRepository.findById(key)
                .map(ApplicationSetting::getSettingValue)
                .map(BigDecimal::new)
                .orElse(new BigDecimal(fallback));
    }

    public CartDtos.CartDto toDto(Cart cart, UUID userId, String email) {
        List<CartDtos.CartItemDto> itemDtos = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal taxTotal = BigDecimal.ZERO;
        int count = 0;

        for (CartItem item : cart.getItems()) {
            ProductVariant v = item.getVariant();
            Product p = v.getProduct();
            String img = p.getImages().isEmpty() ? null : p.getImages().get(0).getImageUrl();
            BigDecimal lineSub = v.getSellingPrice().multiply(BigDecimal.valueOf(item.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTax = lineSub.multiply(v.getTaxPercent()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            Inventory inv = inventoryRepository.findByVariantId(v.getId()).orElse(null);

            subtotal = subtotal.add(lineSub);
            taxTotal = taxTotal.add(lineTax);
            count += item.getQuantity();

            itemDtos.add(CartDtos.CartItemDto.builder()
                    .id(item.getId())
                    .productId(p.getId())
                    .productSlug(p.getSlug())
                    .productName(p.getName())
                    .imageUrl(img)
                    .variantId(v.getId())
                    .variantLabel(v.getLabel())
                    .sku(v.getSku())
                    .unitPrice(v.getSellingPrice())
                    .mrp(v.getMrp())
                    .taxPercent(v.getTaxPercent())
                    .quantity(item.getQuantity())
                    .lineSubtotal(lineSub)
                    .lineTax(lineTax)
                    .availableStock(inv != null ? inv.getAvailableQuantity() : 99)
                    .build());
        }

        BigDecimal discount = BigDecimal.ZERO;
        String activeCoupon = cart.getCouponCode();
        if (activeCoupon != null && !activeCoupon.isBlank() && subtotal.compareTo(BigDecimal.ZERO) > 0) {
            try {
                discount = couponService.evaluate(activeCoupon, subtotal, userId, email).discountAmount();
            } catch (ApiException ex) {
                activeCoupon = null;
                discount = BigDecimal.ZERO;
            }
        }

        BigDecimal freeThreshold = settingDecimal("checkout.free_delivery_threshold", "999.00");
        BigDecimal defaultFee = settingDecimal("checkout.default_delivery_fee", "60.00");
        BigDecimal minOrderAmount = settingDecimal("checkout.min_order_amount", "500.00");
        BigDecimal delivery = (subtotal.compareTo(BigDecimal.ZERO) == 0 || subtotal.compareTo(freeThreshold) >= 0)
                ? BigDecimal.ZERO
                : defaultFee;

        BigDecimal total = subtotal.subtract(discount).add(taxTotal).add(delivery).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);

        return CartDtos.CartDto.builder()
                .cartId(cart.getId())
                .guestToken(cart.getGuestToken())
                .totalItemCount(count)
                .items(itemDtos)
                .couponCode(activeCoupon)
                .subtotal(subtotal)
                .discountAmount(discount)
                .taxAmount(taxTotal)
                .estimatedDeliveryCharge(delivery)
                .freeDeliveryThreshold(freeThreshold)
                .minOrderAmount(minOrderAmount)
                .totalAmount(total)
                .build();
    }
}
