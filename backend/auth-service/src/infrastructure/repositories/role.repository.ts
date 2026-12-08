import { ROLE } from '@domain/entities/authorization/role.contract';
import { Role } from '@domain/entities/authorization/role.entity';
import { IRoleRepository } from '@domain/repositories/IRole.repository';
import { RoleId } from '@domain/value-objects/roleId.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class RoleRepository implements IRoleRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async findManyRoleAndPermissionByIds(roleIds: RoleId[]): Promise<Role[]> {
    if (roleIds.length === 0) return [];

    const results = await this.client.role.findMany({
      where: { id: { in: roleIds.map((id) => id.getRoleId()) } },
      include: {
        role_permission: {
          select: {
            permission: {
              select: { id: true, action: true, resource: true },
            },
          },
        },
      },
    });

    return results.map((result) =>
      Role.reconstitute({
        id: result.id,
        name: result.name,
        permissions: result.role_permission.map(({ permission }) => permission),
      }),
    );
  }

  async countAdminRole(): Promise<number> {
    return await this.client.role.count({ where: { name: 'ADMIN' } });
  }

  async findByName(name: string): Promise<Role | null> {
    const result = await this.prismaService.role.findUnique({
      where: {
        name,
      },
      include: {
        role_permission: {
          select: {
            permission: { select: { id: true, action: true, resource: true } },
          },
        },
      },
    });

    return result
      ? Role.reconstitute({
          ...result,
          permissions: result.role_permission.map(
            ({ permission }) => permission,
          ),
        })
      : null;
  }

  async findAll(): Promise<Role[]> {
    const results = await this.prismaService.role.findMany({
      include: {
        role_permission: {
          select: {
            permission: { select: { id: true, action: true, resource: true } },
          },
        },
      },
    });

    return results.map((result) =>
      Role.reconstitute({
        id: result.id,
        name: result.name,
        permissions: result.role_permission.map(({ permission }) => permission),
      }),
    );
  }

  async findById(roleId: RoleId): Promise<Role | null> {
    const result = await this.prismaService.role.findUnique({
      where: {
        id: roleId.toString(),
      },
      include: {
        role_permission: {
          select: {
            permission: { select: { id: true, action: true, resource: true } },
          },
        },
      },
    });

    return result
      ? Role.reconstitute({
          ...result,
          permissions: result.role_permission.map(
            ({ permission }) => permission,
          ),
        })
      : null;
  }

  async updateRoleInfo(role: Role): Promise<void> {
    await this.client.role.update({
      where: {
        id: role.getRoleId().toString(),
      },
      data: {
        name: role.getRoleName(),
        role_permission: {
          deleteMany: {},
          create: role.getPermission().map((perm) => ({
            permission: { connect: { id: perm.getId().toString() } },
          })),
        },
      },
    });
  }

  async deleteRoleById(roleId: RoleId): Promise<number> {
    const result = await this.client.role.deleteMany({
      where: {
        id: roleId.toString(),
      },
    });

    return result.count;
  }

  async insertRoleAndPermissions(role: Role): Promise<number> {
    await this.client.role.create({
      data: {
        id: role.getRoleId().toString(),
        name: role.getRoleName(),
        role_permission: {
          create: role
            .getPermission()
            .map((perm) => ({ permissionId: perm.getId().toString() })),
        },
      },
    });

    return 1;
  }

  async findManyRoleAndPermissionByName(names: ROLE[]): Promise<Role[]> {
    const results = await this.prismaService.role.findMany({
      where: {
        name: {
          in: names.map((role) => role.toString()),
        },
      },
      include: {
        role_permission: {
          select: {
            permission: {
              select: { id: true, action: true, resource: true },
            },
          },
        },
      },
    });

    return results.map((role) =>
      Role.reconstitute({
        id: role.id,
        name: role.name,
        permissions: role.role_permission.map(({ permission }) => permission),
      }),
    );
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
