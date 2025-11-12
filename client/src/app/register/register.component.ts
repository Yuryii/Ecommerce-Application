import {Component, OnInit} from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, ValidatorFn, Validators} from "@angular/forms";
import { AccountService } from '../_service/account.service';
import {ToastrService} from "ngx-toastr";
import {Router} from "@angular/router";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit{
  registerForm: FormGroup = new FormGroup({});
  validationErrors: string[] | undefined;
  constructor(
    private fb: FormBuilder,
    private accountService: AccountService,
    private toasrt: ToastrService,
    private router: Router
  ) {
  }
  ngOnInit(): void {
      this.initializeForm()
  }
  initializeForm() {
    this.registerForm = this.fb.group({
      userName: ['', Validators.required],
      gender: ['Nam', Validators.required],
      dateOfBirth: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(32)]],
      confirmPassword: ['', [Validators.required, this.matchValue('password'), Validators.minLength(8), Validators.maxLength(32)]
      ],
    })
    this.registerForm.controls['password'].valueChanges.subscribe({
      next: _ => {
        this.registerForm.controls['confirmPassword'].updateValueAndValidity()
      }
    })
  }
  matchValue(compareTo: string): ValidatorFn {
    return (control: AbstractControl) => {
      return control.value === control.parent?.get(compareTo)?.value ? null : {noMatching: true}
    }
  }

  register() {
    const dob = this.getDateOnly(this.registerForm.controls['dateOfBirth'].value);
    const values = {...this.registerForm.value, dateOfBirth: dob};
    this.accountService.register(values).subscribe({
      next: user => {
        this.router.navigateByUrl('/product/product-list');
      },
      error: errors => {
        this.validationErrors = errors;
      }
    })
  }

  login() {

  }

  private getDateOnly(dob: string | undefined) {
    if(!dob) return;
    let theDob = new Date(dob);
    return new Date(theDob.setMinutes(theDob.getMinutes() - theDob.getTimezoneOffset())).toISOString().slice(0, 10);
  }
}
