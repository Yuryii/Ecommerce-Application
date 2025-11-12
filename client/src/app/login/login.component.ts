import {Component, OnInit} from '@angular/core';
import {FormGroup, NgForm} from "@angular/forms";
import { AccountService } from '../_service/account.service';
import {Router} from "@angular/router";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  model: any = {};
  error: string = '';

  constructor(private accountService: AccountService, private router: Router) {
  }


  login() {
    this.accountService.login(this.model).subscribe({
      next: user => {
        this.router.navigateByUrl("/product/product-list");
      },
      error: _ => {
        this.error = "Tên tài khoản hoặc mật khẩu không chính xác";
      }
    })
  }
}
