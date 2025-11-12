import { Injectable } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {

  bsModelRef?: BsModalRef<ConfirmDialogComponent>;

  constructor(private modalService: BsModalService) {
  }

  confirm(
    title = 'Cảnh báo',
    message = 'Dữ liệu thay đổi chưa được lưu bạn có chắc chắc muốn thoát?',
    btnOkText = 'Đồng ý',
    btnCancelText = 'Hủy bỏ'
  ) : Observable<boolean>{
    const config = {
      initialState: {
        title,
        message,
        btnOkText,
        btnCancelText
      }
    }
    this.bsModelRef = this.modalService.show(ConfirmDialogComponent, config)
    return this.bsModelRef?.onHidden!.pipe(
      map(() => {
        return this.bsModelRef!.content!.result;
      })
    )
  }
}
