import {Injectable} from '@angular/core';
import {BehaviorSubject, map, Observable} from "rxjs";
import {User} from '../_model/User';
import {RegisterDto} from '../_dto/RegisterDto';
import {HttpClient} from "@angular/common/http";
import {environment} from '../../environments/environment';
import {Router} from "@angular/router";
import { UserService } from './user.service';
import { CartService } from './cart.service';
import { ProductService } from './product.service';
import { PresenceService } from './presence.service';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  private currentUserSource = new BehaviorSubject<User | null>(null);
  currentUser$: Observable<User | null> = this.currentUserSource.asObservable();
  baseUrl: string = environment.apiUrl;

  constructor(private http: HttpClient, private router: Router, private userService: UserService, private cartService: CartService, private productService: ProductService, private presenceService: PresenceService) {
  }

  register(model: any): Observable<User> {
    return this.http.post<User>(this.baseUrl + "api/Account/register", model).pipe(
      map((response: User) => {
        const user = response;
        if (response) {
          this.setCurrentUser(response);
          this.userService.getUserWithDeliveryAddress().subscribe();
        }
        return response;
      })
    )
  }

  login(model: any): Observable<User> {
    return this.http.post<User>(this.baseUrl + "api/Account/login", model).pipe(
      map((response: User) => {
        const user = response;
        if (user) {
          this.setCurrentUser(response);
          this.userService.getUserWithDeliveryAddress().subscribe();
        }
        return response;
      })
    )
  }

  logout(){
    this.currentUserSource.next(null);
    localStorage.clear()
    this.userService.resetUserWithDeliveryAddresses();
    this.cartService.reset();
    this.productService.resetAll();
    this.router.navigateByUrl("/user/login")
    this.presenceService.stopHubConnection();
  }

  setCurrentUser(user: User) {
    user.roles = [];
    const roles = this.getDecodeToken(user.token).role;
    Array.isArray(roles) ? user.roles = roles : user.roles.push(roles);
    localStorage.setItem('user', JSON.stringify(user));
    this.currentUserSource.next(user);
    this.presenceService.createHubConnection(user);
  }

  getDecodeToken(token: string) {
    return JSON.parse(atob(token.split('.')[1]));
  }

}
