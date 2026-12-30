package com.gajendravilas.content;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "homepage_banners")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HomepageBanner {
    @Id
    private UUID id;

    @Column(nullable = false, length = 40)
    private String slot;

    @Column(length = 100)
    private String eyebrow;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(length = 320)
    private String subtitle;

    @Column(name = "cta_label", length = 80)
    private String ctaLabel;

    @Column(name = "cta_link", length = 255)
    private String ctaLink;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "display_order", nullable = false)
    @Builder.Default
    private int displayOrder = 0;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID();
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
