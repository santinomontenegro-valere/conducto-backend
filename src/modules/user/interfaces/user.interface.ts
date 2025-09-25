export interface IUser {
  email: string;
  name: string;
  age?: number;
}

export interface IUserRecord extends IUser {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
