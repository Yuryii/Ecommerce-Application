import { DeliveryAddress } from './../../_model/DeliveryAddress';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, of, shareReplay, tap } from 'rxjs';
import { PaginatedResult, Pagination } from 'src/app/_model/pagination';
import { Product, ProductResponse } from 'src/app/_model/Product/Product';
import { ProductParams } from 'src/app/_model/Product/ProductParam';
import {
  ProductSKU,
  ProductSKUResponse,
} from 'src/app/_model/Product/ProductSKU';
import { ProductService } from 'src/app/_service/product.service';
import { UserService } from 'src/app/_service/user.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css'],
})
export class ProductListComponent implements OnInit {
  products: ProductResponse[] = [];

  productAddresses$: Map<string, Observable<string>> = new Map();
  pagination: Pagination | undefined;
  productParams = new ProductParams();

  constructor(private productService: ProductService, private router: Router) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts() {
    this.productService
      .getProducts(this.productParams)
      .subscribe((response) => {
        if (response) {
          this.products = response.result || [];
          this.pagination = response.pagination;
          this.products.forEach((product) => {
            if (!this.productAddresses$.has(product.id)) {
              this.productAddresses$.set(
                product.id,
                this.getdeliveryCity(product)
              );
            }
          });
        }
      });
  }

  getdeliveryCity(product: ProductResponse) {
    return this.productService
      .getProductAddressById(product)
      .pipe(map((city) => city.provinceName));
  }


  getMainImageUrl(product: ProductResponse) {
    return product.skUs
      .find((sku: ProductSKUResponse) => sku.isMain === true)
      ?.photos.find((p) => p.isMain === true)?.url;
  }

  getProductName(product: ProductResponse) {
    return product.productName;
  }

  pageChanged(event: any) {
    if (this.productParams.pageNumber != event.page)
      this.productParams.pageNumber = event.page;
    this.loadProducts();
  }

  NavigateToProductDetail(id: string | undefined) {
    this.router.navigateByUrl(`/product/product-detail/${id}`);
  }
}
