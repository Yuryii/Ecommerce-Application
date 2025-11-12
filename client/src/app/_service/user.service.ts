import {Injectable} from '@angular/core';
import {environment} from 'src/environments/environment';
import {HttpClient} from "@angular/common/http";
import {UserWithDeliveryAddresses} from '../_model/UserWithDeliveryAddresses';
import {BehaviorSubject, take, tap} from "rxjs";
import {DeliveryAddress} from '../_model/DeliveryAddress';
import { MemberDetail } from '../_model/User';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  userWithDeliveryAddressesSource = new BehaviorSubject<UserWithDeliveryAddresses | null>(null);
  userWithDeliveryAddresses$ = this.userWithDeliveryAddressesSource.asObservable();

  baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {
    // this.http.get<UserWithDeliveryAddresses>(this.baseUrl + "api/User/GetUserWithDeliveryAddresses").pipe(take(1)).subscribe({
    //   next: user => {
    //     this.userWithDeliveryAddressesSource.next(user);
    //   }
    // })
  }

  getUserWithDeliveryAddress() {
    if (this.userWithDeliveryAddressesSource.value != null) {
      return this.userWithDeliveryAddresses$;
    }
    return this.http.get<UserWithDeliveryAddresses>(this.baseUrl + "api/User/GetUserWithDeliveryAddresses").pipe(
      tap(userWithAddress => {
        this.userWithDeliveryAddressesSource.next(userWithAddress);
      })
    );
  }

  resetUserWithDeliveryAddresses() {
    this.userWithDeliveryAddressesSource.next(null);
  }

  addDeliveryAddress(deliveryAddress: any) {
    return this.http.post<DeliveryAddress>(this.baseUrl + "api/user/DeliveryAddress/add", deliveryAddress).pipe(
      tap(
        address => {

          if (address != null) {

            var currentUserWithAddresses = this.userWithDeliveryAddressesSource.value;

            if (currentUserWithAddresses != null) {

              if (deliveryAddress.isMain) {
                currentUserWithAddresses.deliveryAddresses.forEach(d => {
                  d.isMain = false;
                })
              }

              var newAddresses = [...currentUserWithAddresses.deliveryAddresses, address];

              this.userWithDeliveryAddressesSource.next({...currentUserWithAddresses, deliveryAddresses: newAddresses})
            }
          }
        }
      )
    );
  }

  updateDeliveryAddress(deliveryAddress: any) {
    return this.http.put<DeliveryAddress>(this.baseUrl + "api/User/DeliveryAddress/update", deliveryAddress).pipe(
      tap(
        _ => {
          var currentUserWithAddresses = this.userWithDeliveryAddressesSource.value;

          if (currentUserWithAddresses != null) {

            if (deliveryAddress.isMain) {
              currentUserWithAddresses.deliveryAddresses.forEach(d => {
                d.isMain = false;
              })
            }

            var index = currentUserWithAddresses.deliveryAddresses.findIndex(x => x.id === deliveryAddress.id);

            currentUserWithAddresses.deliveryAddresses[index] = deliveryAddress;

            this.userWithDeliveryAddressesSource.next(currentUserWithAddresses);

          }
        }
      )
    )
  }

  updateUserWithDeliveryAddress(userWithDeliveryAddress: UserWithDeliveryAddresses) {
    return this.http.put(this.baseUrl + "api/User/UpdateUserWithDeliveryAddress", userWithDeliveryAddress).pipe(
      tap(
        _ => {
          this.userWithDeliveryAddressesSource.next(userWithDeliveryAddress);
        }
      )
    );
  }

  updatePhoto(formData: FormData) {
    return this.http.post(this.baseUrl + 'api/User/update-avatar', formData, {responseType: 'text'}).pipe(
      tap(
        photoUrl => {
          var currentUserWithDeliveryAddresses = this.userWithDeliveryAddressesSource.value;

          if(currentUserWithDeliveryAddresses != null) {

            currentUserWithDeliveryAddresses.photoUrl = photoUrl;

            this.userWithDeliveryAddressesSource.next(currentUserWithDeliveryAddresses);
          }
        }
      )
    )
  }

  deleteDeliveryAdderss(id: string) {
    return this.http.delete(this.baseUrl + "api/User/DeliveryAddress/delete" + `?id=${id}`).pipe(
      tap(
        _ => {
          var currentUserWithAddresses = this.userWithDeliveryAddressesSource.value;

          if (currentUserWithAddresses != null) {

            currentUserWithAddresses.deliveryAddresses = currentUserWithAddresses.deliveryAddresses.filter(x => x.id !== id);

            this.userWithDeliveryAddressesSource.next(currentUserWithAddresses);

          }
        }
      )
    )
  }

  getUserById(id: number){
    return this.http.get<MemberDetail>(this.baseUrl+'api/user/get-user/'+id);
  }

}














