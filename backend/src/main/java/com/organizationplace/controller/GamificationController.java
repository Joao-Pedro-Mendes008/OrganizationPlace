package com.organizationplace.controller;

import com.organizationplace.model.ApiDtos.*;
import com.organizationplace.service.GamificationService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class GamificationController {

    private final GamificationService gamificationService;

    public GamificationController(GamificationService gamificationService) {
        this.gamificationService = gamificationService;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard(Authentication authentication) {
        return gamificationService.getDashboard(authentication.getName());
    }

    @PostMapping("/progress/complete")
    public Map<String, Object> completeActivity(
            Authentication authentication,
            @Valid @RequestBody CompleteActivityRequest request
    ) {
        return gamificationService.completeActivity(authentication.getName(), request);
    }

    @GetMapping("/shop/items")
    public List<ShopCatalogItem> listItems() {
        return gamificationService.listShopCatalog();
    }

    @PostMapping("/shop/purchase")
    public DashboardResponse purchase(
            Authentication authentication,
            @Valid @RequestBody ShopActionRequest request
    ) {
        return gamificationService.purchaseItem(authentication.getName(), request.itemId());
    }

    @PostMapping("/shop/equip")
    public DashboardResponse equip(
            Authentication authentication,
            @Valid @RequestBody ShopActionRequest request
    ) {
        return gamificationService.equipItem(authentication.getName(), request.itemId());
    }
}
