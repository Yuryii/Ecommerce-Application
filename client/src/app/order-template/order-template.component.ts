import {Component, Input, OnChanges, SimpleChanges} from '@angular/core';
import {Order} from '../_model/order/order';
import {Router} from "@angular/router";
import { UserService } from '../_service/user.service';

@Component({
  selector: 'app-order-template',
  templateUrl: './order-template.component.html',
  styleUrls: ['./order-template.component.css']
})
export class OrderTemplateComponent implements OnChanges {

  constructor(private router: Router, private userService: UserService){ }

  @Input() orders: Order[] = [];

  buyerNameMap: { [userId: string]: string } = {};


  ngOnChanges(changes: SimpleChanges) {
    if (changes['orders'] && this.orders?.length) {
      this.loadBuyerNames();
    }
  }

  loadBuyerNames() {
    this.orders.forEach(order => {
      const userId = order.note;
      if (userId && !this.buyerNameMap[userId]) {
        this.userService.getUserById(Number(userId)).subscribe({
          next: member => {
            this.buyerNameMap[userId] = member.firstName + ' ' + member.lastName;
          },
          error: () => {
            this.buyerNameMap[userId] = 'Không xác định';
          }
        });
      }
    });
  }

  translateStatus(status: string): string {
    switch (status) {
      case "picking":
        return "Đang giao hàng";
      case "picked":
        return "Giao hàng thành công";
      case "storing":
        return "Đang lưu kho";
      case "return":
        return "Đã hoàn hàng";
      case "cancel":
        return "Đã hủy";
      case "ready_to_pick":
        return "Đơn vị vận chuyển đang chuẩn bị lấy hàng";
    }
    return "Lỗi";
  }

  goToDetail(ghnCode: string) {
    this.router.navigate(['user/dashboard/order/detail', ghnCode]);
  }

  getBeforePipe(input: string): string {
    return input.split('|')[0] || '';
  }

  getAfterPipe(input: string): string {
    return input.split('|')[1] || '';
  }
}
