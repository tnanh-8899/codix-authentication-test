import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  Form,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  /**
   * Form group for user login.
   */
  public loginForm: FormGroup;

  /**
   * Error message to display on login failure.
   */
  public errorMessage: string | null = null;

  /**
   * Constructor to initialize the login form and inject dependencies.
   */
  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required, Validators.maxLength(40)]],
      password: ['', [Validators.required, Validators.maxLength(40)]],
      rememberMe: [false],
    });
  }

  /**
   * Handles form submission for user login.
   */
  public onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { username, password, rememberMe } = this.loginForm.value;
    this.authService
      .login(username, password, rememberMe)
      .subscribe((success: boolean) => {
        if (success) {
          this.errorMessage = null;
          this.router.navigate(['/profile']);
        } else {
          this.errorMessage = 'Invalid username or password';
        }
      });
  }

  /**
   * Navigates to the registration page.
   */
  public goToRegister() {
    this.router.navigate(['/register']);
  }
}
