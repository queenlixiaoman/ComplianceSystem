import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      throw new ForbiddenException('用户未登录');
    }

    // 超级管理员拥有所有权限
    if (user.role === 'super_admin') {
      return true;
    }

    // 检查用户是否拥有所需权限
    const userPermissions = this.getUserPermissions(user.role);
    const hasPermission = requiredPermissions.some((permission) =>
      userPermissions.includes(permission) || userPermissions.includes('*'),
    );

    if (!hasPermission) {
      throw new ForbiddenException('权限不足');
    }

    return true;
  }

  private getUserPermissions(role: string): string[] {
    const rolePermissions: Record<string, string[]> = {
      super_admin: ['*'],
      company_admin: [
        'company:manage',
        'store:view', 'store:manage',
        'user:view', 'user:manage',
        'template:view', 'template:manage',
        'task:view', 'task:manage', 'task:execute',
        'record:view', 'record:export',
        'warning:view', 'warning:handle',
        'dashboard:view',
        'subscription:manage',
      ],
      store_manager: [
        'store:view',
        'user:view', 'user:manage',
        'template:view',
        'task:view', 'task:manage', 'task:execute',
        'record:view', 'record:export',
        'warning:view', 'warning:handle',
        'dashboard:view',
      ],
      inspector: [
        'task:view', 'task:execute',
        'record:view',
      ],
    };

    return rolePermissions[role] || [];
  }
}
