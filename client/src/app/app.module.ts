import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import {UserDetailComponent} from './User/user-detail/user-detail.component';
import {DashboardComponent} from './User/dashboard/dashboard.component';
import {NavComponent} from './nav/nav.component';
import {RegisterComponent} from './register/register.component';
import {DatePickerComponent} from './_form/date-picker/date-picker.component';
import {TextInputComponent} from './_form/text-input/text-input.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {ShareModule} from './_module/share-module';
import {LoginComponent} from './login/login.component';
import {HTTP_INTERCEPTORS, HttpClientModule} from '@angular/common/http';
import {FileUploadModule} from 'ng2-file-upload';
import {RoundProgressModule} from 'angular-svg-round-progressbar';
import {JwtInterceptor} from './_interceptor/jwt.interceptor';
import { ModalComponent } from './modal/modal.component';
import { ProductListComponent } from './product/product-list/product-list.component';
import { LoadingInterceptor } from './_interceptor/loading.interceptor';
import { NgxDropzoneModule } from 'ngx-dropzone';
import {MatTooltipModule} from '@angular/material/tooltip';
import { CategoryListComponent } from './product/category-list/category-list.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { SlidesComponent } from './slides/slides.component';
import { FooterComponent } from './footer/footer.component';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { AddProductComponent } from './product/add-product/add-product.component';
import { EditProductComponent } from './product/edit-product/edit-product.component';
import {GalleryModule} from "ng-gallery";
import { ProductDetailComponent } from './product/product-detail/product-detail.component';
import { CartComponent } from './cart/cart/cart.component';

import { SellerProductListsComponent } from './product/seller-product-lists/seller-product-lists.component';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { ProfileComponent } from './User/profile/profile.component';
import { ProductSearchResultComponent } from './product/product-search-result/product-search-result.component';
import {CollapseModule} from 'ngx-bootstrap/collapse';
import { MemberDetailComponent } from './User/member-detail/member-detail.component';
import { ReviewsModalComponent } from './reviews-modal/reviews-modal.component';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { LinebreaksPipe } from './linebreaks.pipe';
import { MessagesComponent } from './messages/messages.component';
import { ChatPopupComponent } from './shared/chat-popup/chat-popup.component';
import { MyReviewsComponent } from './User/my-reviews/my-reviews.component';
import { OrdersComponent } from './orders/orders.component';
import { OrderTemplateComponent } from './order-template/order-template.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';
@NgModule({
  declarations: [
    AppComponent,
    UserDetailComponent,
    DashboardComponent,
    NavComponent,
    RegisterComponent,
    DatePickerComponent,
    TextInputComponent,
    LoginComponent,
    ProductListComponent,
    CategoryListComponent,
    AddProductComponent,
    EditProductComponent,
    SlidesComponent,
    FooterComponent,
    ModalComponent,
    ConfirmDialogComponent,
    ProductDetailComponent,
    CartComponent,
    SellerProductListsComponent,
    ProfileComponent,
    ProductSearchResultComponent,
    MemberDetailComponent,
    ReviewsModalComponent,
    LinebreaksPipe,
    ChatPopupComponent,
    MessagesComponent,
    OrdersComponent,
    OrderTemplateComponent,
    OrderDetailComponent,
    MyReviewsComponent,
    MessagesComponent,
    OrdersComponent,
    OrderTemplateComponent,
    OrderDetailComponent,
    MessagesComponent,
    MyReviewsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    ShareModule,
    FormsModule,
    HttpClientModule,
    FileUploadModule,
    RoundProgressModule,
    NgxDropzoneModule,
    DragDropModule,
    MatTooltipModule,
    GalleryModule,
    CarouselModule,
    CollapseModule,
    BsDropdownModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS, useClass: LoadingInterceptor, multi: true,
    },
    {
      provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {

}
