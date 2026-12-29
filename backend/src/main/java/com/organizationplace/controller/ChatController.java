package com.organizationplace.controller;

import com.organizationplace.model.ApiDtos.AcceptInviteRequest;
import com.organizationplace.model.ApiDtos.ChatRoomRecord;
import com.organizationplace.model.UserAccount;
import com.organizationplace.repository.DataStore;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final DataStore dataStore;

    public ChatController(DataStore dataStore) {
        this.dataStore = dataStore;
    }

    @GetMapping("/rooms")
    public List<ChatRoomRecord> listRooms(Authentication authentication) {
        return dataStore.findRoomsForUser(authentication.getName());
    }

    @PostMapping("/invites/accept")
    public ChatRoomRecord acceptInvite(
            Authentication authentication,
            @Valid @RequestBody AcceptInviteRequest request
    ) {
        UserAccount me = dataStore.findUserById(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        UserAccount peer = dataStore.findUserByInviteCode(request.inviteCode())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invite code not found"));

        if (me.getUserId().equals(peer.getUserId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot accept your own invite code");
        }

        String sortedPair = Stream.of(me.getUserId(), peer.getUserId())
                .sorted()
                .collect(Collectors.joining("_"));
        String roomId = "room_" + sortedPair;

        ChatRoomRecord room = new ChatRoomRecord(
                roomId,
                me.getFullName() + " & " + peer.getFullName(),
                Set.of(me.getUserId(), peer.getUserId()),
                Map.of(me.getUserId(), me.getFullName(), peer.getUserId(), peer.getFullName()),
                Map.of(
                        me.getUserId(), me.getPublicKeyJwk() != null ? me.getPublicKeyJwk() : "",
                        peer.getUserId(), peer.getPublicKeyJwk() != null ? peer.getPublicKeyJwk() : ""
                ),
                Map.of(
                        me.getUserId(), me.getKeyFingerprint() != null ? me.getKeyFingerprint() : "",
                        peer.getUserId(), peer.getKeyFingerprint() != null ? peer.getKeyFingerprint() : ""
                ),
                Map.of(
                        me.getUserId(), me.getPreferredLang(),
                        peer.getUserId(), peer.getPreferredLang()
                ),
                Instant.now().toString()
        );
        dataStore.saveRoom(room);
        return room;
    }
}
