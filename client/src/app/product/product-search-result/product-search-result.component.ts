import { ProductParams } from 'src/app/_model/Product/ProductParam';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ProductResponse } from 'src/app/_model/Product/Product';
import { ProductCategory } from 'src/app/_model/Product/ProductCategory';
import { Province } from 'src/app/_model/Province';
import { LocationService } from 'src/app/_service/location.service';
import { ProductService } from 'src/app/_service/product.service';
import { PaginatedResult, Pagination } from 'src/app/_model/pagination';
import { Router } from '@angular/router';
import { map, Observable, shareReplay } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-product-search-result',
  templateUrl: './product-search-result.component.html',
  styleUrls: ['./product-search-result.component.css'],
})
export class ProductSearchResultComponent implements OnInit {
  categories: ProductCategory[] = [];
  locations: Province[] | undefined;
  products: ProductResponse[] = [];
  productParams: ProductParams = new ProductParams();
  pagination: Pagination | undefined;
  productAddresses$: Map<string, Observable<string>> = new Map();

  searchQuery: string = '';
  categoryIdSearchQuery: string | null = '';

  selectedPrice: any = null; // Lưu giá trị radio được chọn
  customPrice = { minPrice: null, maxPrice: null }; // Lưu khoảng giá tùy chỉnh

  productSearchResultForm: FormGroup = new FormGroup({});

  priceRanges = [
    { label: 'Tất cả', value: null },
    { label: 'Sản phẩm 0đ', value: 0 },
    { label: 'Dưới 100.000đ', value: { minPrice: 0, maxPrice: 100000 } },
    {
      label: '100.000đ - 200.000đ',
      value: { minPrice: 100000, maxPrice: 200000 },
    },
    {
      label: '200.000đ - 500.000đ',
      value: { minPrice: 200000, maxPrice: 500000 },
    },
    { label: 'Trên 500.000đ', value: { minPrice: 500000, maxPrice: null } },
    { label: 'Chọn Khoảng giá', value: 'custom' },
  ];

  isCollapsed: { [key: string]: boolean } = {
    category: false,
    price: false,
    location: true,
  };

  constructor(
    private productService: ProductService,
    private locationService: LocationService,
    private router: Router,
    private fb: FormBuilder
  ) {
    const navigation = this.router.getCurrentNavigation();
    this.searchQuery = navigation?.extras.state?.['searchQuery'] || null;
    this.categoryIdSearchQuery = navigation?.extras.state?.['categoryIdSearchQuery'] || null;
  }

  ngOnInit(): void {
    this.initializeForm();
    this.getCategories();
    this.getAllProvices();
    this.getAllProducts();
  }

  initializeForm() {
    this.productSearchResultForm = this.fb.group({
      searchResult: [''],
      categoryId: [''],
      priceRange: this.fb.group({
        minPrice: [0],
        maxPrice: [0],
      }),
      province: [''],
    });
  }

  getCategories() {
    this.productService.getcategory().subscribe({
      next: (category) => (this.categories = category!),
    });
  }

  toggleCollapse(section: string) {
    this.isCollapsed[section] = !this.isCollapsed[section];
  }

  getAllProvices() {
    this.locationService.getProvinces().subscribe({
      next: (provinces) => {
        this.locations = provinces;
        console.log(this.locations)
      }
    });
  }

  getAllProducts() {
    if (this.searchQuery) {
      this.productParams.searchResult = this.searchQuery;
    }
    if(this.categoryIdSearchQuery) {
      this.productParams.categoryId = this.categoryIdSearchQuery;
    }
    console.log(this.productParams)
    this.productService.getProductWithFilter(this.productParams).subscribe({
      next: (products) => {
        this.products = products.result || [];
        this.pagination = products.pagination;
        this.products.forEach((product) => {
          if (!this.productAddresses$.has(product.id)) {
            this.productAddresses$.set(
              product.id,
              this.getdeliveryCity(product)
            );
          }
        });
      },
    });
  }

  getMainUrlImage(product: ProductResponse) {
    return product.skUs
      .find((s) => s.isMain == true)
      ?.photos.find((p) => p.isMain == true)?.url;
  }
  getProductName(product: ProductResponse) {
    return product.productName;
  }

  NavigateToProductDetail(id: string) {
    this.router.navigateByUrl(`/product/product-detail/${id}`);
  }

  getdeliveryCity(product: ProductResponse) {
    return this.productService
      .getProductAddressById(product)
      .pipe(map((city) => city.provinceName));
  }

  pageChanged(event: any) {
    if (this.productParams.pageNumber != event.page)
      this.productParams.pageNumber = event.page;
    this.getAllProducts();
  }
  categoryChange(){
    this.categoryIdSearchQuery = null;
  }

  onPriceChange(value: any) {
    if (value === null) {
      this.productSearchResultForm.patchValue({
        priceRange: { minPrice: null, maxPrice: null },
      });
    } else if (value === 0) {
      this.productSearchResultForm.patchValue({
        priceRange: { minPrice: 0, maxPrice: 0 },
      });
    } else {
      this.productSearchResultForm.patchValue({
        priceRange: {
          minPrice: value?.minPrice ?? null,
          maxPrice: value?.maxPrice ?? null,
        },
      });
    }
  }

  onSubmit() {
    const priceRange = this.productSearchResultForm.get('priceRange')?.value;
    this.productParams.minPrice = this.customPrice?.minPrice ?? priceRange?.minPrice ?? null;
    this.productParams.maxPrice = this.customPrice?.maxPrice ?? priceRange?.maxPrice ?? null;
  
    this.productParams.searchResult = this.productSearchResultForm.get('searchResult')?.value;
    this.productParams.categoryId = this.productSearchResultForm.get('categoryId')?.value;
    this.productParams.province = this.productSearchResultForm.get('province')?.value;
    
    this.getAllProducts();
  }
 
}
