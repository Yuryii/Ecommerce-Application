import {Component, OnInit} from '@angular/core';
import {UserWithCartItems} from 'src/app/_model/Product/CartItem';
import {ProductSKUResponse} from 'src/app/_model/Product/ProductSKU';
import {CartService} from 'src/app/_service/cart.service';
import {ProductService} from 'src/app/_service/product.service';
import {firstValueFrom} from 'rxjs';
import {ToastrService} from "ngx-toastr";
import {GhnService} from 'src/app/_service/ghn.service';
import {UserService} from 'src/app/_service/user.service';
import {DeliveryAddress} from 'src/app/_model/DeliveryAddress';
import {FeeDto} from 'src/app/_dto/FeeDto';
import {PaymentService} from 'src/app/_service/payment.service';
import {OrderDto, OrderItem} from 'src/app/_dto/OrderDto';
import {Router} from "@angular/router";


@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {
  userWithCartItems: UserWithCartItems[] = [];
  amountOfItems = 0;
  selectedIds: string[] = [];
  isChossedAll = false;
  address: DeliveryAddress | null = null;
  feeDtos: FeeDto[] = [];
  total: number = 0;
  totalPrice: number = 0;
  totalAll: number = 0;
  orderDto: OrderDto = {} as OrderDto;
  description = "";

  constructor(
    private userService: UserService,
    private ghnService: GhnService,
    private cartService: CartService,
    private productService: ProductService,
    private toasrtService: ToastrService,
    private paymentService: PaymentService,
    private router: Router
  ) {
  }

  ngOnInit(): void {
    window.scrollTo(0, 0)
    this.getCartItems()
    this.getUserAddress();
  }

  getUserAddress() {
    this.userService.getUserWithDeliveryAddress().subscribe({
      next: user => {
        if (user != null) {
          this.address = user.deliveryAddresses.find(a => a.isMain === true) ?? null;
        }
      }
    })
  }

  chooseDeleteAll() {
    this.totalAll = 0;
    this.selectedIds = [];

    if (this.isChossedAll) {
      this.userWithCartItems.flatMap(u => u.cartItems.forEach(c => {
        if (c.productSKUWithAddressDTO.id) {
          this.selectedIds.push(c.productSKUWithAddressDTO.id)
        }
      }))
    }
    this.getFee();
  }

  selectDeleteSku(id: string) {
    if (this.selectedIds.includes(id)) {
      this.selectedIds = this.selectedIds.filter(item => item != id);
    } else {
      this.selectedIds.push(id);
    }

    this.getFee();
  }

  selectDeleteUserId(id: number) {
    var ids = this.userWithCartItems
      .filter(u => u.userId === id)
      .flatMap(u => u.cartItems.map(c => c.productSKUWithAddressDTO.id))

    if (ids.every(item => this.selectedIds.includes(item!))) {
      this.selectedIds = this.selectedIds.filter(item => !ids.includes(item));
    } else {
      if (ids) {
        ids.forEach(id => {
          if (id) {
            if (this.selectedIds.includes(id)) return;
            this.selectedIds.push(id)
          }
        })
      }
    }
    this.getFee();
  }

  isAllSku(userWithCartItem: UserWithCartItems): boolean {
    var ids = this.userWithCartItems
      .filter(u => u.userId === userWithCartItem.userId)
      .flatMap(u => u.cartItems.map(c => c.productSKUWithAddressDTO.id))

    if (ids.every(item => this.selectedIds.includes(item!))) {
      return true
    }
    ;

    return false;
  }

  getCartItems() {
    this.cartService.getCartItems().subscribe({
      next: (response) => {
        // Nếu response là object, chuyển thành mảng
        this.userWithCartItems = Array.isArray(response) ? response : [response];
        this.amountOfItems = this.userWithCartItems.reduce((total, u) => {
          return total += u.cartItems.length
        }, 0)
      },
      error: (err) => console.error('Error:', err),
    });
  }


  isAlertShow = true;

  closeAleart() {
    this.isAlertShow = false;
  }


  async increase(id: string) {
    // Tìm cartItem có id tương ứng
    const cartItem = this.userWithCartItems
      .flatMap(user => user.cartItems)
      .find(item => item.productSKUWithAddressDTO.id === id);

    if (!cartItem) return;

    try {
      // Chờ API trả về SKU
      const sku = await firstValueFrom(this.productService.getSkuById(id));

      if (sku) {
        const quantityAvailable = sku.quantity;
        if (cartItem.quantity < quantityAvailable) {
          cartItem.quantity += 1;
          this.cartService.addCartItem(1, sku.id).subscribe({});
          this.getFee()
        } else {
          this.toasrtService.warning("Sản phẩm trong giỏ đã đạt giới hạn hàng có sẵn của shop rồi", "Thêm sản phẩm không thành công!")
        }
      }
    } catch (error) {
      console.error("Lỗi khi lấy SKU:", error);
    }
  }


  async decrease(id: string) {
// Tìm cartItem có id tương ứng
    const cartItem = this.userWithCartItems
      .flatMap(user => user.cartItems)
      .find(item => item.productSKUWithAddressDTO.id === id);

    if (cartItem && cartItem.quantity > 1) {
      cartItem.quantity -= 1;
      this.cartService.decreseQuantity(id).subscribe({
        next: _ => {
          this.getFee();
        }
      });
    }

  }


  deleteCartItem(id: string) {
    this.cartService.deleteCartItem(id).subscribe()
  }


  selectedImgUrl = "fa-square";

  idSelected = 1;

  select(id: number) {
    this.idSelected = id;
  }

  getSkusByIds() {
    var skus: ProductSKUResponse[] = [];

    this.userWithCartItems.flatMap(u => u.cartItems.forEach(c => {
      if (c.productSKUWithAddressDTO.id != undefined) {
        if (this.selectedIds.includes(c.productSKUWithAddressDTO.id)) {
          skus.push(c.productSKUWithAddressDTO);
        }
      }
    }))
    return skus;
  }

  async getFee() {
    this.totalPrice = 0
    this.total = 0
    this.totalAll = 0;
    this.orderDto.orderItems = [];
    console.log(JSON.stringify(this.userWithCartItems));

    if (!this.address) {
      throw new Error("Address is not set");
    }

    const filteredUserWithCartItems = this.userWithCartItems
      .map(user => ({
        ...user,
        cartItems: user.cartItems.filter(item =>
          item.productSKUWithAddressDTO.id !== undefined &&
          this.selectedIds.includes(item.productSKUWithAddressDTO.id)
        )
      }))
      .filter(user => user.cartItems.length > 0);

    for (const u of filteredUserWithCartItems) {

      let height = 0, length = 0, weight = 0, width = 0;

      for (let i = 0; i < u.cartItems.length; i++) {

        const c = u.cartItems[i];
        // for payment
        if (!this.orderDto.orderItems) {
          this.orderDto.orderItems = [];
        }
        var orderItem: OrderItem = {
          skuId: c.productSKUWithAddressDTO.id!,
          quantity: c.quantity
        }

        if(this.orderDto.orderItems.some(o => o.skuId === c.productSKUWithAddressDTO.id!)) {
          this.orderDto.orderItems = this.orderDto.orderItems.filter(o => o.skuId != c.productSKUWithAddressDTO.id!);
        }else {
          this.orderDto.orderItems.push(orderItem!);
        }


        //-----

        this.totalPrice += c.quantity * c.productSKUWithAddressDTO.price

          const fee: FeeDto = {
            from_district_id: c.productSKUWithAddressDTO.deliveryAddressDto.districtId,
            from_ward_code: c.productSKUWithAddressDTO.deliveryAddressDto.wardCode,
            service_type_id: 2,
            to_district_id: this.address.districtId,
            to_ward_code: this.address.wardCode,
            height: c.productSKUWithAddressDTO.height,
            length: c.productSKUWithAddressDTO.length,
            weight: c.productSKUWithAddressDTO.weight,
            width: c.productSKUWithAddressDTO.width,
            insurance_value: 0,
            cod_failed_amount: 0,
            coupon: null
          };

          console.log("Call API with", JSON.stringify(fee));
          const feeResult = await this.ghnService.getFee(fee).toPromise();
          if (feeResult != undefined) {
            this.total += feeResult.total;
            this.totalAll = this.total + this.totalPrice
            console.log(feeResult.total)
            console.log(this.total)
            console.log(this.total + this.totalPrice)
          }

          // Reset kích thước sau khi call API
      }
      console.log(JSON.stringify(this.orderDto))
    }

    console.log("Total fee:", this.total);
  }

  checkOut() {
   switch (this.idSelected) {
     case 1:
       this.payBeforeRecive();
       break;
     case 2:
       this.payByQr();
       break;
     case 3:
       this.payOnline();
       break;
     case 4:
       this.payByVnPay();
   }
  }

  payBeforeRecive() {

  }

  payByVnPay() {
    this.orderDto.description = this.description;
    console.log(JSON.stringify(this.orderDto))

    this.paymentService.checkOut(this.orderDto).subscribe({
      next: url =>  window.location.href = url
    })
  }

  payByQr() {

  }

  payOnline() {

  }


  payments = [
    {
      id: 1,
      title: "Thanh toán khi nhận hàng",
      description: "Áp dụng cho đơn hàng dưới 2tr",
      imgUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMjIiIHZpZXdCb3g9IjAgMCAzMiAyMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgaWQ9IkZyYW1lIj4KPHBhdGggaWQ9IlZlY3RvciIgZD0iTTE0LjA2MiAyMC45QzEzLjc1NiAyMC45IDEzLjU1MTkgMjAuOSAxMy4zNDgxIDIwLjgwMTFMNS4xODc5NiAxOS4zMTYxQzQuODgxOTYgMTkuMzE2MSA0Ljc4MDA2IDE5LjExOCA0Ljc4MDA2IDE4LjgyMUw1Ljc5OTk2IDEzLjM3NjFWMTMuMjc3MkM2LjcxNzk2IDExLjU5NDEgOC42NTU4NiAxMS4wMDAxIDEwLjE4NTkgMTEuMDAwMUwxMy42NTM4IDcuNjM0MjJDMTQuMjY1OCA3LjEzOTEzIDE1LjE4MzggNy4wNDAyMyAxNS44OTc3IDcuNjM0MjJMMTYuMTAxOCA3LjgzMjMyQzE2LjgxNTcgOC41MjUyMiAxNy4wMTk4IDkuNTE1NDEgMTYuNTA5NyAxMC4yMDgzTDE0LjQ2OTYgMTIuNjgzMkMxNC4zNjc3IDEyLjc4MjEgMTQuMjY1NSAxMi45ODAyIDE0LjA2MTcgMTMuMDc5MUMxMy44NTc2IDEzLjI3NzIgMTMuNTUxNiAxMy41NzQyIDEzLjU1MTYgMTMuNzcyVjE0LjI2NzFDMTMuNTUxNiAxNC41NjQxIDEzLjY1MzUgMTQuODYxMSAxMy45NTk1IDE1LjE1ODFDMTQuNTcxNSAxNS42NTMyIDE1LjU5MTQgMTUuODUxIDE2LjUwOTQgMTUuNzUyMUgyMi43MzEzQzIyLjkzNTQgMTUuNzUyMSAyMy4xMzkyIDE1Ljg1MSAyMy4yNDE0IDE2LjE0OEMyMy4zNDMzIDE2LjM0NjEgMjMuMjQxNCAxNi41NDM5IDIzLjAzNzMgMTYuNzQyTDE4LjQ0NzMgMTkuNzEyQzE3LjczNCAyMC40MDQ5IDE1LjM4NzkgMjAuOSAxNC4wNjIgMjAuOVpNNS45MDE4NiAxOC41MjRMMTMuNTUxOSAxOS45MTAxQzE0LjM2OCAyMC4xMDgyIDE3LjIyMzkgMTkuNTE0MiAxNy43MzQgMTkuMDE5MUwyMC45OTgxIDE2Ljk0MDFIMTYuNTFDMTUuMzg3OSAxNy4xMzgyIDE0LjA2MiAxNi43NDIgMTMuMjQ1OSAxNi4xNDhDMTIuNzM1OCAxNS43NTIxIDEyLjQyOTggMTUuMTU4MSAxMi40Mjk4IDE0LjQ2NDlWMTMuOTY5OEMxMi40Mjk4IDEzLjM3NTggMTIuODM3NyAxMi44ODA3IDEzLjI0NTkgMTIuNTgzN0MxMy4zNDc4IDEyLjQ4NDggMTMuNDUgMTIuMzg1NiAxMy41NTE5IDEyLjE4NzhMMTUuNTkyIDkuNzEyOTJDMTUuNzk2MSA5LjQxNTkyIDE1LjU5MiA4LjkyMDgzIDE1LjI4NiA4LjUyNDkzTDE1LjA4MTkgOC4zMjY4M0MxNC43NzU5IDguMTI4NzQgMTQuMzY4IDguMjI3OTMgMTQuMjY1OCA4LjQyNTc0TDEwLjY5NiAxMS44OTA4QzEwLjY5NiAxMS44OTA4IDEwLjQ5MTkgMTEuOTg5NyAxMC4zOSAxMS45ODk3QzkuMDY0MDYgMTEuOTg5NyA3LjQzMTg2IDEyLjQ4NDggNi44MTk4NiAxMy42NzI4TDUuOTAxODYgMTguNTI0WiIgZmlsbD0iI0VCNkUzNCIgc3Ryb2tlPSIjRUI2RTM0IiBzdHJva2Utd2lkdGg9IjAuMyIvPgo8cGF0aCBpZD0iVmVjdG9yXzIiIGQ9Ik0xLjIwOTkzIDIwLjlDMC45MDM5MjkgMjAuOSAwLjY5OTgyOSAyMC42MDMgMC42OTk4MjkgMjAuNDA0OVYxMS40OTQ5QzAuNjk5ODI5IDExLjM5NiAwLjgwMTcyOSAxMS4xOTc5IDAuODAxNzI5IDExLjA5OUMwLjkwMzYzIDExLjAwMDEgMS4xMDc3MyAxMS4wMDAxIDEuMjA5NjMgMTEuMDAwMUMxLjkyMzUzIDExLjAwMDEgNS41OTU1MyAxMS4wOTkgNi42MTU3MyAxMi4wODkyQzYuODE5ODMgMTIuMTg4MSA2LjgxOTgzIDEyLjM4NjIgNi44MTk4MyAxMi40ODUxQzYuNTEzODMgMTUuNjUzMiA1Ljc5OTkzIDE4LjkyMDIgNS43OTk5MyAxOS4wMTkxQzUuNzk5OTMgMTkuMTE4IDUuNjk4MDMgMTkuMjE3MiA1LjU5NTgzIDE5LjMxNjFDNS40OTM2MyAxOS40MTUgMi45NDM3MyAyMC45IDEuMjA5OTMgMjAuOVpNMS43MTk3MyAxMS45OVYxOS44MTA5QzIuNzM5NjMgMTkuNjEyOCA0LjE2NzczIDE4LjkxOTkgNC44ODE2MyAxOC41MjRDNS4wODU3MyAxNy44MzExIDUuNTk1NTMgMTUuMTU4MSA1Ljc5OTYzIDEyLjU4NEM0Ljk4MzgzIDEyLjI4NyAzLjE0NzgzIDEyLjA4ODkgMS43MTk3MyAxMS45OVpNMjAuNTg5OCAxMC45OTk4QzE5LjI2MzkgMTAuOTk5OCAxOC4xNDE4IDEwLjMwNjkgMTguMDM5OSA5LjQxNTk0QzE4LjAzOTkgOS4xMTg5NCAxOC4yNDQgOC45MjA4NCAxOC40NDc4IDguOTIwODRDMTguNzUzOCA4LjkyMDg0IDE4Ljk1NzkgOS4xMTg5NCAxOC45NTc5IDkuMzE2NzRDMTguOTU3OSA5LjYxMzc0IDE5LjY3MTggMTAuMDA5NiAyMC40ODc5IDEwLjAwOTZDMjEuMzA0IDEwLjAwOTYgMjIuMDE3OSA5LjYxMzc0IDIyLjAxNzkgOS4yMTc1NUMyMi4wMTc5IDkuMDE5NDUgMjEuNzExOSA4LjYyMzU1IDIwLjQ4NzkgOC41MjQ2NUgyMC4zODZDMTkuNjcyMSA4LjQyNTc1IDE3LjkzOCA4LjEyODc1IDE3LjkzOCA2Ljg0MTU2QzE3LjkzOCA1Ljg1MTY2IDE5LjA2MDEgNS4wNTk1NyAyMC40ODc5IDUuMDU5NTdDMjEuODEzOCA1LjA1OTU3IDIyLjkzNTkgNS43NTI0NyAyMy4wMzc4IDYuNjQzNDdDMjMuMDM3OCA2Ljk0MDQ2IDIyLjgzMzcgNy4xMzg1NiAyMi42Mjk5IDcuMTM4NTZDMjIuMzIzOSA3LjEzODU2IDIyLjExOTggNi45NDA0NiAyMi4xMTk4IDYuNzQyNjZDMjIuMTE5OCA2LjQ0NTY2IDIxLjQwNTkgNi4wNDk3NiAyMC41ODk4IDYuMDQ5NzZDMTkuNzczNyA2LjA0OTc2IDE5LjA1OTggNi40NDU2NiAxOS4wNTk4IDYuODQxODVDMTkuMDU5OCA3LjAzOTk1IDE5LjM2NTggNy40MzU4NSAyMC41ODk4IDcuNTM0NzVIMjAuNjkxN0MyMS40MDU2IDcuNjMzNjUgMjMuMTM5NyA3LjkzMDY1IDIzLjEzOTcgOS4yMTc4NEMyMy4xMzk3IDEwLjIwOCAyMi4wMTc5IDEwLjk5OTggMjAuNTg5OCAxMC45OTk4WiIgZmlsbD0iI0VCNkUzNCIgc3Ryb2tlPSIjRUI2RTM0IiBzdHJva2Utd2lkdGg9IjAuMyIvPgo8cGF0aCBpZD0iVmVjdG9yXzMiIGQ9Ik0yMC41ODk4IDExLjk5QzIwLjI4MzggMTEuOTkgMjAuMDc5NyAxMS43OTE5IDIwLjA3OTcgMTEuNDk0OVY0LjU2NDk5QzIwLjA3OTcgNC4yNjggMjAuMjgzOCA0LjA2OTkgMjAuNTg5OCA0LjA2OTlDMjAuODk1OCA0LjA2OTkgMjEuMDk5OSA0LjI2OCAyMS4wOTk5IDQuNTY0OTlWMTEuNDk0OUMyMS4wOTk5IDExLjY5MyAyMC44OTU4IDExLjk5IDIwLjU4OTggMTEuOTlaTTI3LjcyOTcgNC4wNjk5SDI1LjY4OTZDMjUuMzgzNiA0LjA2OTkgMjUuMTc5NSAzLjc3MjkgMjUuMTc5NSAzLjU3NDgxQzI1LjE3OTUgMy4zNzY3MSAyNS4zODM2IDMuMDc5NzEgMjUuNjg5NiAzLjA3OTcxSDI3LjcyOTdDMjguMDM1NyAzLjA3OTcxIDI4LjIzOTggMy4yNzc4MSAyOC4yMzk4IDMuNTc0ODFDMjguMjM5OCAzLjg3MTggMjguMDM1NyA0LjA2OTkgMjcuNzI5NyA0LjA2OTlaIiBmaWxsPSIjRUI2RTM0IiBzdHJva2U9IiNFQjZFMzQiIHN0cm9rZS13aWR0aD0iMC4zIi8+CjxwYXRoIGlkPSJWZWN0b3JfNCIgZD0iTTMwLjc4OTggMTQuOTZIMTYuNTFDMTYuMjA0IDE0Ljk2IDE1Ljk5OTkgMTQuNzYxOSAxNS45OTk5IDE0LjQ2NDlDMTUuOTk5OSAxNC4xNjc5IDE2LjIwNCAxMy45Njk4IDE2LjUxIDEzLjk2OThIMzAuMjhWMi4wODk4N0gxMC44OTk4VjcuNTM0NzVDMTAuODk5OCA3LjgzMTc1IDEwLjY5NTcgOC4wMjk4NSAxMC4zODk3IDguMDI5ODVDMTAuMDgzNyA4LjAyOTg1IDkuODc5NTggNy43MzI4NSA5Ljg3OTU4IDcuNTM0NzVWMS41OTUwN0M5Ljg3OTg4IDEuMjk4MDcgMTAuMDg0IDEuMDk5OTggMTAuMzkgMS4wOTk5OEgzMC43OTAxQzMxLjA5NjEgMS4wOTk5OCAzMS4zMDAyIDEuMjk4MDcgMzEuMzAwMiAxLjU5NTA3VjE0LjQ2NDlDMzEuMjk5OSAxNC42NjMgMzEuMDk1OCAxNC45NiAzMC43ODk4IDE0Ljk2WiIgZmlsbD0iI0VCNkUzNCIgc3Ryb2tlPSIjRUI2RTM0IiBzdHJva2Utd2lkdGg9IjAuMyIvPgo8L2c+Cjwvc3ZnPgo=",
    },
    {
      id: 2,
      title: "Quét mã QR, chuyển khoản",
      description: "Chuyển khoản cho tài khoản Oreka",
      imgUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4NCjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwMF84NDU4XzIwMjUwKSI+DQo8cGF0aCBkPSJNNiA2LjYyNUM2IDYuNDU5MjQgNi4wNjU4NSA2LjMwMDI3IDYuMTgzMDYgNi4xODMwNkM2LjMwMDI3IDYuMDY1ODUgNi40NTkyNCA2IDYuNjI1IDZIMTAuMzc1QzEwLjU0MDggNiAxMC42OTk3IDYuMDY1ODUgMTAuODE2OSA2LjE4MzA2QzEwLjkzNDIgNi4zMDAyNyAxMSA2LjQ1OTI0IDExIDYuNjI1QzExIDYuNzkwNzYgMTAuOTM0MiA2Ljk0OTczIDEwLjgxNjkgNy4wNjY5NEMxMC42OTk3IDcuMTg0MTUgMTAuNTQwOCA3LjI1IDEwLjM3NSA3LjI1SDcuMjVWMTAuMzc1QzcuMjUgMTAuNTQwOCA3LjE4NDE1IDEwLjY5OTcgNy4wNjY5NCAxMC44MTY5QzYuOTQ5NzMgMTAuOTM0MiA2Ljc5MDc2IDExIDYuNjI1IDExQzYuNDU5MjQgMTEgNi4zMDAyNyAxMC45MzQyIDYuMTgzMDYgMTAuODE2OUM2LjA2NTg1IDEwLjY5OTcgNiAxMC41NDA4IDYgMTAuMzc1VjYuNjI1Wk0yMSA2LjYyNUMyMSA2LjQ1OTI0IDIxLjA2NTggNi4zMDAyNyAyMS4xODMxIDYuMTgzMDZDMjEuMzAwMyA2LjA2NTg1IDIxLjQ1OTIgNiAyMS42MjUgNkgyNS4zNzVDMjUuNTQwOCA2IDI1LjY5OTcgNi4wNjU4NSAyNS44MTY5IDYuMTgzMDZDMjUuOTM0MiA2LjMwMDI3IDI2IDYuNDU5MjQgMjYgNi42MjVWMTAuMzc1QzI2IDEwLjU0MDggMjUuOTM0MiAxMC42OTk3IDI1LjgxNjkgMTAuODE2OUMyNS42OTk3IDEwLjkzNDIgMjUuNTQwOCAxMSAyNS4zNzUgMTFDMjUuMjA5MiAxMSAyNS4wNTAzIDEwLjkzNDIgMjQuOTMzMSAxMC44MTY5QzI0LjgxNTggMTAuNjk5NyAyNC43NSAxMC41NDA4IDI0Ljc1IDEwLjM3NVY3LjI1SDIxLjYyNUMyMS40NTkyIDcuMjUgMjEuMzAwMyA3LjE4NDE1IDIxLjE4MzEgNy4wNjY5NEMyMS4wNjU4IDYuOTQ5NzMgMjEgNi43OTA3NiAyMSA2LjYyNVpNNi42MjUgMjFDNi43OTA3NiAyMSA2Ljk0OTczIDIxLjA2NTggNy4wNjY5NCAyMS4xODMxQzcuMTg0MTUgMjEuMzAwMyA3LjI1IDIxLjQ1OTIgNy4yNSAyMS42MjVWMjQuNzVIMTAuMzc1QzEwLjU0MDggMjQuNzUgMTAuNjk5NyAyNC44MTU4IDEwLjgxNjkgMjQuOTMzMUMxMC45MzQyIDI1LjA1MDMgMTEgMjUuMjA5MiAxMSAyNS4zNzVDMTEgMjUuNTQwOCAxMC45MzQyIDI1LjY5OTcgMTAuODE2OSAyNS44MTY5QzEwLjY5OTcgMjUuOTM0MiAxMC41NDA4IDI2IDEwLjM3NSAyNkg2LjYyNUM2LjQ1OTI0IDI2IDYuMzAwMjcgMjUuOTM0MiA2LjE4MzA2IDI1LjgxNjlDNi4wNjU4NSAyNS42OTk3IDYgMjUuNTQwOCA2IDI1LjM3NVYyMS42MjVDNiAyMS40NTkyIDYuMDY1ODUgMjEuMzAwMyA2LjE4MzA2IDIxLjE4MzFDNi4zMDAyNyAyMS4wNjU4IDYuNDU5MjQgMjEgNi42MjUgMjFaTTI1LjM3NSAyMUMyNS41NDA4IDIxIDI1LjY5OTcgMjEuMDY1OCAyNS44MTY5IDIxLjE4MzFDMjUuOTM0MiAyMS4zMDAzIDI2IDIxLjQ1OTIgMjYgMjEuNjI1VjI1LjM3NUMyNiAyNS41NDA4IDI1LjkzNDIgMjUuNjk5NyAyNS44MTY5IDI1LjgxNjlDMjUuNjk5NyAyNS45MzQyIDI1LjU0MDggMjYgMjUuMzc1IDI2SDIxLjYyNUMyMS40NTkyIDI2IDIxLjMwMDMgMjUuOTM0MiAyMS4xODMxIDI1LjgxNjlDMjEuMDY1OCAyNS42OTk3IDIxIDI1LjU0MDggMjEgMjUuMzc1QzIxIDI1LjIwOTIgMjEuMDY1OCAyNS4wNTAzIDIxLjE4MzEgMjQuOTMzMUMyMS4zMDAzIDI0LjgxNTggMjEuNDU5MiAyNC43NSAyMS42MjUgMjQuNzVIMjQuNzVWMjEuNjI1QzI0Ljc1IDIxLjQ1OTIgMjQuODE1OCAyMS4zMDAzIDI0LjkzMzEgMjEuMTgzMUMyNS4wNTAzIDIxLjA2NTggMjUuMjA5MiAyMSAyNS4zNzUgMjFaTTExIDExSDEyLjI1VjEyLjI1SDExVjExWiIgZmlsbD0iI0VCNkUzNCIvPg0KPHBhdGggZD0iTTE0Ljc1IDguNUg4LjVWMTQuNzVIMTQuNzVWOC41Wk05Ljc1IDkuNzVIMTMuNVYxMy41SDkuNzVWOS43NVpNMTIuMjUgMTkuNzVIMTFWMjFIMTIuMjVWMTkuNzVaIiBmaWxsPSIjRUI2RTM0Ii8+DQo8cGF0aCBkPSJNMTQuNzUgMTcuMjVIOC41VjIzLjVIMTQuNzVWMTcuMjVaTTkuNzUgMTguNUgxMy41VjIyLjI1SDkuNzVWMTguNVpNMTkuNzUgMTFIMjFWMTIuMjVIMTkuNzVWMTFaIiBmaWxsPSIjRUI2RTM0Ii8+DQo8cGF0aCBkPSJNMTcuMjUgOC41SDIzLjVWMTQuNzVIMTcuMjVWOC41Wk0xOC41IDkuNzVWMTMuNUgyMi4yNVY5Ljc1SDE4LjVaTTE2IDE2VjE4LjVIMTcuMjVWMTkuNzVIMTZWMjFIMTguNVYxOC41SDE5Ljc1VjIxSDIxVjE5Ljc1SDIzLjVWMTguNUgxOS43NVYxNkgxNlpNMTguNSAxOC41SDE3LjI1VjE3LjI1SDE4LjVWMTguNVpNMjMuNSAyMUgyMi4yNVYyMi4yNUgxOS43NVYyMy41SDIzLjVWMjFaTTE4LjUgMjMuNVYyMi4yNUgxNlYyMy41SDE4LjVaIiBmaWxsPSIjRUI2RTM0Ii8+DQo8cGF0aCBkPSJNMjEgMTcuMjVIMjMuNVYxNkgyMVYxNy4yNVoiIGZpbGw9IiNFQjZFMzQiLz4NCjwvZz4NCjxkZWZzPg0KPGNsaXBQYXRoIGlkPSJjbGlwMF84NDU4XzIwMjUwIj4NCjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0id2hpdGUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYgNikiLz4NCjwvY2xpcFBhdGg+DQo8L2RlZnM+DQo8L3N2Zz4NCg==",
    },
    {
      id: 3,
      title: "Thanh toán online",
      description: "Thanh toán bằng Visa, Banking...",
      imgUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMTgiIHZpZXdCb3g9IjAgMCAyNCAxOCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGcgaWQ9IkZyYW1lIiBjbGlwLXBhdGg9InVybCgjY2xpcDBfNjFfMzg2KSI+CjxwYXRoIGlkPSJWZWN0b3IiIGQ9Ik0zLjE0MDM1IDEyLjk1OTVINi4wOTMzOFYxNC4zOTk1SDMuMTQwMzVWMTIuOTU5NVoiIGZpbGw9IiNFQjZFMzQiLz4KPHBhdGggaWQ9IlZlY3Rvcl8yIiBkPSJNMjEuNTk3NyAwSDUuMzU1MzZDNC4xMzQxMSAwIDMuMTQwNTMgMC45Njk0NDggMy4xNDA1MyAyLjE2MDY3VjMuNTk5OTVIMi40MDIzNEMxLjE4MDgzIDMuNTk5OTUgMC4xODc1IDQuNTY5NCAwLjE4NzUgNS43NjAzN1YxNS44Mzk4QzAuMTg3NSAxNy4wMzAxIDEuMTgwODMgMTcuOTk5NyAyLjQwMjM0IDE3Ljk5OTdIMTcuOTA2NEMxOS4xMjc3IDE3Ljk5OTcgMjAuMTIxMyAxNy4wMzAzIDIwLjEyMTMgMTUuODM5OEgyMS41OTc5QzIyLjgxOTIgMTUuODM5OCAyMy44MTI4IDE0Ljg3MDEgMjMuODEyOCAxMy42NzkyVjIuMTYwNjdDMjMuODEyNSAwLjk2OTQ0OCAyMi44MTg5IDAgMjEuNTk3NyAwWk0xOC42NDQ2IDE1Ljg0MDFDMTguNjQ0NiAxNi4yMzY2IDE4LjMxMyAxNi41NTk1IDE3LjkwNjQgMTYuNTU5NUgyLjQwMjM0QzEuOTk0OTkgMTYuNTU5NSAxLjY2NDE0IDE2LjIzNjggMS42NjQxNCAxNS44NDAxVjkuMzYwMzJIMTguNjQ0OVYxNS44NDAxSDE4LjY0NDZaTTE4LjY0NDYgNy45MTk1NEgxLjY2NDE0VjUuNzYwMzdDMS42NjQxNCA1LjM2MjM4IDEuOTk0OTkgNS4wNDA0OCAyLjQwMjM0IDUuMDQwNDhIMTcuOTA2NEMxOC4zMTMgNS4wNDA0OCAxOC42NDQ2IDUuMzYyMzggMTguNjQ0NiA1Ljc2MDM3VjcuOTE5NTRaTTIyLjMzNjEgMTMuNjc5NEMyMi4zMzYxIDE0LjA3NzQgMjIuMDA0NSAxNC4zOTkzIDIxLjU5NzkgMTQuMzk5M0gyMC4xMjEzVjUuNzYwMzdDMjAuMTIxMyA0LjU2OTQgMTkuMTI3NyAzLjU5OTcgMTcuOTA2NCAzLjU5OTdINC42MTcxN1YyLjE2MDQyQzQuNjE3MTcgMS43NjI0MyA0Ljk0ODAyIDEuNDM5NzggNS4zNTUzNiAxLjQzOTc4SDIxLjU5NzdDMjIuMDA0MiAxLjQzOTc4IDIyLjMzNTkgMS43NjI0MyAyMi4zMzU5IDIuMTYwNDJMMjIuMzM2MSAxMy42Nzk0WiIgZmlsbD0iI0VCNkUzNCIvPgo8L2c+CjxkZWZzPgo8Y2xpcFBhdGggaWQ9ImNsaXAwXzYxXzM4NiI+CjxyZWN0IHdpZHRoPSIyMy42MjUiIGhlaWdodD0iMTgiIGZpbGw9IndoaXRlIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLjE4NzUpIi8+CjwvY2xpcFBhdGg+CjwvZGVmcz4KPC9zdmc+Cg==",
    },
    {
      id: 4,
      title: "VNPAY",
      description: "Số tiền tối thiểu: 1.000đ",
      imgUrl: "./assets/VNPayLogo.jpg",
    }
  ]

}
