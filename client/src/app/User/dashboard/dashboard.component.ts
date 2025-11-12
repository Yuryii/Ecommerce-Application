import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {User} from 'src/app/_model/User';
import { UserWithDeliveryAddresses } from 'src/app/_model/UserWithDeliveryAddresses';
import {AccountService} from 'src/app/_service/account.service';
import { UserService } from 'src/app/_service/user.service';
import {menuItems, sellerItems, buyerItems} from 'src/assets/_static/data/sideBar';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  user: UserWithDeliveryAddresses | null = null;
  menuItems = menuItems;
  sellerItems = sellerItems;
  buyerItems = buyerItems;
  activeId = "";

  constructor(
    private router: Router,
    public accountService: AccountService,
    public userService: UserService
  ) {

  }

  ngOnInit(): void {
    window.scrollTo(0, 0);
    if (this.menuItems.length > 0) {
      this.activeId = this.menuItems[0].id; // Gán id đầu tiên làm active mặc định
    }
  }

  getUserWithDeliveryAddress() {
    this.userService.getUserWithDeliveryAddress().subscribe({
      next: userWithDeliveryAddresses => {
        this.user = userWithDeliveryAddresses;
      }
    })
  }


  logout() {
    this.accountService.logout();
    window.scrollTo(0, 0); // Cuộn lên đầu trang sau khi logout
  }

  navigate(item: any) {
    this.activeId = item.id;
    if (item.route === "here") {
      switch (item.id) {
        case '1':
          this.router.navigate(['/user/dashboard/profile']);
          break;
        case '7':
          this.router.navigate(["user/dashboard/productlist"], {relativeTo: this.router.routerState.root});
          break;
        case '14':
          this.router.navigate(["user/dashboard/orders"], {relativeTo: this.router.routerState.root});
          break;
      }
    }else {
      this.router.navigateByUrl(item.route)
    }
  }

  getAssetUrl(imageUrl: string | null | undefined): string {
    return imageUrl ? imageUrl : 'assets/EmptyAvatar.jpg';
  }

}































