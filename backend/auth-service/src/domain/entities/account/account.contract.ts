export interface BaseAccount {
  email: string;
  username: string;
  password: string;
  defaultRoleIds: string[];
}

export interface PureAccount {
  id: string;
  email: string;
  username: string;
  password: string;
  status: string;
  roleIds: string[];
}

export interface FullAccount {
  id?: string;
  email: string;
  username: string;
  password: string;
  status: string;
  roleIds: string[];
}

export interface AccountUpdateInput {
  username?: string;
  password?: string;
  status?: string;
  roleIds?: string[];
}
