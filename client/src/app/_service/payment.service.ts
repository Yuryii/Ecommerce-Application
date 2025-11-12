import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import {HttpClient} from "@angular/common/http";
import { OrderDto } from '../_dto/OrderDto';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  baseUrl: string = environment.apiUrl;

  constructor(private http: HttpClient) { }

  checkOut(orderDto: OrderDto) {
    return this.http.post(this.baseUrl + "api/Payment", orderDto, { responseType: 'text' });
  }
}
