/**
 * Model representing a user registration request.
 */
export interface RegisterRequest {
  userName: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirmPassword?: string;
}
