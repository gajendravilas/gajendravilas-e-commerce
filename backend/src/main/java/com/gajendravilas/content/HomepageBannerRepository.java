package com.gajendravilas.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface HomepageBannerRepository extends JpaRepository<HomepageBanner, UUID> {
    List<HomepageBanner> findByActiveTrueOrderBySlotAscDisplayOrderAsc();
    List<HomepageBanner> findAllByOrderBySlotAscDisplayOrderAsc();
}
