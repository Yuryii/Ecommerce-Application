import { PresenceService } from './../../_service/presence.service';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BsModalRef, BsModalService, ModalOptions } from 'ngx-bootstrap/modal';
import { BehaviorSubject, map, Observable, take } from 'rxjs';
import { FollowersAndShopFollows } from 'src/app/_model/followshop';
import { Pagination } from 'src/app/_model/pagination';
import { ProductResponse } from 'src/app/_model/Product/Product';
import { ProductCategory } from 'src/app/_model/Product/ProductCategory';
import { ProductParams } from 'src/app/_model/Product/ProductParam';
import { ReviewShop, ReviewShopResponse } from 'src/app/_model/reviewshop';
import { MemberDetail, User } from 'src/app/_model/User';
import { UserWithDeliveryAddresses } from 'src/app/_model/UserWithDeliveryAddresses';
import { ConfirmService } from 'src/app/_service/confirm.service';
import { FollowshopService } from 'src/app/_service/followshop.service';
import { ProductService } from 'src/app/_service/product.service';
import { ReviewshopService } from 'src/app/_service/reviewshop.service';
import { UserService } from 'src/app/_service/user.service';
import { ReviewsModalComponent } from 'src/app/reviews-modal/reviews-modal.component';

@Component({
  selector: 'app-member-detail',
  templateUrl: './member-detail.component.html',
  styleUrls: ['./member-detail.component.css'],
})
export class MemberDetailComponent implements OnInit {
  shopid: number | undefined;
  memberDetail: MemberDetail | undefined;
  isCategoryCollapse: boolean | undefined;
  isFollowed: boolean | undefined;
  decimalRating: number | undefined;
  FollowersAndShopFollowers: FollowersAndShopFollows | undefined;

  categories: ProductCategory[] = [];
  UserProducts: ProductResponse[] = [];
  productAddresses$: Map<string, Observable<string>> = new Map();
  pagination: Pagination | undefined;
  productParams = new ProductParams();

  originUser: UserWithDeliveryAddresses | null = null;
  UserProfiles: Map<number, MemberDetail> = new Map();
  shopReviews: ReviewShopResponse[] = [];

  productMemberDetailForm: FormGroup = new FormGroup({});

  bsModalRef: BsModalRef<ReviewsModalComponent> =
    new BsModalRef<ReviewsModalComponent>();


  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private userService: UserService,
    private router: Router,
    private modalService: BsModalService,
    private reviewShopService: ReviewshopService,
    private confirmService: ConfirmService,
    private followService: FollowshopService,
    public presenceService: PresenceService
  ) {
    this.getUser();
  }
  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.route.paramMap.subscribe((params) => {
      this.shopid = Number(params.get('id')!); // Lấy trực tiếp dưới dạng string
      if (this.shopid) {
        this.loadMemberDetail();
      }
    });
    this.getUserCategories();
    this.getProducts();
    this.getForReviewShop();
  }

  getForReviewShop() {
    this.setIsFollow();
    this.getShopReviews();
    this.getFollowersAndShopFollowers();
  }

  loadMemberDetail() {
    this.userService.getUserById(this.shopid!).subscribe({
      next: (user) => (this.memberDetail = user),
    });
  }
  get Userreview(): ReviewShopResponse {
    const userReview = this.shopReviews.find(
      (r) => r.buyerId == this.originUser?.id
    );
    return userReview!;
  }

  getUser() {
    this.userService
      .getUserWithDeliveryAddress()
      .pipe(take(1))
      .subscribe({
        next: (user) => {
          if (user) this.originUser = user;
        },
      });
  }

  checkReview() {
    const check = this.shopReviews.findIndex(
      (r) => r.buyerId === this.originUser?.id
    );
    if (check !== -1) return false;
    else return true;
  }

  onSubmit() {}

  toggleCollapse() {
    this.isCategoryCollapse = !this.isCategoryCollapse;
  }
  NavigateToProductDetail(productid: string) {
    this.router.navigateByUrl(`/product/product-detail/${productid}`);
  }
  getMainUrlImage(product: ProductResponse) {
    return product.skUs
      .find((sku) => sku.isMain === true)
      ?.photos.find((photo) => photo.isMain === true)?.url;
  }
  pageChanged(event: any) {
    if (this.productParams.pageNumber != event.page)
      this.productParams.pageNumber = event.page;
    this.getProducts();
  }

  getProductName(product: ProductResponse) {
    return product.productName;
  }

  getUserCategories() {
    this.productService.getcategory(this.shopid).subscribe({
      next: (categories) => (this.categories = categories!),
    });
  }
  getProducts() {
    if (this.productParams && this.shopid) {
      this.productService
        .getBuyerProducts(this.productParams, this.shopid)
        .subscribe({
          next: (response) => {
            if (response && response.result && response.pagination) {
              this.UserProducts = response.result;
              this.pagination = response.pagination;
            }
          },
        });
    }
  }

  getFollowersAndShopFollowers() {
    this.followService.getFollowsAndShopFollow(this.shopid!).subscribe({
      next: (countfollows) => (this.FollowersAndShopFollowers = countfollows),
    });
  }

  getShopReviews() {
    if (!this.shopid) return;

    this.reviewShopService.getListReviewShop(this.shopid!).subscribe({
      next: (reviews) => {
        this.shopReviews = reviews;
        reviews.forEach((review) => {
          if (!this.UserProfiles.has(review.buyerId)) {
            this.userService.getUserById(review.buyerId).subscribe((user) => {
              this.UserProfiles.set(review.buyerId, user);
            });
          }
        });
        this.getDecimalRating();
      },
    });
  }

  setIsFollow() {
    this.followService.getShopFollow(this.shopid!).subscribe({
      next: (bool) => (this.isFollowed = bool),
    });
  }

  getDecimalRating() {
    let totalRating: number = 0;
    this.shopReviews.forEach((r) => {
      totalRating += r.rating;
    });
    this.decimalRating =
      this.shopReviews.length > 0 ? totalRating / this.shopReviews.length : 0;
  }

  openReviewModal(Oldreview?: ReviewShopResponse) {
    const initialState: ModalOptions = {
      initialState: {
        shopId: this.memberDetail?.id,
        shopName: `${this.memberDetail?.firstName} ${this.memberDetail?.lastName}`,
        avatarUrl: this.memberDetail?.photoUrl,
        title: 'Đánh giá người bán',
        changeReviews: [...this.shopReviews],
        oldReview: Oldreview ?? null,
        buyerId: this.originUser?.id,
      },
    };

    this.bsModalRef = this.modalService.show(
      ReviewsModalComponent,
      initialState
    );

    // Khi modal đóng lại, luôn gọi getShopReviews để cập nhật danh sách
    this.bsModalRef.onHide?.subscribe(() => {
      this.getShopReviews();
    });

    this.bsModalRef.content?.updateSuccess.subscribe(() => {
      this.getShopReviews();
    });
  }

  submitDeleteReview() {
    this.confirmService
      .confirm(
        'Xác nhận xóa đánh giá',
        'Bạn có muốn xóa đánh giá này hay không?'
      )
      .subscribe({
        next: (confirmed) => {
          if (!confirmed) return;

          this.reviewShopService
            .deleteReviewShop(this.shopid!, this.originUser?.id)
            .subscribe({
              next: (_) => {
                this.getShopReviews();
              },
            });
        },
      });
  }

  submitAddFollow() {
    this.followService.addFollowShop(this.shopid!).subscribe({
      next: (_) => {
        this.setIsFollow();
        this.getFollowersAndShopFollowers();
      },
    });
  }
  submitDeleteFollow() {
    this.confirmService
      .confirm(
        'Xác nhận không follow Shop này nữa',
        'Bạn muốn bỏ follow Shop này?'
      )
      .subscribe({
        next: (confirm) => {
          if (!confirm) return;
          else {
            this.followService.deleteFollowShop(this.shopid!).subscribe({
              next: (_) => {
                this.setIsFollow();
                this.getFollowersAndShopFollowers();
              },
            });
          }
        },
      });
  }

  navigateToChatMessage(){

    this.router.navigate(['/messages'], {
      queryParams: { chatWith: this.memberDetail?.id }
    });
  }
}
