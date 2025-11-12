import { take } from 'rxjs';
import { UserService } from './../../_service/user.service';
import { Component, OnInit } from '@angular/core';
import { ReviewShopResponse } from 'src/app/_model/reviewshop';
import { UserWithDeliveryAddresses } from 'src/app/_model/UserWithDeliveryAddresses';
import { ReviewshopService } from 'src/app/_service/reviewshop.service';
import { MemberDetail } from 'src/app/_model/User';

@Component({
  selector: 'app-my-reviews',
  templateUrl: './my-reviews.component.html',
  styleUrls: ['./my-reviews.component.css']
})
export class MyReviewsComponent implements OnInit {

  shopReviews: ReviewShopResponse[] = [];
  originUser: UserWithDeliveryAddresses | null = null;
  UserProfiles: Map<number, MemberDetail> = new Map();
  decimalRating: number | undefined;

  constructor(private reviewShopService: ReviewshopService, private userService: UserService){}
  
  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.getUser();
    this.getShopReviews();
  }
  getShopReviews() {
    if (!this.originUser?.id) return;
    this.reviewShopService.getListReviewShop(this.originUser!.id).subscribe({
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

  getDecimalRating() {
    let totalRating: number = 0;
    this.shopReviews.forEach((r) => {
      totalRating += r.rating;
    });
    this.decimalRating =
      this.shopReviews.length > 0 ? totalRating / this.shopReviews.length : 0;
  }

  getUser(){
      this.userService.getUserWithDeliveryAddress().pipe(take(1)).subscribe({
        next: (user) => {
          if (user) this.originUser = user;
        },
      });
    }
}
