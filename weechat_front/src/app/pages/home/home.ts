import {Component, OnDestroy, OnInit} from '@angular/core';
import {ChatResponse} from '../../services/models/chat-response';
import {ChatService, MessagesService} from "../../services/services"
import ChatList from '../../components/chat-list/chat-list';
import {KeycloakService} from '../../utils/keycloak/keycloak.service';
import {MessageResponse} from '../../services/models/message-response';
import {DatePipe} from '@angular/common';
import {PickerComponent} from '@ctrl/ngx-emoji-mart';
import {FormsModule} from '@angular/forms';
import {EmojiData} from '@ctrl/ngx-emoji-mart/ngx-emoji';
import {MessageRequest} from '../../services/models/message-request';
import  * as Stomp from "stompjs"
import SockJS from 'sockjs-client';
import {Client} from 'stompjs';
import {Notification} from './notification';

@Component({
  selector: 'app-home',
  imports: [
    ChatList,
    DatePipe,
    PickerComponent,
    FormsModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})

export class Home implements OnInit, OnDestroy{
  chats: Array<ChatResponse> = [];
  selectedChat : ChatResponse = {};
  chatMessages: Array<MessageResponse> = [];
  showEmogis: boolean = false;
  messageContent: string =  "";
  socketClient: any = null;
  private notificationSubscription: any;

  ngOnInit(): void {
    this.initWebSocket()
    this.getAllchats()
  }

  ngOnDestroy(): void {
    if(this.socketClient !== null) {
      this.socketClient.disconnect();
      this.notificationSubscription.unsubscribe();
      this.socketClient = null;
    }
  }

  constructor(
    private chatService : ChatService,
    private keycloakService: KeycloakService,
    private messagesService : MessagesService
  ) {
  }

  private getAllchats() {
      this.chatService.getChatsByRecipient()
        .then(chatResponse => {
            this.chats = chatResponse
        })
  }

  logout() {
    this.keycloakService.logout();
  }

   userProfil() {
    this.keycloakService.accountManagement()
  }

  chatSelected(chatResponse: ChatResponse) {
    this.selectedChat = chatResponse;
    console.log(this.selectedChat)
    this.getAllChatMessages(chatResponse.id as string)
    this.setMessagesToSeen()
    this.selectedChat.unreadCount = 0
  }

  private getAllChatMessages(chatId: string) {
      this.messagesService.getMessages({"chat-id": chatId})
        .then((messages) => {
          this.chatMessages = messages
        })
  }

  private setMessagesToSeen() {
    this.messagesService.setMessagesToSeen({"chat-id": this.selectedChat.id as string})
      .then(() => {})
  }

  protected isSelfMessage(message: MessageResponse) {
    return message.senderId === this.keycloakService.userId;
  }

  protected uploadMedia(target: EventTarget | null) {

  }

  protected onSelectEmojis(emojiSelected: any) {
    const emoji: EmojiData = emojiSelected.emoji
    this.messageContent += emoji
  }

  protected keyDown(event: KeyboardEvent) {
    if (event.key === "Enter"){
      this.sendMessage()
    }
  }

  onClick() {
    this.setMessagesToSeen()
  }

  protected sendMessage() {
    if (this.messageContent) {
      const messageRequest: MessageRequest = {
        chatId: this.selectedChat.id,
        senderId: this.getSenderId(),
        recipientId: this.getRecipientId(),
        content: this.messageContent,
        type: "TEXT"
      }

      this.messagesService.saveMessage({
        body: messageRequest
      }).then( () => {
        const message: MessageResponse = {
          senderId : this.getSenderId(),
          recipientId: this.getRecipientId(),
         content: this.messageContent,
         type: "TEXT",
          state: "SENT",
          createdAt: new Date().toString()
        };
        this.selectedChat.lastMessage = this.messageContent
        this.chatMessages.push(message);
        this.messageContent = ''
        this.showEmogis = false;
      })

    }
  }

  private getSenderId() : string{
    if (this.selectedChat.senderId === this.keycloakService.userId) {
      return this.selectedChat.senderId as string
    }
    return this.selectedChat.recipientId as string
  }

  private getRecipientId() : string {
    if (this.selectedChat.senderId === this.keycloakService.userId) {
      return this.selectedChat.recipientId as string
    }
    return this.selectedChat.senderId as string
  }

  private initWebSocket() {
    if (this.keycloakService.keycloak.tokenParsed?.sub) {
      let ws = new SockJS('http://localhost:8080/ws') as WebSocket;
      this.socketClient = Stomp.over(ws) as Client;
      const subUrl = `/user/${this.keycloakService.keycloak.tokenParsed?.sub}/chat`
      this.socketClient.connect({"Authorization": 'Bearer ' + this.keycloakService.keycloak.token},
        () => {
            this.notificationSubscription = this.socketClient.subscribe(subUrl,
              (message: any) => {
                const notification: Notification  = JSON.parse(message.body)
                this.handleNotification(notification)
              },
              () => console.error("Error to connect ws")
              )
        })
    }
  }

  private handleNotification(notification: Notification) {
    if(!notification) return

    if (this.selectedChat && this.selectedChat.id === notification.chatId) {
      switch (notification.type){
        case "MESSAGE":
        case "IMAGE":
          const message : MessageResponse = {
            senderId: notification.senderId,
            recipientId: notification.recipientId,
            content: notification.content,
            type: notification.messageType,
            media: notification.media,
            createdAt: new Date().toString()
          }
          if (notification.type === "IMAGE"){
            this.selectedChat.lastMessage = "Attachment";
          }else {
            this.selectedChat.lastMessage = notification.content
          }
          this.chatMessages.push(message);
          break;
        case 'SEEN':
          this.chatMessages.forEach(m => m.state = "SEEN");
          break;
      }
    }
    else {
      const destChat  = this.chats.find(c => c.id === notification.chatId);
      if (destChat && notification.type !== "SEEN") {
        if (notification.type === "MESSAGE"){
          destChat.lastMessage = notification.content;
        }
        else if (notification.type === "IMAGE") {
          destChat.lastMessage = "Attachment";
        }
        destChat.lastMessageTime = new Date().toString();
        destChat.unreadCount! += 1;
      }
      else if (notification.type === "MESSAGE") {
        const newChat: ChatResponse = {
          id: notification.chatId,
          senderId: notification.senderId,
          recipientId: notification.recipientId,
          lastMessage : notification.content,
          name: notification.chatName,
          unreadCount: 1,
          lastMessageTime : new Date().toString()
        }
        this.chats.unshift(newChat)
      }
    }
  }
}
