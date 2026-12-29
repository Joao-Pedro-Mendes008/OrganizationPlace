package com.organizationplace.service;

import com.organizationplace.model.ApiDtos.*;
import com.organizationplace.model.StudyProgress;
import com.organizationplace.repository.DataStore;
import com.organizationplace.repository.FirestoreSyncService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class GamificationService {

    private static final List<ShopCatalogItem> CATALOG = List.of(
            new ShopCatalogItem("frame-primer-default", "Borda Graphite Primer", "frame", 0, "Common"),
            new ShopCatalogItem("title-initiate", "Dev em Formação", "title", 0, "Common"),
            new ShopCatalogItem("banner-primer-dark", "Canvas GitHub Dark", "banner", 0, "Common"),
            new ShopCatalogItem("badge-starter-commit", "First Commit", "badge", 0, "Common"),
            new ShopCatalogItem("frame-commit-green", "Anel Commit Verified", "frame", 150, "Rare"),
            new ShopCatalogItem("frame-jvm-amber", "Anel JVM Virtual Thread", "frame", 300, "Epic"),
            new ShopCatalogItem("frame-zerotrust-cyan", "Escudo Zero-Trust E2EE", "frame", 450, "Epic"),
            new ShopCatalogItem("frame-staff-gold", "Insígnia Staff Backend Architect", "frame", 800, "Legendary"),
            new ShopCatalogItem("title-backend-dev", "Backend Engineer", "title", 120, "Common"),
            new ShopCatalogItem("title-mysql-dba", "Especialista MySQL & Dados", "title", 280, "Rare"),
            new ShopCatalogItem("title-sec-ops", "AppSec & JWT Specialist", "title", 400, "Epic"),
            new ShopCatalogItem("title-distributed-arch", "Staff Distributed Systems", "title", 750, "Legendary"),
            new ShopCatalogItem("banner-primer-matrix", "Contribution Graph Matrix", "banner", 200, "Rare"),
            new ShopCatalogItem("banner-sql-blueprint", "InnoDB B+Tree Blueprint", "banner", 350, "Epic"),
            new ShopCatalogItem("banner-cipher-grid", "AES-256-GCM Cipher Grid", "banner", 500, "Legendary"),
            new ShopCatalogItem("badge-bug-hunter", "OWASP Defender", "badge", 180, "Rare"),
            new ShopCatalogItem("badge-e2ee-pioneer", "E2EE Cryptographer", "badge", 320, "Epic")
    );

    private final DataStore dataStore;
    private final FirestoreSyncService firestoreSync;

    public GamificationService(DataStore dataStore, FirestoreSyncService firestoreSync) {
        this.dataStore = dataStore;
        this.firestoreSync = firestoreSync;
    }

    public List<ShopCatalogItem> listShopCatalog() {
        return CATALOG;
    }

    public DashboardResponse getDashboard(String userId) {
        StudyProgress progress = dataStore.getOrCreateProgress(userId);
        return toDashboardResponse(progress);
    }

    public synchronized Map<String, Object> completeActivity(String userId, CompleteActivityRequest req) {
        StudyProgress progress = dataStore.getOrCreateProgress(userId);
        String activityKey = req.activityId().trim();

        // Review Focus #1: Strict idempotency prevents duplicate EXP farming
        if (progress.getCompletedActivities().contains(activityKey)) {
            return Map.of(
                    "awarded", false,
                    "rewardExp", 0,
                    "totalExp", progress.getTotalExp(),
                    "availableExp", progress.getAvailableExp(),
                    "dashboard", toDashboardResponse(progress)
            );
        }

        int reward = switch (req.type().toUpperCase(Locale.ROOT)) {
            case "CHALLENGE" -> 250;
            case "TRACK_BONUS" -> 500;
            default -> 120;
        };

        progress.getCompletedActivities().add(activityKey);
        progress.setTotalExp(progress.getTotalExp() + reward);
        progress.setAvailableExp(progress.getAvailableExp() + reward);

        String todayIso = LocalDate.now(ZoneOffset.UTC).toString();
        progress.getDailyExpByIsoDate().merge(todayIso, reward, Integer::sum);

        dataStore.findUserById(userId).ifPresent(u -> firestoreSync.syncPublicProfileAsync(u, progress));

        return Map.of(
                "awarded", true,
                "rewardExp", reward,
                "totalExp", progress.getTotalExp(),
                "availableExp", progress.getAvailableExp(),
                "dashboard", toDashboardResponse(progress)
        );
    }

    public synchronized DashboardResponse purchaseItem(String userId, String itemId) {
        ShopCatalogItem item = CATALOG.stream()
                .filter(i -> i.id().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop item not found"));

        StudyProgress progress = dataStore.getOrCreateProgress(userId);
        if (progress.getOwnedShopItems().contains(item.id())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item already owned");
        }
        if (progress.getAvailableExp() < item.costExp()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient EXP balance");
        }

        progress.setAvailableExp(progress.getAvailableExp() - item.costExp());
        progress.getOwnedShopItems().add(item.id());
        equipInternal(progress, item);

        dataStore.findUserById(userId).ifPresent(u -> firestoreSync.syncPublicProfileAsync(u, progress));
        return toDashboardResponse(progress);
    }

    public synchronized DashboardResponse equipItem(String userId, String itemId) {
        ShopCatalogItem item = CATALOG.stream()
                .filter(i -> i.id().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop item not found"));

        StudyProgress progress = dataStore.getOrCreateProgress(userId);
        if (!progress.getOwnedShopItems().contains(item.id())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unlock item before equipping");
        }
        equipInternal(progress, item);
        dataStore.findUserById(userId).ifPresent(u -> firestoreSync.syncPublicProfileAsync(u, progress));
        return toDashboardResponse(progress);
    }

    private void equipInternal(StudyProgress progress, ShopCatalogItem item) {
        switch (item.category()) {
            case "frame" -> progress.setEquippedFrame(item.id());
            case "title" -> progress.setEquippedTitle(item.id());
            case "banner" -> progress.setEquippedBanner(item.id());
            case "badge" -> progress.setEquippedBadge(item.id());
        }
    }

    private DashboardResponse toDashboardResponse(StudyProgress progress) {
        int level = (progress.getTotalExp() / 350) + 1;
        List<Map<String, Object>> weekly = new ArrayList<>();
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Locale ptBr = Locale.forLanguageTag("pt-BR");

        for (int offset = 6; offset >= 0; offset--) {
            LocalDate day = today.minusDays(offset);
            String iso = day.toString();
            int exp = progress.getDailyExpByIsoDate().getOrDefault(iso, 0);
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("isoDate", iso);
            entry.put("dayLabel", day.getDayOfWeek().getDisplayName(TextStyle.SHORT, ptBr));
            entry.put("expEarned", exp);
            weekly.add(entry);
        }

        return new DashboardResponse(
                progress.getTotalExp(),
                progress.getAvailableExp(),
                level,
                progress.getStreakDays(),
                progress.getCompletedActivities(),
                progress.getOwnedShopItems(),
                progress.getEquippedFrame(),
                progress.getEquippedTitle(),
                progress.getEquippedBanner(),
                progress.getEquippedBadge(),
                weekly
        );
    }
}
