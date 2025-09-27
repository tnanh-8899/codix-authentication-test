import {
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick,
} from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { RegisterComponent } from './register.component';
import { AuthService } from '../../services/auth.service';
import { MockAuthService } from '../../testing-mocks/mock-auth.service';
import { MockRouter } from '../../testing-mocks/mock-route.service';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RegisterComponent],
      providers: [
        { provide: AuthService, useClass: MockAuthService },
        { provide: Router, useClass: MockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Test for form validity
  it('form should be invalid when empty', () => {
    expect(component.registerForm.valid).toBeFalsy();
  });

  // Test for user name field validation
  it('should validate username field including required, maxlength and uniqueness', fakeAsync(() => {
    const username = component.registerForm.controls['username'];

    // 1. Required validator
    username.setValue('');
    expect(username.hasError('required')).toBeTruthy();

    // 2. Maxlength validator
    username.setValue('a'.repeat(41));
    expect(username.hasError('maxlength')).toBeTruthy();

    // 3. Valid username
    username.setValue('ValidUser');
    tick(300);
    expect(username.valid).toBeTruthy();
    expect(username.hasError('maxlength')).toBeFalsy();
    expect(username.hasError('required')).toBeFalsy();

    // 4. Async validator: username exists
    username.setValue('existingUser');
    let asyncResult: any;
    username.statusChanges.subscribe(() => {
      asyncResult = username.errors;
    });
    tick(300);
    expect(asyncResult).toEqual({ usernameTaken: true });
  }));

  // Test for password field validation
  it('should validate require, max length, mismatch password', () => {
    const password = component.registerForm.controls['password'];
    const confirmPassword = component.registerForm.controls['confirmPassword'];

    // 1. Required validator test
    password.setValue('');
    expect(password.hasError('required')).toBeTruthy();
    confirmPassword.setValue('');
    expect(confirmPassword.hasError('required')).toBeTruthy();

    // 2. Maxlength validator test
    password.setValue('a'.repeat(41));
    expect(password.hasError('maxLength')).toBeTruthy();
    confirmPassword.setValue('a'.repeat(41));
    expect(confirmPassword.hasError('maxLength')).toBeTruthy();

    // 3. Mismatch validator test
    password.setValue('123456');
    confirmPassword.setValue('654321');
    component.registerForm.updateValueAndValidity();
    expect(confirmPassword.hasError('mismatch')).toBeTruthy();
  });

  // Test for email field validation
  it('should validate email field including required, maxlength, format and uniqueness', fakeAsync(() => {
    const email = component.registerForm.controls['email'];

    // 1. Required validator
    email.setValue('');
    expect(email.hasError('required')).toBeTruthy();

    // 2. Maxlength validator
    email.setValue('a'.repeat(41) + '@example.com');
    expect(email.hasError('maxlength')).toBeTruthy();

    // 3. Email format validator
    email.setValue('invalid-email');
    expect(email.hasError('email')).toBeTruthy();

    // 4. Valid email
    email.setValue('valid@example.com');
    tick(300); // <-- tick để async validator chạy
    expect(email.valid).toBeTruthy();
    expect(email.hasError('email')).toBeFalsy();
    expect(email.hasError('required')).toBeFalsy();
    expect(email.hasError('maxlength')).toBeFalsy();

    // 5. Async validator: email tồn tại
    email.setValue('existing@example.com');
    let asyncResult: any;
    email.statusChanges.subscribe(() => (asyncResult = email.errors));
    tick(300);
    expect(asyncResult).toEqual({ emailTaken: true });

    // 6. Async validator: email mới
    email.setValue('new@example.com');
    tick(300);
    expect(email.errors).toBeNull();
  }));

  // Test for phone field validation
  it('should validate phone field including required and pattern', () => {
    const phone = component.registerForm.controls['phone'];

    // 1. Required validator
    phone.setValue('');
    expect(phone.hasError('required')).toBeTruthy();

    // 2. Pattern validator: least than 7 digits
    phone.setValue('123456');
    expect(phone.hasError('pattern')).toBeTruthy();

    // 3. Pattern validator: more than 15 digits
    phone.setValue('1234567890123456');
    expect(phone.hasError('pattern')).toBeTruthy();

    // 4. Pattern validator: contains non-digit characters
    phone.setValue('12345abc');
    expect(phone.hasError('pattern')).toBeTruthy();

    // 5.valid phone numbers
    phone.setValue('1234567');
    expect(phone.valid).toBeTruthy();
    expect(phone.hasError('pattern')).toBeFalsy();
  });

  // Test register submission
  it('should call authService.register and navigate on success', fakeAsync(() => {
    const registerSpy = spyOn(authService, 'register').and.returnValue(
      of(true)
    );
    const navigateSpy = spyOn(router, 'navigate');

    // set valid form data
    component.registerForm.setValue({
      username: 'newUser',
      password: '123456',
      confirmPassword: '123456',
      email: 'new@example.com',
      phone: '1234567',
      country: 'US',
    });

    component.onSubmit();
    tick();

    expect(registerSpy).toHaveBeenCalledWith(component.registerForm.value);
    expect(navigateSpy).toHaveBeenCalledWith(['/profile']);
    expect(component.errorMessage).toBeNull();
  }));
});
