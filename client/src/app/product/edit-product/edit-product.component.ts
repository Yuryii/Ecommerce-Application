import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import { DeliveryAddress } from 'src/app/_model/DeliveryAddress';
import { ProductCategory } from 'src/app/_model/Product/ProductCategory';
import { ProductPhoto } from 'src/app/_model/Product/ProductPhoto';
import { ProductSKU } from 'src/app/_model/Product/ProductSKU';
import { ConfirmService } from 'src/app/_service/confirm.service';
import { ProductService } from 'src/app/_service/product.service';
import { UserService } from 'src/app/_service/user.service';

@Component({
  selector: 'app-edit-product',
  templateUrl: './edit-product.component.html',
  styleUrls: ['./edit-product.component.css'],
})
export class EditProductComponent implements OnInit {
  @Input() productId: string | null = null; // Nhận productId để chỉnh sửa
  categories: ProductCategory[] = [];
  productForm: FormGroup = new FormGroup({});
  sellingPlaces: DeliveryAddress[] = [];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
    private toastr: ToastrService,
    private confirmService: ConfirmService,
    private userService: UserService
  ) { }

  //Nơi khởi tạo form và load dữ liệu
  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.initializeForm();
    this.getcategories();
    this.getUserSellingPlaces();
    this.route.params.subscribe((params) => {
      if (!this.productId && params['id']) {
        this.productId = params['id'];
      }
      if (this.productId) {
        this.loadProductData(this.productId);
      }
    });
  }

  initializeForm() {
    this.productForm = this.fb.group({
      productName: ['',[Validators.required,Validators.minLength(10),Validators.maxLength(90),]],
      productDescription: ['',[Validators.required,Validators.minLength(10),Validators.maxLength(2000),]],
      categoryId: ['', Validators.required],
      deliveryAddressId: ['', Validators.required],
      sKUs: this.fb.array([]), // Initialize the form array as an empty array
    });
  }

  loadProductData(productId: string) {
    this.productService.getProductById(productId).subscribe({
      next: (product) => {
        if (!product) {
          console.error('Không có dữ liệu sản phẩm');
          return;
        }
        // Cập nhật form
        this.productForm.setValue({
          productName: product.productName || '',
          productDescription: product.productDescription || '',
          categoryId: product.categoryId || '',
          deliveryAddressId: product.deliveryAddressId || '',
          sKUs: [],
        });

        // Load danh sách SKU
        if (product.skUs && Array.isArray(product.skUs)) {
          product.skUs.forEach((sku: ProductSKU) => {
            if (!sku.sKUFiles) {
              sku.sKUFiles = []; // Khởi tạo nếu chưa có
            }
            sku.photos
              .filter((photo: ProductPhoto) => photo.isDeleted == false)
              .forEach((photo: ProductPhoto) => {
                this.downloadImage(photo.url).then((blob) => {
                  const file = new File([blob], photo.name);
                  sku.sKUFiles.push(file);
                  // this.OnAddFiles({ addedFiles: [file] }, sku);
                  this.SortWithFiles(sku.photos);
                });
              });
            this.addSKU(sku);
          });
        }
      },
    });
  }

  //Nơi dành cho việc tải ảnh từ url và những thứ liên quan về ảnh
  downloadImage(url: string): Promise<Blob> {
    const values = this.http.get(url, { responseType: 'blob' });
    return firstValueFrom(values);
  }
  OnAddFiles(event: any, skuControl: AbstractControl) {
    const sku: ProductSKU = skuControl.value;

    if (!sku.sKUFiles) {
      sku.sKUFiles = [];
    }
    for (let file of event.addedFiles) {
      // Tạo URL xem trước
      const reader = new FileReader();
      reader.onload = (e: any) => {
        file.preview = e.target.result;
      };
      reader.readAsDataURL(file);
  
      sku.sKUFiles.push(file); // Thêm file vào danh sách của SKU tương ứng
    }
  }

  onSelect(event: any, skuControl: AbstractControl) {
    
    this.OnAddFiles(event, skuControl);
    const sku: ProductSKU = skuControl.value;
    // Initialize this.photos[skuid] if it is not already initialized
    if (!sku.photos) {
      sku.photos = [];
    }
    for (let file of event.addedFiles) {
      sku.photos.push({
        id: '',
        name: file.name,
        url: '',
        isMain: false,
        isDeleted: false,
      });
    }
    this.SortWithFiles(sku.photos);
  }

  private syncPhotosWithFiles(sku: ProductSKU) {
    // Tạo một danh sách photos mới dựa trên thứ tự của sKUFiles
    const updatedPhotos: ProductPhoto[] = [];
  
    sku.sKUFiles.forEach((file) => {
      const existingPhoto = sku.photos.find((photo) => photo.name === file.name);
      
      if (existingPhoto) {
        updatedPhotos.push(existingPhoto);
      } else {
        // Nếu không tìm thấy, có thể tạo một photo mới hoặc bỏ qua
        updatedPhotos.push({
          id: '',
          name: file.name,
          url: '',
          isMain: false,
          isDeleted: false,
        });
      }
    });
  
    // Cập nhật danh sách photos theo thứ tự mới
    sku.photos = updatedPhotos;
  
    // Đảm bảo ảnh đầu tiên luôn là `isMain`
    sku.photos.forEach((photo) => (photo.isMain = false));
    if (sku.photos.length > 0) {
      sku.photos[0].isMain = true;
    }
  }
  

  SortWithFiles(
    photos: ProductPhoto[] | undefined
  ): ProductPhoto[] {
    if (!photos) return [];
  
    photos.sort((a, b) => {
      // Tìm SKU chứa ảnh `a`
      const skuAControl = this.sKUs.controls.find((sku: AbstractControl) =>
        sku.value.photos.some((photo: ProductPhoto) => photo.id === a.id)
      );
  
      // Tìm SKU chứa ảnh `b`
      const skuBControl = this.sKUs.controls.find((sku: AbstractControl) =>
        sku.value.photos.some((photo: ProductPhoto) => photo.id === b.id)
      );
  
      // Lấy ProductSKU từ AbstractControl
      const skuA: ProductSKU | undefined = skuAControl ? skuAControl.value : undefined;
      const skuB: ProductSKU | undefined = skuBControl ? skuBControl.value : undefined;
  
      if (!skuA || !skuB) return 0; // Nếu không tìm thấy, không thay đổi thứ tự
  
      // Tìm vị trí của ảnh trong danh sách
      const indexA = skuA.photos.findIndex((photo) => photo.name === a.name);
      const indexB = skuB.photos.findIndex((photo) => photo.name === b.name);
  
      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
  
      return indexA - indexB;
    });
  
    // Đặt tất cả isMain = false
    photos.forEach((photo) => (photo.isMain = false));
  
    // Đặt phần tử đầu tiên là isMain = true nếu tồn tại
    if (photos.length > 0) {
      photos[0].isMain = true;
    }
  
    return photos;
  }
  

  onRemoveFiles(event: any, skucontrol: AbstractControl) {
    const sku: ProductSKU = skucontrol.value;

    if (sku.photos) {
      const photoIndex = sku.photos.findIndex(skuPhoto => skuPhoto.name === event.name);
      
      if (photoIndex !== -1) {
        const photo = sku.photos[photoIndex];

        // Nếu ảnh vừa tạo (không có URL) thì xóa luôn
        if (photo.url === '') {
          sku.photos.splice(photoIndex, 1);
        } else {
          // Nếu không phải ảnh mới tạo, đánh dấu đã xóa & đặt isMain = false
          photo.isDeleted = true;
          photo.isMain = false;

          // Đưa ảnh bị xóa xuống cuối cùng
          sku.photos.splice(photoIndex, 1);  // Xóa khỏi vị trí cũ
          sku.photos.push(photo);            // Thêm vào cuối danh sách

          //Nếu ảnh bị xóa là ảnh chính, đặt ảnh chính mới
          if(sku.photos.findIndex(photo => photo.isMain == true) === -1){
            sku.photos[0].isMain = true;
          }
        }
      }
    }
    skucontrol.patchValue({ sKUFiles: sku.sKUFiles.filter((file: File) => file.name !== event.name) });

  }

  drop(event: CdkDragDrop<any[]>, skuControl: AbstractControl) {
    const sku: ProductSKU = skuControl.value;
    const filesArray = sku.sKUFiles;
  
    if (!Array.isArray(filesArray)) return; // Đảm bảo sKUFiles là một mảng hợp lệ
  
    // Di chuyển ảnh trong mảng sKUFiles
    moveItemInArray(filesArray, event.previousIndex, event.currentIndex);
  
    // Đồng bộ lại mảng photos theo thứ tự mới của sKUFiles
    this.syncPhotosWithFiles(sku);
  
    // Cập nhật lại FormControl để Angular nhận diện thay đổi
    skuControl.get('sKUFiles')?.setValue([...filesArray]);
    skuControl.get('photos')?.setValue([...sku.photos]);
  }
  

  get sKUs() {
    return this.productForm.get('sKUs') as FormArray;
  }

  getFilteredSKUs() {
    return this.sKUs.controls.filter(
      (sku: AbstractControl) => !sku.value.isDeleted
    );
  }

  addSKU(skuData?: ProductSKU) {
    const skuGroup = this.fb.group({
      id: [skuData?.id || ''],
      type: [skuData?.type || '', Validators.required],
      quantity: [skuData?.quantity || 0, Validators.required],
      price: [skuData?.price || 0, Validators.required],
      discount: [skuData?.discount != 0 ? (skuData?.discount! * 100) : 0],
      isMain: [{ value: skuData?.isMain? skuData?.isMain: false, disabled: skuData?.isMain==true? false : true }],
      width: [skuData?.width || 0, Validators.required],
      weight: [skuData?.weight || 0, Validators.required],
      height: [skuData?.height || 0, Validators.required],
      length: [skuData?.length || 0, Validators.required],
      isBuyerPay: [skuData?.isBuyerPay || false,Validators.required],
      isDeleted: [skuData?.isDeleted || false],
      photos: [skuData?.photos || []],
      sKUFiles: [skuData?.sKUFiles || []], // Initialize the form array as an empty array
    });
    this.sKUs.push(skuGroup);
  }

  removeSKU(index: number) {

    if(this.sKUs.at(index).get('isMain')?.value == true){
      this.toastr.error('Không thể xóa SKU chính!');
      return;
    }

    if(this.sKUs.at(index).get('id')?.value != ''){
      this.sKUs.removeAt(index);
      return;
    }
    else{
      this.sKUs.at(index).get('isDeleted')?.setValue(true);
      this.sKUs.at(index).get('isMain')?.setValue(false);
      this.sKUs.at(index).get('isMain')?.disable();
    }

    if (this.sKUs.length === 1) {
      // Nếu chỉ còn 1 SKU, đặt nó thành SKU chính
      this.sKUs.at(0).get('isMain')?.setValue(true);
      this.sKUs.at(0).get('isMain')?.enable();
    }
  }

  getSKUId(sku: AbstractControl) {
    return sku.get('id')?.value || sku.get('type')?.value; // Nếu không có giá trị, trả về chuỗi rỗng
  }
  getSKUType(sku: AbstractControl) {
    return sku.get('type')?.value;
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
  
    this.confirmService
      .confirm(
        'Xác nhận chỉnh sửa sản phẩm',
        'Bạn có chắc chắn muốn chỉnh sửa sản phẩm này không?'
      )
      .subscribe({
        next: (confirmed) => {
          if (!confirmed) {
            return;
          } else {
            const formData = new FormData();
  
            // Thêm thông tin sản phẩm (ngoài sKUs)
            Object.entries(this.productForm.value).forEach(([key, value]) => {
              if (key !== 'sKUs') {
                formData.append(key, value as string);
              }
            });
  
            // Lấy danh sách SKUs
            const sKUs = this.productForm.get('sKUs')?.value;
            if (!sKUs || sKUs.length === 0) {
              alert('Vui lòng thêm ít nhất một loại mặt hàng!');
              return;
            }
  
            // Thêm từng SKU vào FormData
            sKUs.forEach((sku: ProductSKU, index: number) => {
              Object.entries(sku).forEach(([key, value]) => {
                if (key !== 'photos' && key !== 'sKUFiles') {
                  formData.append(`SKUs[${index}].${key}`, value!.toString());
                } else if (key === 'photos') {
                  const skuPhotos = sku.photos || [];
                  console.log(skuPhotos);
                  skuPhotos.forEach((photo: ProductPhoto, photoIndex: number) => {
                    Object.entries(photo).forEach(([photokey, photoValue]) => {
                      formData.append(`SKUs[${index}].Photos[${photoIndex}].${photokey}`, (photoValue as any).toString());
                    });
                  });
                } else if (key === 'sKUFiles') {
                  const files = value as File[];
                  files.forEach((file: File, fileIndex: number) => {
                    formData.append(`SKUs[${index}].SKUFiles`, file);
                  });
                }
              });
            });
  
  
            // Gửi dữ liệu lên API
            this.productService.editProduct(formData, this.productId!).subscribe({
              next: (response) => {
                this.toastr.success("Cập nhật sản phẩm thành công")
                console.log('Cập nhật sản phẩm thành công', response);
              },
              error: (error) => {
                console.error('Lỗi khi cập nhật sản phẩm', error);
              }
            });
          }
        }
      });
  }
  

  getcategories() {
    this.productService.getcategory().subscribe({
      next: (categories) => (this.categories = categories || []),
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
