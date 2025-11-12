import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {BsModalRef} from 'ngx-bootstrap/modal';
import {DeliveryAddress} from '../_model/DeliveryAddress';
import {UserService} from '../_service/user.service';
import {NgForm} from "@angular/forms";
import {Province} from '../_model/Province';
import {District} from '../_model/Product/District';
import {Ward} from '../_model/Product/Ward';
import {LocationService} from '../_service/location.service';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})


export class ModalComponent implements OnInit {
  @Output() updateSuccess = new EventEmitter<void>();

  constructor(public bsModalRef: BsModalRef, private userService: UserService, private locationService: LocationService,) {
  }

  model: any = {};

  title?: string;
  address?: DeliveryAddress;
  buttonText?: string;
  isEditForm?: false;
  isAddForm?: false;

  provinces: Province[] = [];
  districts: District[] = [];
  wards: Ward[] = [];

  selectedProvince: Province | null = null;
  selectedDistrict: District | null = null;
  selectedWard: Ward | null = null;

  provinceId: number | null = null;
  districtId: number | null = null;

  ngOnInit() {
    this.getProvinces();
  }

  getProvinces() {
    this.locationService.getProvinces().subscribe({
      next: provinces => {
        this.provinces = provinces
        if (this.isEditForm) {
          this.selectedProvince = this.provinces.find(p => p.ProvinceID === this.model.provinceId) || null
          this.getDistricts(this.model.provinceId);
          this.getWards(this.model.districtId);
        }
      }
    })
  }

  getDistricts(provinceId: number) {
    this.locationService.getDistricts(provinceId).subscribe({
      next: district => {
        this.districts = district
        if (this.isEditForm) {
          this.selectedDistrict = this.districts.find(p => p.DistrictID === this.model.districtId) || null
        }
      }
    })
  }

  getWards(districtId: number) {
    this.locationService.getWards(districtId).subscribe({
      next: ward => {
        this.wards = ward
        if (this.isEditForm) {
          this.selectedWard = this.wards.find(p => p.WardCode === this.model.wardCode) || null
        }
      }
    })
  }

  onProvinceChange(province: Province) {
    this.districts = [];
    this.wards = [];
    this.selectedDistrict = null;
    this.selectedWard = null;
    this.locationService.getDistricts(province.ProvinceID).subscribe({
      next: districts => {
        this.districts = districts
        console.log(JSON.stringify(this.districts))
      }
    })
  }

  onDistrictChange(district: District) {
    this.wards = [];
    this.locationService.getWards(district.DistrictID).subscribe({
      next: wards => {
        this.wards = wards
      }
    })

    this.selectedWard = null;
  }

  addDeliveryAddresses(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach(control => {
        control.markAsTouched();
      });
      return;
    }

    this.model.provinceName = this.selectedProvince?.ProvinceName
    this.model.provinceID = this.selectedProvince?.ProvinceID
    this.model.provinceCode = this.selectedProvince?.Code
    this.model.districtName = this.selectedDistrict?.DistrictName;
    this.model.districtId = this.selectedDistrict?.DistrictID;
    this.model.districtCode = this.selectedDistrict?.Code;
    this.model.wardName = this.selectedWard?.WardName;
    this.model.wardCode = this.selectedWard?.WardCode;
    this.model.phoneNumber = this.model.phoneNumber.toString();
    //   console.log(JSON.stringify(this.selectedDistrict))
    this.userService.addDeliveryAddress(this.model).subscribe({
      next: _ => {
        this.updateSuccess.emit();
        this.bsModalRef.hide();
      },
    });
  }

  updateDeliveryAddresses(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach(control => {
        control.markAsTouched();
      });
      return;
    }

    this.model.provinceName = this.selectedProvince?.ProvinceName
    this.model.provinceID = this.selectedProvince?.ProvinceID
    this.model.provinceCode = this.selectedProvince?.Code
    this.model.districtName = this.selectedDistrict?.DistrictName;
    this.model.districtId = this.selectedDistrict?.DistrictID;
    this.model.districtCode = this.selectedDistrict?.Code;
    this.model.wardName = this.selectedWard?.WardName;
    this.model.wardCode = this.selectedWard?.WardCode;
    this.model.phoneNumber = this.model.phoneNumber.toString();

    this.userService.updateDeliveryAddress(this.model).subscribe({
      next: deliveryAddress => {
        this.updateSuccess.emit();
        this.bsModalRef.hide();
      }
    })
  }
}










