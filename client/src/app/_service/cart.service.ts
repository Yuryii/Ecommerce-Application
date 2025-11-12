import {Injectable} from '@angular/core';
import {environment} from 'src/environments/environment';
import {HttpClient} from "@angular/common/http";
import {CartItem, UserWithCartItems} from '../_model/Product/CartItem';
import {BehaviorSubject, tap} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class CartService {
  baseUrl: string = environment.apiUrl
  private cartItemsSource = new BehaviorSubject<UserWithCartItems[]>([]);
  cartItems$ = this.cartItemsSource.asObservable();

  constructor(private http: HttpClient) {
  }

  getCartItems() {
    if (this.cartItemsSource.value.length > 0) return this.cartItems$;
    return this.http.get<UserWithCartItems[]>(this.baseUrl + "api/User/CartItems").pipe(
      tap(userWithCartItems => {
        this.cartItemsSource.next(userWithCartItems);
      })
    )
  }

  getCartItemsNoCache() {
    return this.http.get<UserWithCartItems[]>(this.baseUrl + "api/User/CartItems").pipe(
      tap(userWithCartItems => {
        this.cartItemsSource.next(userWithCartItems);
      })
    )
  }

  addCartItem(quantity: number, skuId: string | undefined) {
    return this.http.post(this.baseUrl + "api/User/CartItems", {quantity, skuId}).pipe(
      // tap(userWithCartItems => {
      //   var currentCart = [...this.cartItemsSource.value];
      //
      //   let userCart = currentCart.find(x => x.cartItems.some(c => c.productSKUWithAddressDTO.id === skuId));
      //
      //
      //   if (userCart) {
      //
      //
      //     let cartItem = userCart.cartItems.find(c => c.productSKUWithAddressDTO.id === skuId);
      //
      //     if (cartItem) {
      //       cartItem.quantity += quantity;
      //     }
      //
      //   } else if (currentCart.some(x => x.userId === userCart?.userId)) {
      //     var userWithCart = currentCart.find(x => x.userId === userCart?.userId);
      //     if (userWithCart) {
      //       userWithCart.cartItems = [...userWithCart.cartItems, ...userWithCartItems.cartItems];
      //     }
      //   } else {
      //     currentCart = [...currentCart, userWithCartItems]
      //     console.log(JSON.stringify(currentCart))
      //   }
      //
      //   this.cartItemsSource.next(currentCart);
      // })
    );
  }

  deleteCartItem(id: string){
    return this.http.delete(this.baseUrl + "api/User/CartItems/" + id).pipe(
      tap(
        _ => {
          var cartItems = [...this.cartItemsSource.value];
          cartItems.forEach((u, userIndex) => {
            u.cartItems = u.cartItems.filter(c => c.productSKUWithAddressDTO.id != id)
            if(u.cartItems.length === 0) {
              cartItems.splice(userIndex, 1); // Xóa phần tử user khỏi mảng
            }
          });
          this.cartItemsSource.next(cartItems);
        }
      )
    );
  }

  decreseQuantity(skuId: string) {
    return this.http.put(this.baseUrl + 'api/User/CartItems/quantity/' + skuId, {}).pipe(
      tap(_ => {
        var userWithCartItems = [...this.cartItemsSource.value];
        userWithCartItems.forEach(u => u.cartItems.forEach(c => {
          if(c.productSKUWithAddressDTO.id === skuId){
            c.productSKUWithAddressDTO.quantity -= 1;
          }
        }))
        this.cartItemsSource.next(userWithCartItems);
      })
    );
  }
  reset(){
    this.cartItemsSource.next([]);
  }


}
