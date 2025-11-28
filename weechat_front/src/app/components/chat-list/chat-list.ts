import {Component, input, InputSignal, output} from '@angular/core';
import {ChatResponse} from '../../services/models/chat-response';
import {DatePipe} from '@angular/common';
import {UserResponse} from '../../services/models/user-response';
import {UserService} from '../../services/services/user.service';
import {ChatService} from '../../services/services/chat.service';
import {KeycloakService} from '../../utils/keycloak/keycloak.service';

@Component({
  selector: 'app-chat-list',
  imports: [
    DatePipe
  ],
  templateUrl: './chat-list.html',
  styleUrl: './chat-list.scss',
})
class ChatList {
  chats: InputSignal<ChatResponse[]> = input<ChatResponse[]>([])
  searchNewContact = false;
  contacts : Array<UserResponse> = [];
  chatSelected = output<ChatResponse>();

  constructor(
    private userService: UserService,
    private chatService: ChatService,
    private keycloakService: KeycloakService
  ) {
  }

  searchContact() {
    this.userService.getAllUsers()
      .then((users) => {
          this.contacts = users;
          this.searchNewContact = true;
      })
  }

  chatClicked(chat: ChatResponse) {
      this.chatSelected.emit(chat);
  }

  protected wrapMessage(lastMessage: string | undefined): string {
    if (lastMessage && lastMessage.length <= 20){
      return lastMessage
    }
    return lastMessage?.substring(0, 17) + "...";
  }

  selectContact(contact: UserResponse) {
    this.chatService.createChat({
      'sender-id': this.keycloakService.userId as string,
      'recipient-id': contact.id as string
    }).then((res) => {
      console.log(res)
        const chat: ChatResponse = {
          id: res.response,
          name: contact.firstname,
          recipientOnline: contact.online,
          lastMessageTime: contact.lastSeen,
          senderId: this.keycloakService.userId,
          recipientId: contact.id
        };
      const foundChat = this.chats().find((c) => c.id === chat.id )
      if (foundChat) {
          this.chatSelected.emit(foundChat);
          this.searchNewContact = false;
      }else {
        this.chats().unshift(chat);
        this.searchNewContact = false;
      }

    });
  }
}

export default ChatList
