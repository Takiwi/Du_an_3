import { Injectable } from '@nestjs/common';
import { Account } from '@domain/entities/account/account.entity';
import {
  GetAccounts,
  IAccountRepository,
} from '@domain/repositories/IAccount.repository';
import { AccountId } from '@domain/value-objects/accountId.vo';
import { AccountStatus } from '@domain/value-objects/accountStatus.vo';
import { Password } from '@domain/value-objects/password.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';
import { Prisma } from '@generated/prisma/client';

@Injectable()
export class AccountRepository implements IAccountRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async getBanAccountList(
    page: number,
    limit: number,
    status: 'LOCKED' | 'EMAIL_UNVERIFIED' | 'VERIFIED',
    sort: 'newest' | 'oldest',
  ): Promise<GetAccounts> {
    const RESULT_SORT: Record<
      'newest' | 'oldest',
      Prisma.AccountOrderByWithRelationInput[]
    > = {
      newest: [{ createAt: 'desc' }, { id: 'desc' }],
      oldest: [{ createAt: 'asc' }, { id: 'asc' }],
    };

    const where: Prisma.AccountWhereInput = { status };

    const [items, total] = await Promise.all([
      this.client.account.findMany({
        where,
        include: { account_role: { select: { roleId: true } } },
        orderBy: RESULT_SORT[sort],
        take: limit,
        skip: (page - 1) * limit,
      }),
      this.client.account.count({ where }),
    ]);

    return {
      items: items.map((item) => {
        const roleIds = item.account_role.map((role) => role.roleId);

        return Account.reconstitute({ ...item, roleIds });
      }),
      total,
    };
  }

  async updateAccount(account: Account): Promise<void> {
    await this.client.account.update({
      where: { id: account.getId().toString() },
      data: {
        username: account.getUsername().toString(),
        password: account.getPassword().toString(),
        status: account.getStatus().currentStatus(),
        account_role: {
          deleteMany: {},
          create: account.getRoleIds().map((id) => ({
            role: { connect: { id: id.toString() } },
          })),
        },
      },
    });
  }

  async deleteAccount(accountId: AccountId): Promise<void> {
    await this.client.account.delete({
      where: { id: accountId.toString() },
    });
  }

  async findByEmail(email: string): Promise<Account | null> {
    const user = await this.prismaService.account.findUnique({
      where: { email },
      include: { account_role: { select: { roleId: true } } },
    });

    if (!user) return null;

    const roleIds = user.account_role.map((role) => role.roleId);

    return Account.reconstitute({ ...user, roleIds });
  }

  async findByUsername(username: string): Promise<Account | null> {
    const user = await this.prismaService.account.findUnique({
      where: { username },
      include: { account_role: { select: { roleId: true } } },
    });

    if (!user) return null;

    const roleIds = user.account_role.map((role) => role.roleId);

    return Account.reconstitute({ ...user, roleIds });
  }

  async findByEmailOrUsername(identifier: string): Promise<Account | null> {
    const user = await this.prismaService.account.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
      include: { account_role: { select: { roleId: true } } },
    });

    if (!user) return null;

    const roleIds = user.account_role.map((role) => role.roleId);

    return Account.reconstitute({ ...user, roleIds });
  }

  async findById(id: AccountId): Promise<Account | null> {
    const user = await this.prismaService.account.findUnique({
      where: { id: id.toString() },
      include: { account_role: { select: { roleId: true } } },
    });

    if (!user) return null;

    const roleIds = user.account_role.map((role) => role.roleId);

    return Account.reconstitute({ ...user, roleIds });
  }

  async existsByEmail(email: string): Promise<boolean> {
    const user = await this.prismaService.account.findUnique({
      where: { email },
      select: { id: true },
    });

    return !!user;
  }

  async existsByUsername(username: string): Promise<boolean> {
    const user = await this.prismaService.account.findUnique({
      where: { username },
      select: { id: true },
    });

    return !!user;
  }

  async updateStatusById(id: AccountId, status: AccountStatus): Promise<void> {
    await this.client.account.update({
      where: { id: id.toString() },
      data: { status: status.currentStatus() },
    });
  }

  async updatePasswordById(id: AccountId, password: Password): Promise<void> {
    await this.client.account.update({
      where: { id: id.toString() },
      data: { password: password.toString() },
    });
  }

  async insertAccount(account: Account): Promise<Account> {
    const result = await this.client.account.create({
      data: {
        id: account.getId().toString(),
        email: account.getEmail(),
        username: account.getUsername().toString(),
        password: account.getPassword().toString(),
        status: account.getStatus().currentStatus(),
        account_role: {
          create: account.getRoleIds().map((id) => ({
            role: { connect: { id: id.toString() } },
          })),
        },
      },
      include: { account_role: { select: { roleId: true } } },
    });

    const roleIds = result.account_role.map((role) => role.roleId);

    return Account.reconstitute({ ...result, roleIds });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
