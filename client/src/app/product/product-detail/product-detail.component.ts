import { PresenceService } from './../../_service/presence.service';
import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {GalleryItem, ImageItem} from 'ng-gallery';
import {DeliveryAddress} from 'src/app/_model/DeliveryAddress';
import {ProductResponse} from 'src/app/_model/Product/Product';
import {ProductPhoto} from 'src/app/_model/Product/ProductPhoto';
import {ProductSKUResponse} from 'src/app/_model/Product/ProductSKU';
import {UserWithDeliveryAddresses} from 'src/app/_model/UserWithDeliveryAddresses';
import {CartService} from 'src/app/_service/cart.service';
import {ProductService} from 'src/app/_service/product.service';
import {UserService} from 'src/app/_service/user.service';
import {ToastrService} from "ngx-toastr";
import {UserWithCartItems} from 'src/app/_model/Product/CartItem';
import { MemberDetail } from 'src/app/_model/User';
import { ReviewshopService } from 'src/app/_service/reviewshop.service';
import { MessageService } from 'src/app/_service/message.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css'],
})
export class ProductDetailComponent implements OnInit {
  userWithDeliveryAddresses: UserWithDeliveryAddresses | null = null;
  address: DeliveryAddress | null = null;
  product: ProductResponse | null = null;
  sku: ProductSKUResponse | null = null;
  images: GalleryItem[] = [];
  productId!: string; // Đổi sang kiểu string
  userWithCartItems: UserWithCartItems[] = [];

  reviews = {
    count: 0,
    decimalrating: 0
  }

  memberDetail: MemberDetail | undefined

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private userService: UserService,
    private cartService: CartService,
    private toasrtService: ToastrService,
    private router: Router,
    private reviewService: ReviewshopService,
    public presenceService: PresenceService,
    private messageService: MessageService
  ) {
  }

  ngOnInit(): void {
    window.scrollTo(0, 0);
    // Lấy productId từ route
    this.route.paramMap.subscribe(params => {
      this.productId = params.get('id')!; // Lấy trực tiếp dưới dạng string
      if (this.productId) {
        this.loadProduct();
      }
    });
    this.getAddress();
  }

  getAddress() {
    this.productService.getProductAddressById(this.product!).subscribe({
      next: address => {
        console.log(address)
        this.address = address;
      }
    })
  }

  loadUserWithDeliveryAddress() {
    this.userService.getUserWithDeliveryAddress().subscribe({
      next: user => {
        this.userWithDeliveryAddresses = user;
      }
    })
  }

  loadProduct() {
    this.productService.getProductResponseById(this.productId).subscribe({
      next: product => {
        console.log(JSON.stringify(product))
        this.product = product;
        var skuMain: any = product.skUs.find(s => s.isMain);
        this.sku = skuMain;
        this.loadPhoto(skuMain.photos);
        this.loadUserWithDeliveryAddress();
        this.getUserByProductId();
        // chất vãi lol
        this.getCartItems()
      }
    });
  }


  loadPhoto(photos: ProductPhoto[]) {
    this.images = [];
    if (this.sku != null) {
      for (const photo of this.sku.photos) {
        this.images.push(new ImageItem({src: photo.url, thumb: photo.url}))
      }
    }
  }

  changeSku(sku: ProductSKUResponse) {
    this.sku = sku;
    this.loadPhoto(sku.photos);
    this.quantity = 1;
  }

  getMainPhoto(sku: any): string {
    return sku.photos?.find((p: any) => p.isMain)?.url || 'assets/default-image.jpg';
  }

  cartQuantity: number | undefined = 0;
  quantity = 1;

  increase() {
    if (this.quantity === this.sku?.quantity) {
      return;
    }
    if (this.cartQuantity && this.sku) {
      if ((this.quantity + this.cartQuantity) > this.sku.quantity) {
        return;
      }
    }
    this.quantity++;
  }

  decrease() {
    if (this.quantity > 1) this.quantity--;
  }

  //fix alert error when quantity > quantity available

  getCartItems() {
    this.cartService.getCartItems().subscribe({
      next: userWithCartItems => {
        this.cartQuantity = userWithCartItems.flatMap(user => user.cartItems).find(item => item.productSKUWithAddressDTO.id === this.sku?.id)?.quantity;
      }
    })
  }


  addToCart() {
    if (this.cartQuantity && this.sku) {
      if (this.cartQuantity >= this.sku.quantity) {
        this.toasrtService.warning("Tổng sản phẩm trong giỏ hàng của bạn không được vượt quá số lượng hàng có sẵn!", "Thêm không thành công")
      }
      else {
        if (this.sku != null) {
          this.cartService.addCartItem(this.quantity, this.sku.id).subscribe({
            next: _ => {
              //todo:  fix client
              this.cartService.getCartItemsNoCache().subscribe();
              this.toasrtService.success("Thêm vào giỏ hàng thành công");
            }
          });
        }
      }
    }
    else {
      if (this.sku != null) {
        this.cartService.addCartItem(this.quantity, this.sku.id).subscribe({
          next: _ => {
            //todo:  fix client
            this.cartService.getCartItemsNoCache().subscribe();
            this.toasrtService.success("Thêm vào giỏ hàng thành công");
          }
        });
      }
    }
  }

  getUserByProductId(){
    this.productService.getUserByProductId(this.productId).subscribe({
      next: member => {
        this.memberDetail = member;
        this.getcountReviews();
      }
    })
  }

  navigateToMemberDetail(){
    this.router.navigateByUrl(`/member-detail/`+this.memberDetail?.id);

  }

  getcountReviews() {
    this.reviewService.getListReviewShop(this.memberDetail?.id!).subscribe({
      next: reviews => {
        this.reviews.count = reviews.length;

        let totalrating = 0;
        reviews.forEach(r => {
          totalrating += r.rating;
        });
        this.reviews.decimalrating = totalrating/reviews.length;
        console.log(this.reviews)
      }
    })
  }

  navigateToChatMessage(){

    this.router.navigate(['/messages'], {
      queryParams: { chatWith: this.memberDetail?.id }
    });
  }

}
