import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {OrderService} from '../_service/order.service';
import {Order} from '../_model/order/order';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class OrdersComponent implements OnInit {

  orders: Order[] = [];
  orderPicking: Order[] = [];
  orderPicked: Order[] = [];
  orderStoring: Order[] = [];
  orderReturn: Order[] = [];
  orderCancel: Order[] = [];
  orderReadyToPick: Order[] = [];


  constructor(private orderService: OrderService) {
  }

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.getOrders();
  }


  getOrders() {
    this.orderService.getOrders().subscribe({
      next: orders => {
        console.log(JSON.stringify(orders))
        this.orders = orders
        this.orderPicking = orders.filter(o => o.status === "picking")
        this.orderReadyToPick = orders.filter(o => o.status === "ready_to_pick")
        this.orderStoring = orders.filter(o => o.status === "storing")
        this.orderReturn = orders.filter(o => o.status === "return")
        this.orderCancel = orders.filter(o => o.status === "cancel")
      }
    })
  }


}
