import {CanActivateFn} from '@angular/router';
import {inject} from "@angular/core";
import {AccountService} from 'src/app/_service/account.service';
import {map} from "rxjs";
import {ToastrService} from "ngx-toastr";

export const authGuard: CanActivateFn = (route, state) => {
  const accountSerive = inject(AccountService);
  const toasrt = inject(ToastrService);

  return accountSerive.currentUser$.pipe(
    map(user => {
      if (user) {
        return true;
      } else {
        toasrt.error("User shall not pass");
        return false;
      }
    })
  )
};
