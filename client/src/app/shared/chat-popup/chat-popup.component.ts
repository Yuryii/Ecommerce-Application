import { User } from './../../_model/User';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'src/app/_service/message.service';

@Component({
  selector: 'app-chat-popup',
  templateUrl: './chat-popup.component.html',
  styleUrls: ['./chat-popup.component.css']
})
export class ChatPopupComponent implements OnInit {
  isOpen = false;
  chatWithId?: number;

  constructor(private route: ActivatedRoute, private messageService: MessageService){}

  togglePopup() {
    this.isOpen = !this.isOpen;
  
    if (!this.isOpen) {
      this.messageService.stopHubConnection();
      this.messageService.setMessageThread([]); // ✅ dọn state
    }
  }
  
  

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const chatId = Number(params['chatWith']);
      if (chatId) {
        this.chatWithId = chatId;
      }
    });
  }
}
