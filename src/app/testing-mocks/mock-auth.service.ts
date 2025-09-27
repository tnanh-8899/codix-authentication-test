import { Observable, of, BehaviorSubject } from 'rxjs';
import { User } from '../models/user.model';

export class MockAuthService {
  private users: User[] = [
    {
      username: 'existingUser',
      email: 'existing@example.com',
      password: '123456',
    } as User,
    {
      username: 'johnDoe',
      email: 'john@example.com',
      password: 'abcdef',
    } as User,
  ];

  public currentUser$ = new BehaviorSubject<User | null>(null);

  login(
    username: string,
    password: string,
    rememberMe: boolean
  ): Observable<boolean> {
    return of(username === 'user1' && password === '123456');
  }

  register(payload: User): Observable<boolean> {
    return of(true);
  }

  getListUsers(): User[] {
    return this.users;
  }
}
