package com.cyrille.weechat.message;

import com.cyrille.weechat.file.FileUtils;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class MessageMapper {


    public MessageResponse toMessageResponse(Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .content(message.getContent())
                .senderId(message.getSenderId())
                .recipientId(message.getRecipientId())
                .type(message.getType())
                .state(message.getState())
                .createdAt(message.getCreatedDate())
                .media(FileUtils.readFileFromLocation(message.getMediaFilePath()))
                .build();
    }


}
