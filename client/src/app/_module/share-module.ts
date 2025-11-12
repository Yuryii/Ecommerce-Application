import {NgModule} from "@angular/core";
import {BsDatepickerModule} from 'ngx-bootstrap/datepicker';
import {ToastrModule} from 'ngx-toastr';
import {NgxSpinnerModule} from "ngx-spinner";
import { ModalModule } from "ngx-bootstrap/modal";
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { TimeagoModule } from "ngx-timeago";
import {TabsModule} from "ngx-bootstrap/tabs";

@NgModule({
  declarations: [],
  imports: [
    BsDatepickerModule.forRoot(),
    ToastrModule.forRoot(),
    NgxSpinnerModule.forRoot({
      type: 'ball-clip-rotate-multiple'
    }),
    ModalModule.forRoot(),
    PaginationModule.forRoot(),
    TimeagoModule.forRoot(),
    TabsModule.forRoot()
  ],
  exports: [
    BsDatepickerModule,
    ToastrModule,
    NgxSpinnerModule,
    ModalModule,
    PaginationModule,
    TimeagoModule,
    TabsModule
  ]
})
export class ShareModule {

}
