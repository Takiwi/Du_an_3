import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { ROLES_KEY } from "../decorators/roles.decorator";
import { PERMISSION_KEYS } from "../decorators/permissions.decorator";
import { AppError } from "@packages/pattern";
import { ClsService } from "@packages/request-context";
import { type ILogger, LOGGER_TOKEN } from "@packages/logging";

@Injectable()
export class RoleAndPermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly clsService: ClsService,
    @Inject(LOGGER_TOKEN) private readonly logger: ILogger,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    this.logger.debug("CHECK ROLE AND PERMISSION GUARD");
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSION_KEYS,
      [context.getHandler(), context.getClass()],
    );

    // 1. Nếu route KHÔNG yêu cầu cả Role lẫn Permission -> Cho pass
    if (!requiredRoles?.length && !requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const roles = request.headers["x-user-roles"] as string[];
    const permissions = request.headers["x-user-permissions"] as string[];
    const requestId = request.headers["x-request-id"] as string;
    const userId = request.headers["x-user-id"] as string;

    if (!roles && !permissions && !requestId && !userId)
      throw new AppError(
        "HEADER_MISSING",
        "Header of request is missing some key",
      );

    // 2. Kiểm tra Role (nếu có yêu cầu roles)
    const hasRole = requiredRoles?.length
      ? requiredRoles.some((role) => roles.includes(role))
      : true;

    // 3. Kiểm tra Permission (nếu có yêu cầu permissions)
    const hasPermission = requiredPermissions?.length
      ? requiredPermissions.some((perm) => permissions.includes(perm))
      : true;

    if (!hasRole || !hasPermission)
      throw new AppError("INSUFFICIENT_PERMISSION", "Insufficient permissions");

    // save userId and requestId to AsyncLocalStorage
    this.clsService.set("userId", userId);
    this.clsService.set("requestId", requestId);

    return hasRole && hasPermission;
  }
}
