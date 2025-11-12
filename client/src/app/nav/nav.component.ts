import { Component, OnInit } from '@angular/core';
import { AccountService } from '../_service/account.service';
import { Router } from '@angular/router';
import { UserService } from '../_service/user.service';
import { CartService } from '../_service/cart.service';

@Component({
  selector: 'app-nav',
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.css'],
})
export class NavComponent implements OnInit {
  inputValue: string = '';
  constructor(
    public accountService: AccountService,
    private router: Router,
    public userService: UserService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.accountService.currentUser$.subscribe({
      next: (user) => {},
    });
    this.userService.getUserWithDeliveryAddress().subscribe({
      next: (_) => {},
    });
    this.cartService.getCartItems().subscribe();
  }

  navigateToLogin() {
    this.router.navigateByUrl('/user/login');
  }

  navigateToAddProduct() {
    this.router.navigate(['/product/add-product']);
  }

  getAssetUrl(imageUrl: string | null | undefined): string {
    return imageUrl ? imageUrl : 'assets/EmptyAvatar.jpg';
  }

  navigateToProductSearchResult() {
    const trimmedValue = this.inputValue.trim();
      this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
        this.router.navigate(['/product-search-result'], {
          state: { searchQuery: trimmedValue },
        });
      }); 
  }
}
