import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import { environment } from 'src/environments/environment';
import { Order, OrderDetailDto } from '../_model/order/order';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  baseUrl: string = environment.apiUrl

  constructor(private http: HttpClient) { }

  getOrders() {
    return this.http.get<Order[]>(this.baseUrl + "api/Order");
  }

  getOrderDetail(ghnCode: string){
    const url = this.baseUrl + "api/Order/" + ghnCode;
    console.log('GET URL:', url);
    return this.http.get<OrderDetailDto>(url);
  }

}
