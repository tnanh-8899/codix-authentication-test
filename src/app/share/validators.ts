import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { delay, first, map, Observable, of, take } from 'rxjs';
import { User } from '../models/user.model';
import { MockAuthService } from '../testing-mocks/mock-auth.service';

/**
 * Checks if the password and confirm password fields match.
 */
export const passwordMatchValidator: ValidatorFn = (
  group: AbstractControl
): ValidationErrors | null => {
  const password = group.get('password');
  const confirm = group.get('confirmPassword');

  if (!password || !confirm) return null;

  if (password.value !== confirm.value) {
    confirm.setErrors({ mismatch: true });
  } else {
    if (confirm.errors) {
      const { mismatch, ...rest } = confirm.errors;
      confirm.setErrors(Object.keys(rest).length ? rest : null);
    } else {
      confirm.setErrors(null);
    }
  }

  return null;
};

/**
 * Validates if the email is unique by checking with the AuthService.
 */
export function emailUniqueValidator(
  authService: AuthService
): AsyncValidatorFn {
  return (
    control: AbstractControl
  ): Observable<{ emailTaken: boolean } | null> => {
    if (!control.value) return of(null);

    return of(authService.getListUsers()).pipe(
      delay(300),
      map((users) =>
        users.some((u) => u.email === control.value)
          ? { emailTaken: true }
          : null
      ),
      first()
    );
  };
}

/**
 * Validates if the username is unique by checking with the AuthService.
 */
export function usernameUniqueValidator(
  authService: AuthService | MockAuthService,
  isEditMode: boolean = false
): AsyncValidatorFn {
  return (
    control: AbstractControl
  ): Observable<{ usernameTaken: boolean } | null> => {
    if (!control.value) {
      return of(null);
    }

    let currentUser: User | null = null;

    authService.currentUser$.pipe(take(1)).subscribe((user) => {
      currentUser = user;
    });

    const users = authService.getListUsers();

    const isTaken = users.some(
      (u) =>
        u.username === control.value &&
        (!isEditMode || (currentUser && u.email !== currentUser.email))
    );

    return of(isTaken ? { usernameTaken: true } : null);
  };
}
