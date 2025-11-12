import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Province} from '../_model/Province';
import {BehaviorSubject, map, tap} from "rxjs";
import { environment } from 'src/environments/environment';
import { District } from '../_model/Product/District';
import { Ward } from '../_model/Product/Ward';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  baseUrl: string = environment.apiUrl
  // province
  private provincesSource = new BehaviorSubject<Province[]>([]);
  provinces$ = this.provincesSource.asObservable();
  constructor(private http: HttpClient) {
  }

  getProvinces() {
    if(this.provincesSource.value.length > 0){
      return this.provinces$;
    }

    // tap just excute sub sideeffect and don't change the data not like map
     return this.http.get<Province[]>(this.baseUrl + "api/Ghn/Provinces").pipe(
       tap(province => this.provincesSource.next(province))
     );
  }

  getDistricts(provinceId: number) {
    return this.http.get<District[]>(this.baseUrl + "api/Ghn/districts?provinceId=" + provinceId);
  }

  getWards(districtId: number) {
    return this.http.get<Ward[]>(this.baseUrl + "api/Ghn/wards?districtId=" + districtId);
  }
}














