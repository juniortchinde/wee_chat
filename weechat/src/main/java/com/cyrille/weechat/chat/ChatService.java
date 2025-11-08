package com.cyrille.weechat.chat;


import com.cyrille.weechat.user.User;
import com.cyrille.weechat.user.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatRepository chatRepository;
    private final ChatMapper mapper;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<ChatResponse> getChatsByRecipientId(Authentication currentUser){
        final String userId = currentUser.getName();
        return chatRepository.findChatBySenderId(userId)
                .stream()
                .map(chat -> mapper.toChatResponse(chat, userId))
                .toList();
    }

    public String createChat(String senderId, String recipientId){
        Optional<Chat> existingChat = this.chatRepository.findChatBySenderIdAndRecipient(senderId, recipientId);
        if(existingChat.isPresent()){
            return existingChat.get().getId();
        }
        else {
            User sender  = userRepository.findUserByPublicId(senderId)
                    .orElseThrow(()-> new EntityNotFoundException("User with id " + senderId + " not found"));

            User recipient  = userRepository.findUserByPublicId(recipientId)
                    .orElseThrow(()-> new EntityNotFoundException("User with id " + recipientId + " not found"));

            Chat chat = new Chat();
            chat.setSender(sender);
            chat.setRecipient(recipient);
            Chat savedChat = chatRepository.save(chat);
            return savedChat.getId();
        }
    }

}
