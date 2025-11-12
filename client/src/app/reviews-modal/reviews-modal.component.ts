import { ReviewShop, ReviewShopResponse } from './../_model/reviewshop';
import { ReviewshopService } from './../_service/reviewshop.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ConfirmService } from '../_service/confirm.service';

@Component({
  selector: 'app-reviews-modal',
  templateUrl: './reviews-modal.component.html',
  styleUrls: ['./reviews-modal.component.css'],
})
export class ReviewsModalComponent implements OnInit {
  @Output() updateSuccess = new EventEmitter<void>();
  shopId: number | undefined;
  shopName: string = 'Tên shop';
  rating: number = 0;
  reviewDescription: string = '';
  avatarUrl: string = '';
  changeReviews: ReviewShop[] = [];
  errorForReviewOneMore: string = '';
  oldReview: ReviewShopResponse | undefined;
  buyerId: number | undefined;

  reviewShop: ReviewShop = {} as ReviewShop;

  constructor(
    public bsModalRef: BsModalRef,
    private ReviewshopService: ReviewshopService,
    private confirmService: ConfirmService
  ) {}

  ngOnInit(): void {
    if (this.oldReview) {
      this.rating = this.oldReview.rating;
      this.reviewDescription = this.oldReview.reviewDescription;
    }
  }

  setRating(star: number) {
    this.rating = star;
  }

  submitReview() {
    console.log(
      'Đánh giá:',
      this.rating,
      'Nhận xét:',
      this.reviewDescription,
      'ShopId',
      this.shopId
    );

    if (this.reviewShop) {
      this.reviewShop.shopId = this.shopId || 0;
      this.reviewShop.reviewDescription = this.reviewDescription;
      this.reviewShop.rating = this.rating;
    }
    this.ReviewshopService.addReviewShop(this.reviewShop!).subscribe({
      next: (review) => {
        this.updateSuccess.emit();
        this.changeReviews.push(review);
        this.bsModalRef.hide();
      },
      error: (err) => {
        this.errorForReviewOneMore = err.error;
      },
    });
  }

  submitEditReview() {
    if (this.reviewShop) {
      this.reviewShop.shopId = this.shopId || 0;
      this.reviewShop.reviewDescription = this.reviewDescription;
      this.reviewShop.rating = this.rating;
    }

    this.ReviewshopService.editReviewShop(
      this.reviewShop!,
      this.buyerId
    ).subscribe({
      next: (review) => {
        this.updateSuccess.emit();
        this.changeReviews.push(review);
        this.bsModalRef.hide();
      },
    });
  }

  submitDeleteReview() {
    this.confirmService
      .confirm('Xóa đánh giá', 'Bạn có muốn xóa đánh giá này không?')
      .subscribe({
        next: (confirm) => {
          if (!confirm) return;
          else {
            this.ReviewshopService.deleteReviewShop(
              this.shopId!,
              this.buyerId
            ).subscribe({
              next: (_) => {
                this.updateSuccess.emit();
                this.bsModalRef.hide();
              },
            });
          }
        },
      });
  }
}
