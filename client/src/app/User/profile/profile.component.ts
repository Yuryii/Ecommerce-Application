import {Component, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {BsDatepickerConfig} from "ngx-bootstrap/datepicker";
import {UserService} from 'src/app/_service/user.service';
import {UserWithDeliveryAddresses} from 'src/app/_model/UserWithDeliveryAddresses';
import {BsModalRef, BsModalService, ModalOptions} from "ngx-bootstrap/modal";
import {ModalComponent} from 'src/app/modal/modal.component';
import {LocationService} from 'src/app/_service/location.service';
import {Province} from 'src/app/_model/Province';
import {NgForm} from "@angular/forms";
import {ToastrService} from "ngx-toastr";
import {menuItems, sellerItems, buyerItems} from 'src/assets/_static/data/sideBar';
import { District } from 'src/app/_model/Product/District';
import { Ward } from 'src/app/_model/Product/Ward';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  menuItems = menuItems;
  sellerItems = sellerItems;
  buyerItems = buyerItems;
  @ViewChild('fileInput') fileInput!: ElementRef; // Truy cập input file
  avatarUrl: string = './assets/emptyimage2.jpg'; // Ảnh mặc định
  selectedImageFile: File | null = null;
  @ViewChild('editForm') editForm!: NgForm;
  activeId: string = '';

  @HostListener('window:beforeunload', ['event']) unloadNotification($event: any) {
    if (this.editForm?.dirty) {
      $event.returnValue = true;
    }
  }

  bsModalRef?: BsModalRef;
  bsConfig: Partial<BsDatepickerConfig> | undefined;
  user: UserWithDeliveryAddresses | null = null;
  provinces: Province[] = [];
  districts: District[] = []
  wards: Ward[] = [];
  originUser: UserWithDeliveryAddresses | null = null;

  constructor(
    private userService: UserService,
    private modalService: BsModalService,
    private toasrtService: ToastrService,
  ) {
    this.bsConfig = {
      containerClass: 'theme-dark-blue',
      dateInputFormat: 'YYYY MM DD',
    }
  }

  ngOnInit(): void {
    this.getUserWithDeliveryAddresses();
  }

  // Mở File Explorer khi nhấn vào avatar
  openFilePicker(): void {
    this.fileInput.nativeElement.click();
  }

  // Xử lý khi người dùng chọn file ảnh
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedImageFile = input.files[0]; // Gán file vào biến selectedImageFile

      const reader = new FileReader();
      reader.onload = (e) => {
        this.user!.photoUrl = e.target?.result as string; // Hiển thị ảnh xem trước
      };
      reader.readAsDataURL(this.selectedImageFile);
    }
  }

  save() {
    if (!this.editForm?.dirty && this.selectedImageFile == null) {
      this.toasrtService.warning("Chưa có thông tin thay đổi", "Thông báo")
      return;
    }
    if (this.user != null) {
      this.user.dateOfBirth = this.convertDate(this.user.dateOfBirth);
      if(this.selectedImageFile === null) {
        this.user.photoUrl = this.originUser?.photoUrl;
      }
      this.userService.updateUserWithDeliveryAddress(this.user).subscribe({
        next: _ => {
          this.toasrtService.success("Cập nhâp thành công", "Thành công");
          this.originUser = this.user;
          this.editForm.reset(this.user)
        }
      })
      if(this.selectedImageFile != null) {
        const formData = new FormData();
        formData.append("file", this.selectedImageFile);

        this.userService.updatePhoto(formData).subscribe({
          next: photoUrl => {
            this.user!.photoUrl = photoUrl;
            this.selectedImageFile = null;
          }
        });
      }
    }
  }


  openAddressModal() {
    const initialState: ModalOptions = {
      initialState: {
        list: ['Open a modal with component', 'Pass your data', 'Do something else', '...'],
        title: 'Địa chỉ của bạn',
        buttonText: 'Thêm địa chỉ',
        provinces: this.provinces,
        isAddForm: true
      },
      class: 'modal-dialog-centered modal-lg'
    };
    this.bsModalRef = this.modalService.show(ModalComponent, initialState);

    this.bsModalRef.content.updateSuccess.subscribe(() => {
      this.resetForm();
    });
  }

  openEditModal(id: string) {
    const initialState: ModalOptions = {
      initialState: {
        list: ['Open a modal with component', 'Pass your data', 'Do something else', '...'],
        title: 'Địa chỉ của bạn',
        buttonText: 'Lưu chỉnh sửa',
        model: {...this.user?.deliveryAddresses.find(d => d.id === id)},
        provinces: this.provinces,
        isEditForm: true
      },
      class: 'modal-dialog-centered modal-lg'
    };
    this.bsModalRef = this.modalService.show(ModalComponent, initialState);

    this.bsModalRef.content.updateSuccess.subscribe(() => {
      this.resetForm();
    });
  }

  deleteAddress(id: string) {
    this.userService.deleteDeliveryAdderss(id).subscribe({
      next: _ => {
        this.resetForm();
      }
    })
  }

  getUserWithDeliveryAddresses() {
    this.userService.getUserWithDeliveryAddress().subscribe({
      next: user => {
        this.user = user;
        // using Json.parse to create a new clone completely independent copy
        this.originUser = JSON.parse(JSON.stringify(user));
      }
    })
  }




  resetForm() {
    this.getUserWithDeliveryAddresses();
  }


  resetEditForm() {
    if (this.originUser) {
      this.editForm.reset(this.originUser);
      this.user!.photoUrl = this.originUser.photoUrl
      this.selectedImageFile = null; // Xóa ảnh tạm thời
    }
  }

  convertDate(input: any) {
    let date = new Date(input);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  }

  getAssetUrl(imageUrl: string | null | undefined): string {
    return imageUrl ? imageUrl : 'assets/EmptyAvatar.jpg';
  }

}































