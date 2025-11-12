import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmService } from 'src/app/_service/confirm.service';
import { map } from 'rxjs/operators';
import { ProfileComponent } from 'src/app/User/profile/profile.component';

export const preventUnsavedChangesGuard: CanDeactivateFn<ProfileComponent> = (
  component,
  currentRoute,
  currentState,
  nextState
) => {
  const confirmService = inject(ConfirmService);

  if (component.editForm?.dirty || component.selectedImageFile != null) {
    return confirmService.confirm().pipe(
      map(confirmed => {
        if (confirmed) {
          component.resetEditForm(); // ✅ Chỉ reset nếu người dùng chọn "OK"
        }
        return confirmed; // ✅ Trả về true/false đúng với lựa chọn của người dùng
      })
    );
  }

  return true; // Nếu form không dirty, cho phép rời trang
};
