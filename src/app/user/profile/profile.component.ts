import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';
import { usernameUniqueValidator } from '../../share/validators';
import { CommonModule } from '@angular/common';
import * as countriesLib from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';
@Component({
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  /**
   * Form group for user profile.
   */
  public userForm!: FormGroup;

  /**
   * Current user data.
   */
  public currentUser: User | null = null;

  /**
   * List of countries for the country dropdown.
   */
  public countries: { code: string; name: string }[] = [];

  constructor(
    private authService: AuthService,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit() {
    countriesLib.registerLocale(enLocale);
    this.countries = Object.entries(
      countriesLib.getNames('en', { select: 'official' })
    ).map(([code, name]) => ({ code, name }));

    this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
      this.initializeForm(user);
    });
  }

  private initializeForm(user: User | null) {
    this.userForm = this.formBuilder.group({
      username: [
        user?.username || '',
        [Validators.required, Validators.maxLength(40)],
        [usernameUniqueValidator(this.authService, true)],
      ],

      email: [user?.email || ''],
      phone: [
        user?.phone,
        [Validators.required, Validators.pattern('^[0-9]{7,15}$')],
      ],
      country: [user?.country, Validators.required],
    });
  }

  /**
   * Handler for form submission.
   */
  onSubmit() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const updatedData = this.userForm.value;

    this.authService.updateUser(updatedData);
  }
}
