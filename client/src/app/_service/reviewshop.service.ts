import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ReviewShop, ReviewShopResponse } from '../_model/reviewshop';
import { environment } from 'src/environments/environment';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ReviewshopService {
  baseUrl: string = environment.apiUrl;
  ListReviewShopSource = new BehaviorSubject<ReviewShopResponse[] | null>(null);
  listReviewShop$ = this.ListReviewShopSource.asObservable();

  constructor(private http: HttpClient) {}

  addReviewShop(reviewshop: ReviewShop) {
    return this.http.post<ReviewShopResponse>(
      this.baseUrl + 'api/reviewshop/add-reviewshop',
      reviewshop,
      { headers: { 'Content-Type': 'application/json' } }
    ).pipe(tap(review => {
      const currentReviews = this.ListReviewShopSource.value || [];
      currentReviews.push(review);
      this.ListReviewShopSource.next(currentReviews);
    }));
  }

  editReviewShop(reviewshop: ReviewShop, buyerId?: number) {
    return this.http
      .put<ReviewShop>(
        this.baseUrl + 'api/reviewshop/edit-reviewshop',
        reviewshop,
        { headers: { 'Content-Type': 'application/json' } }
      )
      .pipe(
        tap((updatedReview) => {
          // Lấy danh sách review hiện tại
          const currentReviews = this.ListReviewShopSource.value;
  
          if (currentReviews) {
            // Tạo danh sách mới với phần tử đã chỉnh sửa
            const updatedReviews = currentReviews.map((review) =>
              (review.shopId === updatedReview.shopId && review.buyerId === buyerId) ? { ...review, ...updatedReview } : review
            );
  
            // Cập nhật lại cache
            this.ListReviewShopSource.next(updatedReviews);
          }
        })
      );
  }

  deleteReviewShop(shopId: number, buyerId?: number) {
    return this.http
      .delete<ReviewShop>(
        `${this.baseUrl}api/reviewshop/delete-reviewshop/${shopId}`
      )
      .pipe(
        tap((response) => {
          const deletedReview = response;
          const currentReviews = this.ListReviewShopSource.value;
  
          if (currentReviews) {
            // Lọc ra những đánh giá KHÔNG phải của buyerId đó
            const updatedReviews = currentReviews.filter(
              (r) => !(r.buyerId === buyerId && r.shopId === deletedReview.shopId)
            );
  
            // Cập nhật lại cache
            this.ListReviewShopSource.next(updatedReviews);
          }
        })
      );
  }
  

  getListReviewShop(shopId: number): Observable<ReviewShopResponse[]> {
    const existingListReview = this.ListReviewShopSource.value;

    // Kiểm tra nếu cache có sẵn dữ liệu của shopId
    if (
      existingListReview &&
      existingListReview.some((review) => review.shopId === shopId)
    ) {
      return new BehaviorSubject<ReviewShopResponse[]>(
        existingListReview.filter((review) => review.shopId === shopId)
      ).asObservable();
    }

    // Nếu không có trong cache, gọi API
    return this.http
      .get<ReviewShopResponse[]>(
        `${this.baseUrl}api/reviewshop/get-reviewshop-by-shopid/${shopId}`
      )
      .pipe(
        tap((reviews) => {
          // Cập nhật cache một cách an toàn, tránh ghi đè dữ liệu của shop khác
          this.ListReviewShopSource.next([
            ...(existingListReview || []),
            ...reviews,
          ]);
        })
      );
  }

}
