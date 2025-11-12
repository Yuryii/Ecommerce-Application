import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './User/dashboard/dashboard.component';
import { RegisterComponent } from './register/register.component';
import { LoginComponent } from './login/login.component';
import { ProductListComponent } from './product/product-list/product-list.component';
import { authGuard } from 'src/_guard/auth.guard';
import { preventUnsavedChangesGuard } from 'src/_guard/prevent-unsaved-changes.guard';
import { AddProductComponent } from './product/add-product/add-product.component';
import { EditProductComponent } from './product/edit-product/edit-product.component';
import { ProductDetailComponent } from './product/product-detail/product-detail.component';
import { CartComponent } from './cart/cart/cart.component';
import { SellerProductListsComponent } from './product/seller-product-lists/seller-product-lists.component';
import { ProfileComponent } from './User/profile/profile.component';
import { ProductSearchResultComponent } from './product/product-search-result/product-search-result.component';
import { MemberDetailComponent } from './User/member-detail/member-detail.component';
import { MessagesComponent } from './messages/messages.component';
import { OrdersComponent } from './orders/orders.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';
import { MyReviewsComponent } from './User/my-reviews/my-reviews.component';

const routes: Routes = [
  {path: '', component: ProductListComponent, data: {title: 'Chợ DNTU - Nơi Mua Bán Hàng Chất Lượng, Uy Tín Hàng Đầu Việt Nam'}},
  {path: 'user/register', component: RegisterComponent, data: {title: 'Chợ DNTU - Đăng ký'}},
  {path: 'user/login', component: LoginComponent, data: {title: 'Chợ DNTU - Đăng nhập'}},
  {path: 'product/product-list', component: ProductListComponent},
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {path: 'user/dashboard', component: DashboardComponent, data: {title: 'Chợ DNTU - Trang cá nhân'}, children: [
          {path: '', component: ProfileComponent, data: {title: 'Chợ DNTU - Trang cá nhân'}, canDeactivate: [preventUnsavedChangesGuard]},
          {path: 'profile', component: ProfileComponent, data: {title: 'Chợ DNTU - Trang cá nhân'}, canDeactivate: [preventUnsavedChangesGuard]},
          { path: 'productlist', component: SellerProductListsComponent, data: {title: 'Chợ DNTU - Danh sách sản phẩm của bạn'} }, // Danh sách sản phẩm
          { path: 'orders', component: OrdersComponent, data: {title: 'Chợ DNTU - Theo dõi đơn hàng'} },
          { path: 'order/detail/:ghnCode', component: OrderDetailComponent, data: {title: 'Chợ DNTU - Chi tiết đơn hàng'} },
          { path: 'productlist', component: SellerProductListsComponent, data: {title: 'Chợ DNTU - Danh sách sản phẩm của bạn'} }, // Danh sách sản phẩm
          {path: 'myreviews', component: MyReviewsComponent, data: {title: 'Chợ DNTU - Đánh giá người mua'}}
        ]},
      {path: 'product/add-product', component: AddProductComponent, data: {title: 'Chợ DNTU - Thêm sản phẩm'}, canDeactivate: [preventUnsavedChangesGuard]},
      {path: 'product/edit-product/:id', component: EditProductComponent, data: {title: 'Chợ DNTU - Chỉnh sửa sản phẩm'}, canDeactivate: [preventUnsavedChangesGuard]},
      {path: 'product/product-detail/:id', component: ProductDetailComponent, data: {title: 'Chợ DNTU - Chi tiết sản phẩm'}},
      {path: 'cart', component: CartComponent, data: {title: 'Chợ DNTU - Giỏ hàng'}},
      {path: 'member-detail/:id', component: MemberDetailComponent, data: {title: 'Chợ DNTU - Chi tiết người bán'}},
      {path: 'messages', component: MessagesComponent, data: {ttile: 'Chợ DNTU - Nhắn tin người bán'}}
    ]
  },
  {path: 'product-search-result',component: ProductSearchResultComponent, data: {title: 'Chợ DNTU - Mua bán sản phẩm'}}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
