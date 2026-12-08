import { PurePermission } from './permission.contract';
import { Permission } from './permission.entity';

export type ROLE = 'ADMIN' | 'USER';

export interface BaseRole {
  id?: string;
  name: string;
  permissions: Permission[];
}

export interface PureRole {
  id: string;
  name: string;
  permissions: PurePermission[];
}

export interface UpdateRoleProps {
  name?: string;
  permissions?: Permission[];
  countAdminRole: number;
}

export interface UpdateRoleInput {
  name?: string;
  permissions?: string[];
}
