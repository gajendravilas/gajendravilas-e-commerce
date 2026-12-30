package com.gajendravilas.catalog;

import com.gajendravilas.common.ApiException;
import com.gajendravilas.common.PageResponse;
import com.gajendravilas.inventory.Inventory;
import com.gajendravilas.inventory.InventoryRepository;
import com.gajendravilas.inventory.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CatalogService {
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final IngredientRepository ingredientRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryService inventoryService;

    @Transactional(readOnly = true)
    public List<CatalogDtos.CategoryDto> getPublicCategories() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(this::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CatalogDtos.CategoryDto> getAllCategoriesAdmin() {
        return categoryRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(this::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<CatalogDtos.ProductDto> searchProducts(
            String categorySlug,
            String search,
            Boolean bestSeller,
            Boolean featured,
            Boolean festivalSpecial,
            Boolean giftHamper,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String sortBy,
            int page,
            int size
    ) {
        Sort sort = switch (sortBy != null ? sortBy : "featured") {
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            case "rating" -> Sort.by(Sort.Direction.DESC, "averageRating", "reviewCount");
            case "name" -> Sort.by(Sort.Direction.ASC, "name");
            default -> Sort.by(Sort.Direction.DESC, "bestSeller", "featured", "createdAt");
        };
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), sort);
        String q = (search != null && !search.isBlank()) ? search.trim() : null;
        String cat = (categorySlug != null && !categorySlug.isBlank()) ? categorySlug.trim() : null;
        Page<Product> result = productRepository.searchStorefront(
                cat, q, bestSeller, featured, festivalSpecial, giftHamper, minPrice, maxPrice, pageable
        );
        List<CatalogDtos.ProductDto> dtos = result.getContent().stream().map(this::toProductDto).toList();
        if ("price_asc".equals(sortBy)) {
            dtos = dtos.stream().sorted(Comparator.comparing(CatalogDtos.ProductDto::getStartingPrice, Comparator.nullsLast(Comparator.naturalOrder()))).toList();
        } else if ("price_desc".equals(sortBy)) {
            dtos = dtos.stream().sorted(Comparator.comparing(CatalogDtos.ProductDto::getStartingPrice, Comparator.nullsLast(Comparator.reverseOrder()))).toList();
        }
        return PageResponse.<CatalogDtos.ProductDto>builder()
                .content(dtos)
                .page(result.getNumber())
                .size(result.getSize())
                .totalElements(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .last(result.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public CatalogDtos.ProductDto getProductBySlug(String slug) {
        Product product = productRepository.findBySlugAndDeletedAtIsNull(slug)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        if (!product.isActive() || !product.isPublished()) {
            throw ApiException.notFound("Product is currently unavailable");
        }
        return toProductDto(product);
    }

    @Transactional(readOnly = true)
    public List<CatalogDtos.ProductDto> getRelatedProducts(String slug) {
        Product product = productRepository.findBySlugAndDeletedAtIsNull(slug)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        return productRepository.findTop8ByCategoryIdAndIdNotAndActiveTrueAndPublishedTrueAndDeletedAtIsNull(
                        product.getCategory().getId(), product.getId())
                .stream().map(this::toProductDto).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<CatalogDtos.ProductDto> listProductsAdmin(int page, int size) {
        Page<Product> res = productRepository.findByDeletedAtIsNull(
                PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by(Sort.Direction.DESC, "updatedAt")));
        return PageResponse.<CatalogDtos.ProductDto>builder()
                .content(res.getContent().stream().map(this::toProductDto).toList())
                .page(res.getNumber())
                .size(res.getSize())
                .totalElements(res.getTotalElements())
                .totalPages(res.getTotalPages())
                .last(res.isLast())
                .build();
    }

    @Transactional
    public CatalogDtos.CategoryDto createCategory(CatalogDtos.CategoryUpsertRequest req) {
        String slug = toSlug(req.getSlug() != null && !req.getSlug().isBlank() ? req.getSlug() : req.getName());
        if (categoryRepository.existsBySlug(slug)) {
            throw ApiException.conflict("Category slug already exists: " + slug);
        }
        Category c = Category.builder()
                .name(req.getName().trim())
                .slug(slug)
                .groupName(req.getGroupName())
                .tagline(req.getTagline())
                .description(req.getDescription())
                .imageUrl(req.getImageUrl())
                .displayOrder(req.getDisplayOrder())
                .active(req.isActive())
                .featured(req.isFeatured())
                .build();
        return toCategoryDto(categoryRepository.save(c));
    }

    @Transactional
    public CatalogDtos.CategoryDto updateCategory(UUID id, CatalogDtos.CategoryUpsertRequest req) {
        Category c = categoryRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Category not found"));
        c.setName(req.getName().trim());
        if (req.getSlug() != null && !req.getSlug().isBlank()) {
            c.setSlug(toSlug(req.getSlug()));
        }
        c.setGroupName(req.getGroupName());
        c.setTagline(req.getTagline());
        c.setDescription(req.getDescription());
        c.setImageUrl(req.getImageUrl());
        c.setDisplayOrder(req.getDisplayOrder());
        c.setActive(req.isActive());
        c.setFeatured(req.isFeatured());
        return toCategoryDto(categoryRepository.save(c));
    }

    @Transactional
    public CatalogDtos.ProductDto createProduct(CatalogDtos.ProductUpsertRequest req) {
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> ApiException.notFound("Category not found"));
        String slug = toSlug(req.getSlug() != null && !req.getSlug().isBlank() ? req.getSlug() : req.getName());
        if (productRepository.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 6);
        }
        Product product = Product.builder()
                .category(cat)
                .name(req.getName().trim())
                .slug(slug)
                .shortDescription(req.getShortDescription())
                .description(req.getDescription())
                .allergenInfo(req.getAllergenInfo())
                .shelfLifeDays(req.getShelfLifeDays())
                .shelfLifeNote(req.getShelfLifeNote())
                .storageInstructions(req.getStorageInstructions())
                .perishable(req.isPerishable())
                .sameDayDeliveryEligible(req.isSameDayDeliveryEligible())
                .vegetarian(req.isVegetarian())
                .featured(req.isFeatured())
                .bestSeller(req.isBestSeller())
                .festivalSpecial(req.isFestivalSpecial())
                .giftHamper(req.isGiftHamper())
                .active(req.isActive())
                .published(req.isPublished())
                .build();

        applyIngredientsAndImages(product, req);

        int idx = 1;
        for (CatalogDtos.VariantUpsertRequest vr : req.getVariants()) {
            ProductVariant v = ProductVariant.builder()
                    .product(product)
                    .sku(vr.getSku().trim().toUpperCase())
                    .label(vr.getLabel().trim())
                    .weightGrams(vr.getWeightGrams())
                    .mrp(vr.getMrp())
                    .sellingPrice(vr.getSellingPrice())
                    .taxPercent(vr.getTaxPercent() != null ? vr.getTaxPercent() : new BigDecimal("5.00"))
                    .defaultVariant(vr.isDefaultVariant() || idx == 1)
                    .active(vr.isActive())
                    .displayOrder(idx++)
                    .build();
            product.getVariants().add(v);
        }

        product = productRepository.saveAndFlush(product);

        for (int i = 0; i < product.getVariants().size(); i++) {
            ProductVariant savedVar = product.getVariants().get(i);
            CatalogDtos.VariantUpsertRequest vr = req.getVariants().get(i);
            inventoryService.ensureInventory(savedVar, vr.getInitialStock(), vr.getLowStockThreshold());
        }

        return toProductDto(product);
    }

    @Transactional
    public CatalogDtos.ProductDto updateProduct(UUID id, CatalogDtos.ProductUpsertRequest req) {
        Product product = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> ApiException.notFound("Category not found"));

        product.setCategory(cat);
        product.setName(req.getName().trim());
        product.setShortDescription(req.getShortDescription());
        product.setDescription(req.getDescription());
        product.setAllergenInfo(req.getAllergenInfo());
        product.setShelfLifeDays(req.getShelfLifeDays());
        product.setShelfLifeNote(req.getShelfLifeNote());
        product.setStorageInstructions(req.getStorageInstructions());
        product.setPerishable(req.isPerishable());
        product.setSameDayDeliveryEligible(req.isSameDayDeliveryEligible());
        product.setVegetarian(req.isVegetarian());
        product.setFeatured(req.isFeatured());
        product.setBestSeller(req.isBestSeller());
        product.setFestivalSpecial(req.isFestivalSpecial());
        product.setGiftHamper(req.isGiftHamper());
        product.setActive(req.isActive());
        product.setPublished(req.isPublished());

        applyIngredientsAndImages(product, req);

        if (req.getVariants() != null && !req.getVariants().isEmpty()) {
            Map<UUID, ProductVariant> existingById = new HashMap<>();
            for (ProductVariant v : product.getVariants()) {
                existingById.put(v.getId(), v);
            }
            int idx = 1;
            for (CatalogDtos.VariantUpsertRequest vr : req.getVariants()) {
                if (vr.getId() != null && existingById.containsKey(vr.getId())) {
                    ProductVariant existing = existingById.get(vr.getId());
                    existing.setSku(vr.getSku().trim().toUpperCase());
                    existing.setLabel(vr.getLabel().trim());
                    existing.setWeightGrams(vr.getWeightGrams());
                    existing.setMrp(vr.getMrp());
                    existing.setSellingPrice(vr.getSellingPrice());
                    existing.setTaxPercent(vr.getTaxPercent() != null ? vr.getTaxPercent() : new BigDecimal("5.00"));
                    existing.setDefaultVariant(vr.isDefaultVariant());
                    existing.setActive(vr.isActive());
                    existing.setDisplayOrder(idx++);
                } else {
                    ProductVariant added = ProductVariant.builder()
                            .product(product)
                            .sku(vr.getSku().trim().toUpperCase())
                            .label(vr.getLabel().trim())
                            .weightGrams(vr.getWeightGrams())
                            .mrp(vr.getMrp())
                            .sellingPrice(vr.getSellingPrice())
                            .taxPercent(vr.getTaxPercent() != null ? vr.getTaxPercent() : new BigDecimal("5.00"))
                            .defaultVariant(vr.isDefaultVariant())
                            .active(vr.isActive())
                            .displayOrder(idx++)
                            .build();
                    product.getVariants().add(added);
                }
            }
        }

        product = productRepository.saveAndFlush(product);
        for (ProductVariant v : product.getVariants()) {
            inventoryService.ensureInventory(v, 25, 10);
        }
        return toProductDto(product);
    }

    @Transactional
    public void archiveProduct(UUID id) {
        Product product = productRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> ApiException.notFound("Product not found"));
        product.setActive(false);
        product.setPublished(false);
        product.setDeletedAt(Instant.now());
        productRepository.save(product);
    }

    private void applyIngredientsAndImages(Product product, CatalogDtos.ProductUpsertRequest req) {
        if (req.getIngredients() != null) {
            product.getIngredients().clear();
            for (String name : req.getIngredients()) {
                if (name == null || name.isBlank()) continue;
                Ingredient ing = ingredientRepository.findByNameIgnoreCase(name.trim())
                        .orElseGet(() -> ingredientRepository.save(Ingredient.builder().name(name.trim()).build()));
                product.getIngredients().add(ing);
            }
        }
        if (req.getImageUrls() != null) {
            product.getImages().clear();
            int order = 1;
            for (String url : req.getImageUrls()) {
                if (url == null || url.isBlank()) continue;
                product.getImages().add(ProductImage.builder()
                        .product(product)
                        .imageUrl(url.trim())
                        .altText(product.getName())
                        .primary(order == 1)
                        .displayOrder(order++)
                        .build());
            }
        }
    }

    public CatalogDtos.CategoryDto toCategoryDto(Category c) {
        return CatalogDtos.CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .slug(c.getSlug())
                .groupName(c.getGroupName())
                .tagline(c.getTagline())
                .description(c.getDescription())
                .imageUrl(c.getImageUrl())
                .displayOrder(c.getDisplayOrder())
                .active(c.isActive())
                .featured(c.isFeatured())
                .build();
    }

    public CatalogDtos.ProductDto toProductDto(Product p) {
        List<CatalogDtos.VariantDto> variantDtos = p.getVariants().stream()
                .filter(ProductVariant::isActive)
                .map(v -> {
                    Inventory inv = inventoryRepository.findByVariantId(v.getId()).orElse(null);
                    int avail = inv != null ? inv.getAvailableQuantity() : 0;
                    boolean inStock = inv == null || !inv.isTrackInventory() || avail > 0;
                    return CatalogDtos.VariantDto.builder()
                            .id(v.getId())
                            .sku(v.getSku())
                            .label(v.getLabel())
                            .weightGrams(v.getWeightGrams())
                            .mrp(v.getMrp())
                            .sellingPrice(v.getSellingPrice())
                            .taxPercent(v.getTaxPercent())
                            .defaultVariant(v.isDefaultVariant())
                            .active(v.isActive())
                            .availableStock(avail)
                            .inStock(inStock)
                            .lowStock(inv != null && inv.isLowStock())
                            .build();
                })
                .toList();

        BigDecimal startingPrice = variantDtos.stream()
                .map(CatalogDtos.VariantDto::getSellingPrice)
                .min(Comparator.naturalOrder())
                .orElse(BigDecimal.ZERO);

        BigDecimal startingMrp = variantDtos.stream()
                .min(Comparator.comparing(CatalogDtos.VariantDto::getSellingPrice))
                .map(CatalogDtos.VariantDto::getMrp)
                .orElse(startingPrice);

        boolean anyInStock = variantDtos.stream().anyMatch(CatalogDtos.VariantDto::isInStock);

        return CatalogDtos.ProductDto.builder()
                .id(p.getId())
                .categoryId(p.getCategory().getId())
                .categoryName(p.getCategory().getName())
                .categorySlug(p.getCategory().getSlug())
                .name(p.getName())
                .slug(p.getSlug())
                .shortDescription(p.getShortDescription())
                .description(p.getDescription())
                .allergenInfo(p.getAllergenInfo())
                .shelfLifeDays(p.getShelfLifeDays())
                .shelfLifeNote(p.getShelfLifeNote())
                .storageInstructions(p.getStorageInstructions())
                .perishable(p.isPerishable())
                .sameDayDeliveryEligible(p.isSameDayDeliveryEligible())
                .vegetarian(p.isVegetarian())
                .featured(p.isFeatured())
                .bestSeller(p.isBestSeller())
                .festivalSpecial(p.isFestivalSpecial())
                .giftHamper(p.isGiftHamper())
                .active(p.isActive())
                .published(p.isPublished())
                .averageRating(p.getAverageRating())
                .reviewCount(p.getReviewCount())
                .startingPrice(startingPrice)
                .startingMrp(startingMrp)
                .inStock(anyInStock)
                .ingredients(p.getIngredients().stream().map(Ingredient::getName).toList())
                .images(p.getImages().stream().map(img -> CatalogDtos.ProductImageDto.builder()
                        .id(img.getId())
                        .imageUrl(img.getImageUrl())
                        .altText(img.getAltText())
                        .primary(img.isPrimary())
                        .displayOrder(img.getDisplayOrder())
                        .build()).toList())
                .variants(variantDtos)
                .build();
    }

    private String toSlug(String input) {
        return input.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }
}
