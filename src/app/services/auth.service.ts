import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { User } from '../models/user.model';
import { HttpClient } from '@angular/common/http';
import { RegisterRequest } from '../models/register-request.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private readonly currentUserKey = 'currentUser';
  private readonly listUsersKey = 'listUsers';

  constructor(private http: HttpClient) {
    const user =
      localStorage.getItem(this.currentUserKey) ||
      sessionStorage.getItem(this.currentUserKey);
    if (user) this.currentUserSubject.next(JSON.parse(user));
  }

  /**
   * Register a new user
   */
  public register(payload: User): Observable<boolean> {
    const listUsers: User[] = this.getListUsers();
    listUsers.push(payload);
    localStorage.setItem(this.listUsersKey, JSON.stringify(listUsers));
    this.setSession('dummy-token', payload, false);
    return new BehaviorSubject<boolean>(true).asObservable();

    // return this.http
    //   .post<{ user: User; token: string }>('/api/register', payload)
    //   .pipe(tap((res) => this.setSession(res.token, res.user, false)));
  }

  /**
   * Login user and set session
   */
  public login(
    username: string,
    password: string,
    remember: boolean
  ): Observable<any> {
    const listUsers = this.getListUsers();
    const user: User | undefined = listUsers.find(
      (u: User) => u.username === username && u.password === password
    );
    if (user) {
      this.setSession('dummy-token', user, remember);
      return new BehaviorSubject<boolean>(true).asObservable();
    }
    return new BehaviorSubject<boolean>(false).asObservable();
    // return this.http
    //   .post<{ user: User; token: string }>('/api/login', { username, password })
    //   .pipe(tap((res) => this.setSession(res.token, res.user, remember)));
  }

  /**
   * Logout user and clear session
   */
  public logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  /**
   * Update user information
   */
  public updateUser(payload: Partial<User>): Observable<User> {
    const currentUser = this.currentUserSubject.value;
    if (!currentUser) {
      throw new Error('No user is currently logged in.');
    }
    const updatedUser = { ...currentUser, ...payload };
    const listUsers = this.getListUsers();
    const index = listUsers.findIndex((u) => u.email === currentUser!.email);
    if (index !== -1) {
      listUsers[index] = updatedUser;
      localStorage.setItem('listUsers', JSON.stringify(listUsers));
    }

    // Update current user in storage
    if (localStorage.getItem('currentUser')) {
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
    sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
    this.currentUserSubject.next(updatedUser);
    return of(updatedUser);

    // return this.http.put<User>('/api/user', merged).pipe(
    //   tap((updatedUser) => {
    //     if (localStorage.getItem('currentUser')) {
    //       localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    //     }
    //     sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
    //     this.currentUserSubject.next(updatedUser);
    //   })
    // );
  }

  /**
   * Get stored token
   */
  getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  }

  /**
   * Check if user is logged in
   */
  public isLoggedIn(): boolean {
    return !!(localStorage.getItem('token') || sessionStorage.getItem('token'));
  }

  /**
   * Check if an email is already registered
   */
  public checkEmailExists(value: string): Observable<boolean> {
    const listUsers: User[] = this.getListUsers();
    const exists = listUsers.some((user) => user.email === value);
    return new BehaviorSubject<boolean>(exists).asObservable();
    // return this.http
    //   .get<{ exists: boolean }>(`/api/check-email?email=${value}`)
    //   .pipe(map((res) => res.exists));
  }

  /**
   * Check if an username is already registered
   */
  public checkUsernameExists(value: string): Observable<boolean> {
    const listUsers: User[] = this.getListUsers();
    const exists = listUsers.some((user) => user.username === value);
    return new BehaviorSubject<boolean>(exists).asObservable();
    // return this.http
    //   .get<{ exists: boolean }>(`/api/check-username?username=${value}`)
    //   .pipe(map((res) => res.exists));
  }

  /**
   * Lấy danh sách users từ localStorage
   */
  public getListUsers(): User[] {
    return JSON.parse(localStorage.getItem(this.listUsersKey) || '[]');
  }

  /**
   * Set user session
   */
  private setSession(token: string, user: User, remember: boolean) {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem('token', token);
    storage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }
}
