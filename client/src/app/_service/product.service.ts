import {PaginatedResult} from './../_model/pagination';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {environment} from 'src/environments/environment';
import {Product, ProductResponse} from '../_model/Product/Product';
import {ProductCategory} from '../_model/Product/ProductCategory';
import {BehaviorSubject, map, Observable, of, tap} from 'rxjs';
import {ProductParams} from '../_model/Product/ProductParam';
import {getPaginatedResult, getPaginationHeader} from './paginationHelper';
import {DeliveryAddress} from '../_model/DeliveryAddress';
import {ProductSKUResponse} from '../_model/Product/ProductSKU';
import { MemberDetail } from '../_model/User';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  baseUrl: string = environment.apiUrl;
  products: Product[] = [];

  private ListProductSources = new BehaviorSubject<PaginatedResult<ProductResponse[]>[] | null>(null);
  private pageMap = new Map<number, PaginatedResult<ProductResponse[]>>();
  private addressesMap = new Map<String, DeliveryAddress>
  private ProductAddressesSource = new BehaviorSubject<Map<String, DeliveryAddress>[] | null>(null);

  private ListFilterProductSources = new BehaviorSubject<PaginatedResult<ProductResponse[]>[] | null>(null);
  private filterpageMap = new Map<number, PaginatedResult<ProductResponse[]>>();
  private filteraddressesMap = new Map<String, DeliveryAddress>
  private FilterProductAddressesSource = new BehaviorSubject<Map<String, DeliveryAddress>[] | null>(null);

  SellerProductsSource = new BehaviorSubject<PaginatedResult<ProductResponse[]>| null>(null);
  SellerProducts$ = this.SellerProductsSource.asObservable();

  BuyerProductsSource = new BehaviorSubject<PaginatedResult<ProductResponse[]>| null>(null);
  BuyerProducts$ = this.BuyerProductsSource.asObservable();

  CategoriesSource = new BehaviorSubject<ProductCategory[] | null>(null);
  Categories$ = this.CategoriesSource.asObservable();

  
  private userId$? : number;



  private CategoryByIdSource = new BehaviorSubject<ProductCategory | null>(null);
  CategoryById$ = this.CategoryByIdSource.asObservable();
  private ProductResponeSource = new BehaviorSubject<ProductResponse | null>(null);
  ProductRespone$ = this.ProductResponeSource.asObservable();

  private lastSellerProductParams?: ProductParams;
  private lastBuyerProductParams?: ProductParams;

  resetAll() {
    this.ListProductSources.next(null);
    this.CategoriesSource.next(null);
    this.ProductAddressesSource.next(null);
    this.CategoryByIdSource.next(null);
    this.lastSellerProductParams = new ProductParams();
    this.lastBuyerProductParams = new ProductParams();
  }


  paginatedResult: PaginatedResult<ProductResponse[]> = new PaginatedResult<ProductResponse[]>();

  constructor(private http: HttpClient) {
  }

  getProducts(productParams: ProductParams) {

    const paging = this.pageMap.get(productParams.pageNumber);
    if (paging) return of(paging);

    let params = getPaginationHeader(productParams.pageNumber, productParams.pageSize);

    return getPaginatedResult<ProductResponse[]>(this.baseUrl + 'api/product/get-products', params, this.http).pipe(
      tap(response =>{
        this.pageMap.set(productParams.pageNumber, response);
        const existingProductList = this.ListProductSources.value || [];
        const updatedProductList = existingProductList.filter(p => p.pagination?.currentPage !== productParams.pageNumber);
        const productList = [...updatedProductList, response];
        this.ListProductSources.next(productList);

        //Làm cả ProductAddressesSource
        response.result?.forEach(product => {
          this.http.get<DeliveryAddress>(`${this.baseUrl}api/product/get-delivery-address-by-id/${product.deliveryAddressId}`).subscribe(deliveryAddress => {
            this.addressesMap.set(product.id, deliveryAddress);
            const existingAddressList = this.ProductAddressesSource.value || [];
            const addressList = new Map(
              existingAddressList.flatMap(map => Array.from(map.entries()))
            );
            addressList.set(product.id, deliveryAddress);
            this.ProductAddressesSource.next([addressList]);

          });
        })


      })
    )
  }

  getProductWithFilter(productParams: ProductParams) {

    let params = getPaginationHeader(productParams.pageNumber, productParams.pageSize);

    params = params.append('categoryId', productParams.categoryId ?? "");
    params = params.append('minPrice', productParams.minPrice ?? 0);
    params = params.append('maxPrice', productParams.maxPrice ?? 0);
    params = params.append('searchResult', productParams.searchResult ?? "");

    return getPaginatedResult<ProductResponse[]>(this.baseUrl + 'api/product/get-products', params, this.http).pipe(
      tap(response =>{
        this.filterpageMap.set(productParams.pageNumber, response);
        const existingProductList = this.ListProductSources.value || [];
        const updatedProductList = existingProductList.filter(p => p.pagination?.currentPage !== productParams.pageNumber);
        const productList = [...updatedProductList, response];
        this.ListFilterProductSources.next(productList);

        //Làm cả ProductAddressesSource
        response.result?.forEach(product => {
          this.http.get<DeliveryAddress>(`${this.baseUrl}api/product/get-delivery-address-by-id/${product.deliveryAddressId}`).subscribe(deliveryAddress => {
            this.filteraddressesMap.set(product.id, deliveryAddress);
            const existingAddressList = this.ProductAddressesSource.value || [];
            const addressList = new Map(
              existingAddressList.flatMap(map => Array.from(map.entries()))
            );
            addressList.set(product.id, deliveryAddress);
            this.FilterProductAddressesSource.next([addressList]);

          });
        })


      })
    )
  }

  getSellerProducts(productParams: ProductParams, userId: number) {
    // Nếu có cache và params giống hệt nhau → return cache
    if (this.SellerProductsSource.value && this.isSameParams(productParams, this.lastSellerProductParams)) {
      return this.SellerProducts$;
    }

    // Update lastProductParams
    this.lastSellerProductParams = { ...productParams };
  
    let params = getPaginationHeader(productParams.pageNumber, productParams.pageSize);
    params = params.append('userId', userId);
    params = params.append('categoryId', productParams.categoryId ?? "")
    params = params.append('orderBy', productParams.orderBy ?? "");
    params = params.append('searchResult', productParams.searchResult ?? "");

    return getPaginatedResult<ProductResponse[]>(this.baseUrl + 'api/product/get-products', params, this.http).pipe(
      tap(response => {
        this.SellerProductsSource.next(response);
      })
    );
  }

  getBuyerProducts(productParams: ProductParams, userId: number) {
    // Nếu có cache và params giống hệt nhau → return cache
    if (this.BuyerProductsSource.value && this.isSameParams(productParams, this.lastBuyerProductParams) && this.userId$ == userId) {
      return this.BuyerProducts$;
    }
  
    // Update lastProductParams
    this.lastBuyerProductParams = { ...productParams };
  
    let params = getPaginationHeader(productParams.pageNumber, productParams.pageSize);
    params = params.append('userId', userId);
    params = params.append('categoryId', productParams.categoryId ?? "")
    params = params.append('orderBy', productParams.orderBy ?? "");
    params = params.append('searchResult', productParams.searchResult ?? "");
  
    return getPaginatedResult<ProductResponse[]>(this.baseUrl + 'api/product/get-products', params, this.http).pipe(
      tap(response => {
        this.BuyerProductsSource.next(response);
      })
    );
  }

  private isSameParams(current?: ProductParams, last?: ProductParams): boolean {
    if (!current || !last) return false;
    return (
      current.pageNumber === last.pageNumber &&
      current.pageSize === last.pageSize &&
      current.categoryId === last.categoryId &&
      current.minPrice === last.minPrice &&
      current.maxPrice === last.maxPrice &&
      current.orderBy === last.orderBy &&
      current.searchResult === last.searchResult
    );
  }




  addProduct(formData: FormData): Observable<Product> {
    return this.http.post<Product>(this.baseUrl + 'api/product/add-product', formData);
  }

  editProduct(formData: FormData, productId: string): Observable<Product> {
    return this.http.put<Product>(this.baseUrl + 'api/product/edit-product/' + productId, formData);
  }

  deleteProduct(productId: string) {
    return this.http.delete<Product>(this.baseUrl + 'api/product/delete-product/' + productId).pipe(
      tap(response => {
        const currentSellerProducts = this.SellerProductsSource.value;
        if (currentSellerProducts && currentSellerProducts.result) {
          // Gán lại mảng sau khi filter
          const updatedProducts = currentSellerProducts.result.filter(x => x.id !== productId);

          // Cập nhật lại source
          this.SellerProductsSource.next({
            ...currentSellerProducts,
            result: updatedProducts
          });
        }
      })
    );
  }


  getcategory(userid?: number) {
    if (this.CategoriesSource.value != null && userid == null) {
      return this.Categories$;
    }
    if(userid){
      return this.http.get<ProductCategory[]>(this.baseUrl + 'api/product/get-categories/' + userid)
    }
    return this.http.get<ProductCategory[]>(this.baseUrl + 'api/product/get-categories').pipe(
      tap(category => {
        this.CategoriesSource.next(category);
      })
    );
  }

  getCategoryById(id: string) {
    if (this.CategoryByIdSource.value != null) {
      return this.CategoryById$;
    }
    return this.http.get<ProductCategory>(this.baseUrl + 'api/product/get-category-by-id/' + id).pipe(
      tap(category => {
        this.CategoryByIdSource.next(category);
      })
    );
  }

  getProductById(id: string) {
    return this.http.get<Product>(this.baseUrl + 'api/product/get-product-by-id/' + id);
  }

  getProductResponseById(id: string): Observable<ProductResponse> {
    // Kiểm tra xem đã có cache danh sách chưa
    const listSources = this.ListProductSources.value;
    if (listSources !== null) {
      // Duyệt qua từng PaginatedResult để tìm product
      for (const page of listSources) {
        const productList = page.result;
        const product = (productList ?? []).find(x => x.id === id);
        if (product) {
          this.ProductResponeSource.next(product);
          return this.ProductRespone$ as Observable<ProductResponse>;
        }
      }
    }
    // Không tìm thấy thì call API
    return this.http.get<ProductResponse>(this.baseUrl + 'api/product/get-product-by-id/' + id);
  }

  getProductAddressById(product: ProductResponse): Observable<DeliveryAddress> {
    const currentAddress = this.addressesMap.get(product.id);

    // Kiểm tra nếu đã có trong cache thì trả về ngay
    if(currentAddress) return of(currentAddress);

    // Gọi API và lưu vào cache
    return this.http.get<DeliveryAddress>(`${this.baseUrl}api/product/get-delivery-address-by-id/${product.deliveryAddressId}`).pipe(
      tap(address => {
        this.addressesMap.set(product.id, address);
        const existingAddressList = this.ProductAddressesSource.value || [];
        const addressList = new Map(
          existingAddressList.flatMap(map => Array.from(map.entries()))
        );
        addressList.set(product.id, address);
        this.ProductAddressesSource.next([addressList]);
      })
    );
  }

  getProductAddressById2(id: string){
    return this.http.get<DeliveryAddress>(this.baseUrl + 'api/Product/deliveryAddress/' + id)
  }
  getSkuById(id: string){
    return this.http.get<ProductSKUResponse>(this.baseUrl + "api/Product/sku/" + id);
  }

  getUserByProductId(id: string){
    return this.http.get<MemberDetail>(this.baseUrl + "api/product/get-user-by-productid/" + id);
  }
}
