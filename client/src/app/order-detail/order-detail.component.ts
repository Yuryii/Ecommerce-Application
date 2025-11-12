import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {OrderService} from '../_service/order.service';
import {OrderDetailDto} from '../_model/order/order';
import { UserService } from '../_service/user.service';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css']
})
export class OrderDetailComponent implements OnInit{
  ghnCode: string = '';
  orderDetail: OrderDetailDto | null = null;

  constructor(private route: ActivatedRoute, private orderService: OrderService, private userService: UserService) {
  }

  ngOnInit(): void {
    this.ghnCode = this.route.snapshot.paramMap.get('ghnCode') || '';
    console.log("fsdfsdfsdf" + this.ghnCode);
    this.orderService.getOrderDetail(this.ghnCode).subscribe(
      {
        next: order => {
          this.orderDetail = order;
          this.GetNameById(this.ghnCode);
        }
      }
    )

  }

  translateStatus(status: string): string {
    switch (status) {
      case "cancel":
        return "Đơn bị hủy";
        break;
      case "picking":
        return "Đang giao hàng";
        break;
      case "storing":
        return "Đơn hàng đang ở kho chuẩn bị giao tới bạn";
        break;
      case "picked":
        return "Giao hàng thành công";
        break;
      case "return":
        return "Đã trả hàng thành công";
        break;
      case "ready_to_pick":
          return "Thanh toán thành công đang chờ giao";
        break;
    }
    return "Không biết :v";
  }
  translateStatusDescription(status: string): string {
    switch (status) {
      case "cancel":
        return "Giao dịch bị hủy";
        break;
      case "picking":
        return "Đơn hàng đang được giao";
        break;
      case "storing":
        return "Đơn hàng đang ở kho chuẩn bị giao tới bạn";
        break;
      case "picked":
        return "Giao dịch thành công đã nhận hàng";
        break;
      case "return":
        return "Giao dịch bị hủy đã trả hàng về lại cho shop";
        break;
      case "ready_to_pick":
        return "Đang chờ đơn vị vận chuyển đến lấy hàng";
        break;
    }
    return "Không biết :v";
  }


  order = {
    paymentMethod: 'ATM',
    bankCode: 'NCB',
    ghnCode: 'GYQ89XQU',
    status: 'cancel',
    note: '',
    updated_date: '2025-04-11T07:58:53.349Z',
    to_name: 'ledung',
    to_phone: '0384852892',
    to_address: 'ewqe',
    cod_amount: 400000,
    items: [
      {
        quantity: 1,
        price: 0,
        length: 2,
        width: 2,
        height: 2,
        weight: 100
      }
    ],
    log: [
      {
        status: 'picking',
        updated_date: '2025-04-11T07:44:30.601Z'
      },
      {
        status: 'cancel',
        updated_date: '2025-04-11T07:58:53.349Z'
      }
    ]
  };

   formatDate(isoString: string) {
    const date = new Date(isoString);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // tháng bắt đầu từ 0
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day}-${month}-${year} ${hours}:${minutes}`;
  }

  getBeforePipe(input: string): string {
    return input.split('|')[0] || '';
  }

  getAfterPipe(input: string): string {
    return input.split('|')[1] || '';
  }

  buyerName = "";

  GetNameById(id: string) {
    if(this.orderDetail == null) return;
     this.userService.getUserById(Number(this.orderDetail.note)).subscribe({
       next: member => {
         this.buyerName = member.firstName + member.lastName;
         console.log(this.buyerName)
       }
     })
  }

}
