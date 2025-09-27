import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import * as countriesLib from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';
import { AuthService } from '../../services/auth.service';
import {
  emailUniqueValidator,
  passwordMatchValidator,
  usernameUniqueValidator,
} from '../../share/validators';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  /**
   * Form group for user registration.
   */
  public registerForm: FormGroup;

  /**
   * Error message to display on registration failure.
   */
  public errorMessage: string | null = null;

  /**
   * List of countries for the country dropdown.
   */
  public countries: { code: string; name: string }[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    countriesLib.registerLocale(enLocale);
    this.countries = Object.entries(
      countriesLib.getNames('en', { select: 'official' })
    ).map(([code, name]) => ({ code, name }));
    this.registerForm = this.formBuilder.group(
      {
        username: [
          '',
          [Validators.required, Validators.maxLength(40)],
          [usernameUniqueValidator(this.authService)],
        ],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(40),
          ],
        ],
        confirmPassword: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.maxLength(40),
          ],
        ],
        email: [
          '',
          [Validators.required, Validators.maxLength(40), Validators.email],
          [emailUniqueValidator(this.authService)],
        ],
        phone: ['', [Validators.required, Validators.pattern('^[0-9]{7,15}$')]],
        country: ['', Validators.required],
      },
      { validators: passwordMatchValidator }
    );
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const payload = this.registerForm.value;
    this.authService.register(payload).subscribe((success) => {
      if (success) {
        this.errorMessage = null;
        this.router.navigate(['/profile']);
      }
    });
  }
}
