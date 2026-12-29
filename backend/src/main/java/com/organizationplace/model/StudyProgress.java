package com.organizationplace.model;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public class StudyProgress {
    private final String userId;
    private int totalExp = 0;
    private int availableExp = 0;
    private int streakDays = 1;
    private final Set<String> completedActivities = ConcurrentHashMap.newKeySet();
    private final Set<String> ownedShopItems = ConcurrentHashMap.newKeySet();
    private final Map<String, Integer> dailyExpByIsoDate = new ConcurrentHashMap<>();
    private String equippedFrame = "frame-primer-default";
    private String equippedTitle = "title-initiate";
    private String equippedBanner = "banner-primer-dark";
    private String equippedBadge = "badge-starter-commit";

    public StudyProgress(String userId) {
        this.userId = userId;
        this.ownedShopItems.add("frame-primer-default");
        this.ownedShopItems.add("title-initiate");
        this.ownedShopItems.add("banner-primer-dark");
        this.ownedShopItems.add("badge-starter-commit");
    }

    public String getUserId() { return userId; }
    public int getTotalExp() { return totalExp; }
    public void setTotalExp(int totalExp) { this.totalExp = totalExp; }
    public int getAvailableExp() { return availableExp; }
    public void setAvailableExp(int availableExp) { this.availableExp = availableExp; }
    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = streakDays; }
    public Set<String> getCompletedActivities() { return completedActivities; }
    public Set<String> getOwnedShopItems() { return ownedShopItems; }
    public Map<String, Integer> getDailyExpByIsoDate() { return dailyExpByIsoDate; }
    public String getEquippedFrame() { return equippedFrame; }
    public void setEquippedFrame(String equippedFrame) { this.equippedFrame = equippedFrame; }
    public String getEquippedTitle() { return equippedTitle; }
    public void setEquippedTitle(String equippedTitle) { this.equippedTitle = equippedTitle; }
    public String getEquippedBanner() { return equippedBanner; }
    public void setEquippedBanner(String equippedBanner) { this.equippedBanner = equippedBanner; }
    public String getEquippedBadge() { return equippedBadge; }
    public void setEquippedBadge(String equippedBadge) { this.equippedBadge = equippedBadge; }
}
