package com.gajendravilas.content;

import com.gajendravilas.common.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/content")
@RequiredArgsConstructor
@Tag(name = "Content & Settings", description = "Homepage banners, brand settings, and newsletter subscription")
public class ContentController {
    private final HomepageBannerRepository bannerRepository;
    private final ApplicationSettingRepository settingRepository;
    private final NewsletterSubscriberRepository newsletterRepository;

    @GetMapping("/banners")
    @Operation(summary = "Get active homepage banners")
    public ResponseEntity<ApiResponse<List<HomepageBanner>>> getBanners() {
        return ResponseEntity.ok(ApiResponse.ok(bannerRepository.findByActiveTrueOrderBySlotAscDisplayOrderAsc()));
    }

    @GetMapping("/settings")
    @Operation(summary = "Get public storefront configuration settings")
    public ResponseEntity<ApiResponse<Map<String, String>>> getPublicSettings() {
        Map<String, String> settings = new LinkedHashMap<>();
        for (ApplicationSetting s : settingRepository.findAll()) {
            settings.put(s.getSettingKey(), s.getSettingValue());
        }
        return ResponseEntity.ok(ApiResponse.ok(settings));
    }

    @PostMapping("/newsletter")
    @Operation(summary = "Subscribe to the Gajendra Vilas newsletter")
    public ResponseEntity<ApiResponse<Void>> subscribe(@Valid @RequestBody NewsletterRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        newsletterRepository.findByEmailIgnoreCase(email).ifPresentOrElse(
                existing -> {
                    existing.setActive(true);
                    newsletterRepository.save(existing);
                },
                () -> newsletterRepository.save(NewsletterSubscriber.builder().email(email).build())
        );
        return ResponseEntity.ok(ApiResponse.ok("Subscribed to Gajendra Vilas updates", null));
    }

    @Data
    public static class NewsletterRequest {
        @NotBlank @Email
        private String email;
    }
}
