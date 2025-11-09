package com.cyrille.weechat.chat;


import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/v1/chat")
@RequiredArgsConstructor
@Tag(name = "Chat")
public class chatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<StringResponse> createChat(
            @RequestParam("sender-id") String senderId,
            @RequestParam("recipient-id") String recipientId
    ) {
        final String chatId = chatService.createChat(senderId, recipientId);
        StringResponse response =  StringResponse.builder()
                .response(chatId)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<ChatResponse>> getChatsByRecipient(Authentication authentication) {
        return ResponseEntity.ok(this.chatService.getChatsByRecipientId(authentication));
    }

}
