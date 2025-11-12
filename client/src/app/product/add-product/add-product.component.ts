import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import { DeliveryAddress } from 'src/app/_model/DeliveryAddress';
import { ProductCategory } from 'src/app/_model/Product/ProductCategory';
import { ProductSKU } from 'src/app/_model/Product/ProductSKU';
import { ProductService } from 'src/app/_service/product.service';
import { UserService } from 'src/app/_service/user.service';

@Component({
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.css']
})
export class AddProductComponent implements OnInit {
  categories: ProductCategory[] = [];
  sellingPlaces: DeliveryAddress[] = [];
  productForm: FormGroup = new FormGroup({});

  isDiscount: boolean = false;

  validationErrors: string[] = [];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
    private toastr: ToastrService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.initializeForm();
    this.getcategories();
    this.getUserSellingPlaces();
    this.addSKU(); // Thêm SKU đầu tiên khi khởi tạo
  }

  onSelect(event: any, sku: AbstractControl) {
    for (let file of event.addedFiles) {
      // Tạo URL xem trước
      const reader = new FileReader();
      reader.onload = (e: any) => {
        file.preview = e.target.result;
      };
      reader.readAsDataURL(file);

      sku.get('sKUFiles')?.value.push(file);

    }
  }

  onRemoveFiles(index: number, sku: AbstractControl) {
    const files = sku.get('sKUFiles')?.value || [];
    files.splice(index, 1);
    sku.get('sKUFiles')?.setValue([...files]);
  }


  downloadImage(url: string): Promise<Blob> {
    const values = this.http.get(url, { responseType: 'blob' })
    return firstValueFrom(values);
  }

  drop(event: CdkDragDrop<any[]>, sku: AbstractControl) {
    moveItemInArray(
      sku.get('sKUFiles')?.value,
      event.previousIndex,
      event.currentIndex
    );
  }



  initializeForm() {
    this.productForm = this.fb.group({
      productName: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(90)]],
      productDescription: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
      categoryId: ['', Validators.required],
      deliveryAddressId: ['', Validators.required],
      sKUs: this.fb.array([])
    });
  }

  get sKUs() {
    return this.productForm.get('sKUs') as FormArray;
  }

  addSKU() {
    const skuGroup = this.fb.group({
      type: ['', Validators.required],
      quantity: [0, Validators.required],
      price: [0, Validators.required],
      discount: [0],
      width: [0, Validators.required],
      weight: [0, Validators.required],
      height: [0, Validators.required],
      length: [0, Validators.required],
      isBuyerPay: [null,Validators.required],
      isMain: [this.sKUs.length == 0? true : false, Validators.required],
      sKUFiles: this.fb.control([])
    });
    this.sKUs.push(skuGroup);
  }

  removeSKU(index: number) {
    const isMainSKU = this.sKUs.at(index).get('isMain')?.value;

    this.sKUs.removeAt(index);

    if (this.sKUs.length === 1) {
      // Nếu chỉ còn 1 SKU, đặt nó thành SKU chính
      this.sKUs.at(0).get('isMain')?.setValue(true);
      this.sKUs.at(0).get('isMain')?.enable();
    } else if (isMainSKU) {
      // Nếu SKU bị xóa là SKU chính, bật lại tất cả SKU còn lại
      this.sKUs.controls.forEach(sku => sku.get('isMain')?.enable());
    }
  }


  getSKUType(sku: AbstractControl) {
    return sku.get('type')?.value || ''; // Nếu không có giá trị, trả về chuỗi rỗng
  }

  decreaseQuantity(sku: AbstractControl) {
    const quantity = sku.get('quantity')?.value;
    if (quantity > 0) {
      sku.get('quantity')?.setValue(quantity - 1);
    }
  }
  increaseQuantity(sku: AbstractControl) {
    const quantity = sku.get('quantity')?.value;
      sku.get('quantity')?.setValue(quantity + 1);
  }

  isMainSKUExist() {
    return this.sKUs.value.some((sku: any) => sku.isMain == true);
  }

  onMainSKUChange(index: number) {
    const selectedSKU = this.sKUs.controls.at(index);
    const isSelected = selectedSKU?.get('isMain')?.value;

    if (isSelected) {
      // Nếu chọn SKU chính, đặt tất cả SKU khác về false và disable
      this.sKUs.controls.forEach((sku, i) => {
        if (i !== index) {
          sku.get('isMain')?.setValue(false, { emitEvent: false });
          sku.get('isMain')?.disable(); // Vô hiệu hóa các checkbox khác
        }
      });
    } else {
      // Nếu không còn SKU nào được chọn, tìm SKU đầu tiên và đặt làm chính
      const remainingSkus = this.sKUs.controls.filter(sku => !sku.value.isDeleted);

      if (remainingSkus.length === 1) {
        remainingSkus[0].get('isMain')?.setValue(true, { emitEvent: false });
        remainingSkus[0].get('isMain')?.enable();
      } else {
        // Nếu bỏ chọn SKU chính, kích hoạt lại tất cả checkbox
        this.sKUs.controls.forEach((sku) => {
          sku.get('isMain')?.enable();
        });
      }
    }
  }


  onSubmit() {
    if (this.productForm.invalid) {
      return;
    }

    const formData = new FormData();
    Object.entries(this.productForm.value).forEach(([key, value]) => {
      if (key !== 'sKUs') { // Tránh ghi đè sKUs vào FormData theo cách sai
        formData.append(key, value as string);
      }
    });

    const sKUs = this.productForm.get('sKUs')?.value; // Truy xuất formArray

    if (!sKUs || sKUs.length === 0) {
      alert("Vui lòng thêm ít nhất một loại mặt hàng!");
      return;
    }

    sKUs.forEach((sku: ProductSKU, index: number) => {
      Object.entries(sku).forEach(([key, value]) => {
        if (key !== 'sKUFiles') {
          formData.append(`SKUs[${index}].${key}`, value!.toString());
        } else if(key === 'sKUFiles') {
          const files = value as File[];
          files.forEach((file: File) => {
            formData.append(`SKUs[${index}].SKUFiles`, file); // Không cần index trong key
          });
        }
      });
    });

      this.productService.addProduct(formData).subscribe({
        next: () => {
          this.router.navigateByUrl('/product/product-list');
          this.toastr.success('Thêm sản phẩm thành công!');
          this.productService.SellerProductsSource.next(null)
          this.router.navigateByUrl('/user/dashboard/productlist');
          
        },
        error: (err) => {
          console.error('Lỗi khi thêm sản phẩm:', err);
          this.toastr.error('Lỗi khi thêm sản phẩm!');
          this.validationErrors = err.error.errors;
        }
      });
  }

  getcategories(){
    this.productService.getcategory().subscribe({
      next: categories => this.categories = categories ?? []
    });
  }

  getUserSellingPlaces(){
    this.userService.getUserWithDeliveryAddress().subscribe({
      next: sellingPlaces => {
        this.sellingPlaces = sellingPlaces?.deliveryAddresses || [];
      }
    });
  }
}
