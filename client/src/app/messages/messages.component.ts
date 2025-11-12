import { Message } from './../_model/message/message';
import { MessageService } from './../_service/message.service';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MemberDetail, MemberDetailWithLastMessages, User } from '../_model/User';
import { NgForm } from '@angular/forms';
import { UserService } from '../_service/user.service';
import { Pagination } from '../_model/pagination';
import { AccountService } from '../_service/account.service';
import { take } from 'rxjs';
import { PresenceService } from '../_service/presence.service';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css'],
})
export class MessagesComponent implements OnInit, OnDestroy {
  @ViewChild('messageForm') messageForm?: NgForm;
  @Input() chatWithId?: number;
  messageContent = '';
  pagination?: Pagination;
  Container = 'Outbox';
  pageNumber = 1;
  pageSize = 10;
  messages?: Message[];
  originUser?: User;

  memberDetails: MemberDetailWithLastMessages[] | undefined;
  selectedMember?: MemberDetail;

  constructor(
    private accountService: AccountService,
    private route: ActivatedRoute,
    public messsageService: MessageService,
    private userService: UserService,
    public presenceService: PresenceService,
    private router: Router
  ) {
      this.loadOriginUser();
  }
  ngOnDestroy(): void {
    this.messsageService.stopHubConnection();
  }

  ngOnInit(): void {
    this.loadOriginUser();
  
    this.route.queryParams.subscribe(params => {
      const id = Number(params['chatWith']);
  
      if (id) {
        this.loadChatWith(id);
      } else {
        this.loadMessages();
        this.getMemberDetails();
        this.loadMessageThread();
      }
    });
  }
  
  
  loadChatWith(id: number) {
    this.userService.getUserById(id).subscribe({
      next: member => {
        this.selectedMember = member;
        this.getMemberDetails(member);
        this.createHubConnection();
        this.loadMessages(); 
        this.loadMessageThread();

      }
    });
  }
  

  loadMessageThread() {
    this.messsageService.messageThread$.pipe(take(1)).subscribe((messages) => {
      const grouped = new Map<number, Message>();
      messages.forEach((msg) => {
        const otherId =
          msg.senderUserName === this.originUser?.userName
            ? msg.recipientId
            : msg.senderId;
        grouped.set(otherId, msg);
      });
  
      // Scroll sau khi load xong thread
      setTimeout(() => {
        this.scrollToBottom();
      }, 0);
    });
  }
  

  loadOriginUser() {
    this.accountService.currentUser$.pipe(take(1)).subscribe({
      next: (user) => {
        if (user) this.originUser = user;
      },
    });
  }

  loadMessages() {
  if (this.selectedMember) {
    // Nếu đã chọn người, thì load thread giữa 2 người
    this.messsageService.getMessageThread(this.selectedMember.userName).subscribe({
      next: (messages) => {
        this.messsageService.setMessageThread(messages);
        this.scrollToBottom();
      }
    });
  } else {
    // Nếu chưa chọn ai → load danh sách Outbox
    this.messsageService
      .getMessages(this.pageNumber, this.pageSize, this.Container)
      .subscribe({
        next: (response) => {
          this.messages = response.result || [];
          this.pagination = response.pagination;
        },
      });
  }
}


createHubConnection() {
  if (this.originUser && this.selectedMember?.userName) {
    // 🧹 Reset message thread trước khi connect
    this.messsageService.setMessageThread([]);
    
    this.messsageService.createHubConnection(
      this.originUser,
      this.selectedMember?.userName
    );
  }
}

  getMemberDetails(member?: MemberDetail) {
    this.messsageService.getUsersMessageMembers().subscribe({
      next: (members) => {
        console.log(members)
        this.memberDetails = members;
        if (member) {
          const existingMember = this.memberDetails.find(
            (p) => p.id == member.id
          );
            if (!existingMember && member) {
            const newMemberDetail: MemberDetailWithLastMessages = {
              ...member,
              lastMessage: 'Bạn chưa có tin nhắn nào!'
            };
            this.memberDetails.push(newMemberDetail);
            }
        }
      },
    });
  }

  selectMember(memberId: number) {
    const chosenMember = this.memberDetails?.find(p => p.id === memberId);
    if (chosenMember) {
      this.selectedMember = chosenMember;
  
      // Update query param (chatWith=ID) mà không reload route
      this.router.navigate([], {
        queryParams: { chatWith: chosenMember.id },
        queryParamsHandling: 'merge',
      });
  
      this.createHubConnection();
      this.loadMessageThread();
    }
  }
  
  

  sendMessage() {
    if (!this.selectedMember?.userName || !this.messageContent.trim()) return;
  
    const content = this.messageContent.trim();
  
    this.messsageService
      .sendMessage(this.selectedMember.userName, content)
      .then(() => {
        this.messageContent = '';
        this.messageForm?.reset();
  
        // ✅ KHÔNG thêm tin nhắn vào messageThread$ ở đây nữa!
        // Vì hub sẽ tự động nhận lại tin nhắn và thêm vào.
        
        // ✅ Update lastMessage
        const index = this.memberDetails?.findIndex(m => m.id === this.selectedMember?.id);
        if (index !== undefined && index >= 0 && this.memberDetails) {
          this.memberDetails[index].lastMessage = content;
        }
  
        // ✅ Scroll
        setTimeout(() => {
          this.scrollToBottom();
        }, 0);
      });
  }
  
  

  scrollToBottom() {
    const messageContainer = document.querySelector('.message-container');
    if (messageContainer) {
      messageContainer.scrollTop = messageContainer.scrollHeight;
    }
  }
}
