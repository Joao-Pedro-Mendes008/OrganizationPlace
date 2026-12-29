package com.organizationplace.repository;

import com.organizationplace.model.ApiDtos.ChatRoomRecord;
import com.organizationplace.model.StudyProgress;
import com.organizationplace.model.UserAccount;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class DataStore {

    public record PasswordResetRecord(String userId, Instant expiresAt) {}

    private final Map<String, UserAccount> usersById = new ConcurrentHashMap<>();
    private final Map<String, String> userIdByEmailHash = new ConcurrentHashMap<>();
    private final Map<String, String> userIdByInviteCode = new ConcurrentHashMap<>();
    private final Map<String, StudyProgress> progressByUserId = new ConcurrentHashMap<>();
    private final Map<String, PasswordResetRecord> resetByTokenHash = new ConcurrentHashMap<>();
    private final Map<String, ChatRoomRecord> roomsById = new ConcurrentHashMap<>();

    public synchronized void saveUser(UserAccount user) {
        usersById.put(user.getUserId(), user);
        userIdByEmailHash.put(user.getEmailHash(), user.getUserId());
        if (user.getInviteCode() != null) {
            userIdByInviteCode.put(user.getInviteCode(), user.getUserId());
        }
        progressByUserId.computeIfAbsent(user.getUserId(), StudyProgress::new);
    }

    public Optional<UserAccount> findUserById(String userId) {
        return Optional.ofNullable(usersById.get(userId));
    }

    public Optional<UserAccount> findUserByEmailHash(String emailHash) {
        String id = userIdByEmailHash.get(emailHash);
        return id != null ? Optional.ofNullable(usersById.get(id)) : Optional.empty();
    }

    public Optional<UserAccount> findUserByInviteCode(String inviteCode) {
        if (inviteCode == null) return Optional.empty();
        String id = userIdByInviteCode.get(inviteCode.trim().toUpperCase());
        return id != null ? Optional.ofNullable(usersById.get(id)) : Optional.empty();
    }

    public StudyProgress getOrCreateProgress(String userId) {
        return progressByUserId.computeIfAbsent(userId, StudyProgress::new);
    }

    public void savePasswordResetTokenHash(String tokenHash, String userId, Instant expiresAt) {
        if (resetByTokenHash.size() > 1000) {
            Instant now = Instant.now();
            resetByTokenHash.entrySet().removeIf(e -> e.getValue().expiresAt().isBefore(now));
        }
        resetByTokenHash.put(tokenHash, new PasswordResetRecord(userId, expiresAt));
    }

    public Optional<String> consumePasswordResetTokenHash(String tokenHash) {
        PasswordResetRecord record = resetByTokenHash.remove(tokenHash);
        if (record == null || record.expiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }
        return Optional.of(record.userId());
    }

    public void saveRoom(ChatRoomRecord room) {
        roomsById.put(room.roomId(), room);
    }

    public Optional<ChatRoomRecord> findRoomById(String roomId) {
        return Optional.ofNullable(roomsById.get(roomId));
    }

    public List<ChatRoomRecord> findRoomsForUser(String userId) {
        List<ChatRoomRecord> out = new ArrayList<>();
        for (ChatRoomRecord room : roomsById.values()) {
            if (room.memberIds().contains(userId)) {
                out.add(room);
            }
        }
        return out;
    }
}
