import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { FollowersAndShopFollows, FollowShop } from '../_model/followshop';

@Injectable({
  providedIn: 'root'
})
export class FollowshopService {

  baseUrl: string = environment.apiUrl;
  ListFollowShopSource = new BehaviorSubject<FollowShop[] | null>(null);
  listFollowShop$ = this.ListFollowShopSource.asObservable();


  constructor(private http: HttpClient) { }

  addFollowShop(shopId: number) {
    return this.http.post<FollowShop>(this.baseUrl+'api/follow/'+shopId, null).pipe(
      tap(follow => {
        const currentFollows = this.ListFollowShopSource.value || [];
        currentFollows.push(follow);
        this.ListFollowShopSource.next(currentFollows);
      }))
  }
  deleteFollowShop(shopId: number) {
    return this.http.delete<FollowShop>(this.baseUrl+'api/follow/'+shopId).pipe(
      tap(follow => {
        const currentFollows = this.ListFollowShopSource.value || [];
        currentFollows.filter(f => f.shopId == shopId && f.userId == follow.userId);
        this.ListFollowShopSource.next(currentFollows);
      })
    )
  }

  getShopFollow(shopId: number){
    return this.http.get<boolean>(this.baseUrl+'api/follow/'+shopId)
  }

  getFollowsAndShopFollow(shopId: number){
    return this.http.get<FollowersAndShopFollows>(this.baseUrl+'api/follow/get-followers-and-shopfollowed/'+shopId);
  }
}
