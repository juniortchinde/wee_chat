package com.cyrille.weechat.message;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageResponse {
    private long id;
    private String content;
    private MessageType type;
    private MessageState state;
    private String senderId;
    private String recipientId;
    private LocalDateTime createdAt;
    private byte[] media;
}
