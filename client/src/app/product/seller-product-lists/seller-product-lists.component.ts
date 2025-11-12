import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { map, Observable, shareReplay, take } from 'rxjs';
import { Pagination } from 'src/app/_model/pagination';
import { ProductResponse } from 'src/app/_model/Product/Product';
import { ProductCategory } from 'src/app/_model/Product/ProductCategory';
import { ProductParams } from 'src/app/_model/Product/ProductParam';
import { UserWithDeliveryAddresses } from 'src/app/_model/UserWithDeliveryAddresses';
import { ConfirmService } from 'src/app/_service/confirm.service';
import { ProductService } from 'src/app/_service/product.service';
import { UserService } from 'src/app/_service/user.service';

@Component({
  selector: 'app-seller-product-lists',
  templateUrl: './seller-product-lists.component.html',
  styleUrls: ['./seller-product-lists.component.css'],
})
export class SellerProductListsComponent implements OnInit {
  originUser: UserWithDeliveryAddresses | null = null;
  private categoryCache = new Map<string, Observable<string>>();
  categories : ProductCategory[] = [];
  UserProducts: ProductResponse[] = [];
  pagination: Pagination | undefined;
  productParams = new ProductParams();

  sellerproductForm: FormGroup = new FormGroup({});

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private productService: ProductService,
    private router: Router,
    private confirmService: ConfirmService,
    private toastr: ToastrService
  ) {
    this.getUser();
  }

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.getCategories();
    this.getUserProducts();
    this.initializeForm();
  }

  orderOptions = [
    { label: 'Ngày tạo mới nhất', value: 'lastCreated' },
    { label: 'Ngày tạo cũ nhất', value: 'oldCreated' },
    { label: 'Giá tăng dần', value: 'priceAsc' },
    { label: 'Giá giảm dần', value: 'priceDesc' },
  ];

  initializeForm() {
      this.sellerproductForm = this.fb.group({
        searchResult: ['', [Validators.minLength(10), Validators.maxLength(90)]],
        categoryId: ['', [Validators.minLength(10), Validators.maxLength(2000)]],
        orderBy: [''],
      });
    }

  getUser(){
    this.userService.getUserWithDeliveryAddress().pipe(take(1)).subscribe({
      next: (user) => {
        if (user) this.originUser = user;
      },
    });
  }
  
  getUserProducts() {
    if(!this.originUser) return;
    this.productService
      .getSellerProducts(this.productParams,this.originUser.id)
      .subscribe({
        next: (response) => {
          if (response && response.result && response.pagination) {
            this.UserProducts = response.result;
            this.pagination = response.pagination;
          }
        },
      });
  }

  getSkuMain(product: ProductResponse) {
    return product.skUs.find((sku) => sku.isMain === true);
  }

  getMainImageUrl(product: ProductResponse) {
    return product.skUs
      .find((sku) => sku.isMain === true)
      ?.photos.find((photo) => photo.isMain === true)?.url;
  }

  getCategories() {
    this.productService.getcategory().subscribe({
      next: categories => {
        if (categories) {
          this.categories = categories;
        }
      }
    })
  }

  getCategoryName(categoryId: string): Observable<string> {
    const cachedCategory = this.categoryCache.get(categoryId);
    if (cachedCategory) {
      return cachedCategory;
    }
    const category$ = this.productService.getCategoryById(categoryId).pipe(
      map((response) => response ? response.name : ''),
      shareReplay(1)
    );
    this.categoryCache.set(categoryId, category$);
    return category$;
  }

  gotoEditProduct(productId: string) {
    return this.router.navigate(['/product/edit-product', productId]);
  }
  deleteProduct(productId: string) {
    this.confirmService
      .confirm(
        'Xác nhận xóa sản phẩm',
        'Bạn có chắc chắn muốn xóa sản phẩm này không?'
      )
      .subscribe({
        next: (confirmed) => {
          if (!confirmed) {
            return;
          } else {
            return this.productService.deleteProduct(productId).subscribe({
              next: () => {
                this.toastr.success('Xóa sản phẩm thành công');
                this.UserProducts = this.UserProducts.filter(
                  (product) => product.id !== productId
                );
              },
            });
          }
        },
      });
  }
  
  onSubmit() {
    this.productParams.searchResult = this.sellerproductForm.get('searchResult')?.value;
    this.productParams.categoryId = this.sellerproductForm.get('categoryId')?.value;
    this.productParams.orderBy = this.sellerproductForm.get('orderBy')?.value;

    this.getUserProducts();

  }
}
