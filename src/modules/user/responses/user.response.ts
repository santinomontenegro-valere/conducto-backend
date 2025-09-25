import { IUserRecord } from '../interfaces/user.interface';

export class UserResponse implements IUserRecord {
  id: string;

  email: string;

  name: string;

  age?: number;

  createdAt: Date;

  updatedAt: Date;
}
