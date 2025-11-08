package com.cyrille.weechat.message;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageRequest {
    private String senderId;
    private String recipientId;
    private String content;
    private MessageType type;
    private String chatId;
}
