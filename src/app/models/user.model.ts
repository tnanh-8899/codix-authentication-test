/**
 * User model interface
 */
export interface User {
  username: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirmPassword?: string;
}
