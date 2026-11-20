import { AccountStatus } from '../../value-objects/accountStatus.vo';

export interface BaseAccount {
  email: string;
  username: string;
  password: string;
}

export interface PureAccount {
  id: string;
  email: string;
  username: string;
  password: string;
  status: string;
  roles: string[];
}

export interface FullAccount {
  id?: string;
  email: string;
  username: string;
  password: string;
  status: AccountStatus;
  roles: string[];
}
