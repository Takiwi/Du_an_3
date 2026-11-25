import { Injectable } from '@nestjs/common';
import { Account } from '@domain/entities/account/account.entity';
import { IAccountRepository } from '@domain/repositories/IAccount.repository';
import { AccountId } from '@domain/value-objects/accountId.vo';
import { AccountStatus } from '@domain/value-objects/accountStatus.vo';
import { Password } from '@domain/value-objects/password.vo';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { PrismaTransaction } from '@infrastructure/services/prisma-transaction-context.service';

@Injectable()
export class AccountRepository implements IAccountRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly prismaTransaction: PrismaTransaction,
  ) {}

  async deleteAccount(accountId: AccountId): Promise<void> {
    await this.client.account.delete({
      where: { id: accountId.toString() },
    });
  }

  async findByEmail(email: string): Promise<Account | null> {
    const user = await this.prismaService.account.findUnique({
      where: { email },
      include: {
        account_role: { include: { role: { select: { name: true } } } },
      },
    });

    if (!user) return null;

    const roles = user.account_role.map((role) => role.role.name);

    return Account.reconstitute({ ...user, roles });
  }

  async findByUsername(username: string): Promise<Account | null> {
    const user = await this.prismaService.account.findUnique({
      where: { username },
      include: {
        account_role: { include: { role: { select: { name: true } } } },
      },
    });

    if (!user) return null;

    const roles = user.account_role.map((role) => role.role.name);

    return Account.reconstitute({ ...user, roles });
  }

  async findByEmailOrUsername(identifier: string): Promise<Account | null> {
    const user = await this.prismaService.account.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
      include: {
        account_role: { include: { role: { select: { name: true } } } },
      },
    });

    if (!user) return null;

    const roles = user.account_role.map((role) => role.role.name);

    return Account.reconstitute({ ...user, roles });
  }

  async findById(id: AccountId): Promise<Account | null> {
    const user = await this.prismaService.account.findUnique({
      where: { id: id.toString() },
      include: {
        account_role: { include: { role: { select: { name: true } } } },
      },
    });

    if (!user) return null;

    const roles = user.account_role.map((role) => role.role.name);

    return Account.reconstitute({ ...user, roles });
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
          create: account.getRole().map((role) => ({
            role: {
              connect: { name: role.toString() },
            },
          })),
        },
      },
      include: {
        account_role: { include: { role: { select: { name: true } } } },
      },
    });

    const roles = result.account_role.map((role) => role.role.name);

    return Account.reconstitute({ roles: roles, ...result });
  }

  private get client() {
    return this.prismaTransaction.getPrismaClient(this.prismaService);
  }
}
