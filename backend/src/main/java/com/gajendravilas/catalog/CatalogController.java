package com.gajendravilas.catalog;

import com.gajendravilas.common.ApiResponse;
import com.gajendravilas.common.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Catalog", description = "Public storefront categories and products")
public class CatalogController {
    private final CatalogService catalogService;

    @GetMapping("/categories")
    @Operation(summary = "List active storefront categories")
    public ResponseEntity<ApiResponse<List<CatalogDtos.CategoryDto>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getPublicCategories()));
    }

    @GetMapping("/products")
    @Operation(summary = "Browse, search, filter, and paginate storefront products")
    public ResponseEntity<ApiResponse<PageResponse<CatalogDtos.ProductDto>>> getProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean bestSeller,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(required = false) Boolean festivalSpecial,
            @RequestParam(required = false) Boolean giftHamper,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.searchProducts(
                category, search, bestSeller, featured, festivalSpecial, giftHamper,
                minPrice, maxPrice, sort, page, size)));
    }

    @GetMapping("/products/{slug}")
    @Operation(summary = "Get full product details including weight variants, stock, ingredients, and shelf-life")
    public ResponseEntity<ApiResponse<CatalogDtos.ProductDto>> getProduct(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getProductBySlug(slug)));
    }

    @GetMapping("/products/{slug}/related")
    @Operation(summary = "Get related products from the same category")
    public ResponseEntity<ApiResponse<List<CatalogDtos.ProductDto>>> getRelated(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getRelatedProducts(slug)));
    }
}
