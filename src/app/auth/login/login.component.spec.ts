import {
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick,
} from '@angular/core/testing';

import { LoginComponent } from './login.component';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { MockAuthService } from '../../testing-mocks/mock-auth.service';
import { MockRouter } from '../../testing-mocks/mock-route.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let router: Router;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useClass: MockAuthService },
        { provide: Router, useClass: MockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('form should be invalid when empty', () => {
    expect(component.loginForm.valid).toBeFalsy();
  });

  // Test for username and password field validation
  it('should validate username and password fields', () => {
    const username = component.loginForm.controls['username'];
    const password = component.loginForm.controls['password'];

    // Username required
    username.setValue('');
    expect(username.hasError('required')).toBeTruthy();

    // Username maxlength
    username.setValue('a'.repeat(41));
    expect(username.hasError('maxlength')).toBeTruthy();

    // Password required
    password.setValue('');
    expect(password.hasError('required')).toBeTruthy();

    // Password maxlength
    password.setValue('a'.repeat(41));
    expect(password.hasError('maxlength')).toBeTruthy();
  });

  // Test for successful login
  it('should call login and navigate on success', fakeAsync(() => {
    const loginSpy = spyOn(authService, 'login').and.callThrough();
    const navigateSpy = spyOn(router, 'navigate');

    component.loginForm.setValue({
      username: 'johnDoe',
      password: 'abcdef',
      rememberMe: true,
    });

    component.onSubmit();
    tick();

    expect(loginSpy).toHaveBeenCalledWith('johnDoe', 'abcdef', true);
    expect(navigateSpy).toHaveBeenCalledWith(['/profile']);
    expect(component.errorMessage).toBeNull();
  }));

  // Test for failed login
  it('should not call login if form is invalid', () => {
    const loginSpy = spyOn(authService, 'login').and.callThrough();

    component.loginForm.setValue({
      username: '',
      password: '',
      rememberMe: false,
    });

    component.onSubmit();

    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('should set errorMessage on login failure', fakeAsync(() => {
    component.loginForm.setValue({
      username: 'wrongUser',
      password: 'wrongPass',
      rememberMe: false,
    });

    component.onSubmit();
    tick();

    expect(component.errorMessage).toBe('Invalid username or password');
  }));

  // Test navigation to register page
  it('should navigate to register page', () => {
    component.goToRegister();
    expect(router.navigate).toHaveBeenCalledWith(['/register']);
  });
});
