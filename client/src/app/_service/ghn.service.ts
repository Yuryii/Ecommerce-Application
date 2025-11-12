import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import { environment } from 'src/environments/environment';
import { FeeDto } from '../_dto/FeeDto';

interface feeResponse {
  total: number
};

@Injectable({
  providedIn: 'root'
})
export class GhnService {
  baseUrl: string = environment.apiUrl

  constructor(private http: HttpClient) { }

  getFee(feeDto: FeeDto) {
    return this.http.post<feeResponse>(this.baseUrl + "api/Ghn/shipping-order/fee", feeDto)
  }
}
