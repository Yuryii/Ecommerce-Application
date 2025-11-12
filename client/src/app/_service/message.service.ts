import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Message } from '../_model/message/message';
import { getPaginatedResult, getPaginationHeader } from './paginationHelper';
import { MemberDetail, MemberDetailWithLastMessages, User } from '../_model/User';
import { BehaviorSubject, take } from 'rxjs';
import { Group } from '../_model/message/group';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  baseUrl = environment.apiUrl;
  hubUrl = environment.hubUrl;
  private hubConnection?: HubConnection;
  private messageThreadSource = new BehaviorSubject<Message[]>([]);
  messageThread$ = this.messageThreadSource.asObservable();


  constructor(private http: HttpClient) { }

  createHubConnection(user: User, otherUsername: string) {
    this.hubConnection = new HubConnectionBuilder()
      .withUrl(this.hubUrl + 'message?user=' + otherUsername, {
        accessTokenFactory: () => user.token
      })
      .withAutomaticReconnect()
      .build();
    
    this.hubConnection.start().catch(error => console.log(error));

    this.hubConnection.on('ReceiveMessageThread', messages => {
      this.messageThreadSource.next(messages);
    });

    this.hubConnection.on('UpdateGroup', (group: Group) => {
      if(group.connections.some(x => x.username === otherUsername))
      {
        this.messageThread$.pipe(take(1)).subscribe({
          next: messages => {
            messages.forEach(message => {
              if(!message.dateRead)
              {
                message.dateRead = new Date(Date.now());
              }
            })
            this.messageThreadSource.next([...messages]);
          }
        })
      }
    })

    this.hubConnection.on('NewMessage', message => {
      this.messageThread$.pipe(take(1)).subscribe({
        next: messages => {
          const alreadyExists = messages.some(m => m.id === message.id);
          if (!alreadyExists) {
            this.messageThreadSource.next([...messages, message]);
          }
        }
      });
    });
    
  }

  stopHubConnection() {
    if(this.hubConnection){
      this.hubConnection.stop();
    }
  }

  getMessages(pageNumber: number, pageSize: number, container: string) {
    let params = getPaginationHeader(pageNumber, pageSize);
    params = params.append('Container', container);
    return getPaginatedResult<Message[]>(this.baseUrl + 'api/messages', params, this.http);
  }

  getMessageThread(userName: string) {
    return this.http.get<Message[]>(this.baseUrl + 'api/messages/thread/' + userName);
  }
  setMessageThread(messages: Message[]) {
    this.messageThreadSource.next(messages);
  }
  

  async sendMessage(username:string, content: string){
    return this.hubConnection?.invoke('SendMessage', {recipientUsername: username, content})
      .catch(error => console.log(error));
  }

  deleteMessage(id: number){
    return this.http.delete(this.baseUrl + 'messages/' + id);
  }

  getUsersMessageMembers(){
    return this.http.get<MemberDetailWithLastMessages[]>(this.baseUrl+'api/messages/getusers-messagemembers/');
  }
}
