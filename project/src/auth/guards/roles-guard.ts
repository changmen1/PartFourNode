import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorators';
import { UserRole } from '../entities/user.entity';

/**
 * 角色权限守卫
 * 工作流：
 * 客户端 -> JwtAuthGuard (验证 Token 并将用户信息挂载到 req.user)
 * -> RolesGuard (检查用户角色是否匹配) -> 匹配成功进入 Controller -> 匹配失败抛出 403
 */
@Injectable()
export class RolesGuard implements CanActivate {
  // Reflector 是 NestJS 提供的工具类，用于获取装饰器（如 @Roles）设置的元数据 (Metadata)
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    /**
     * 获取路由所需的角色元数据
     * getAllAndOverride 会同时检查方法级别和类级别
     * 如果方法上定义了角色，则优先使用方法上的定义，否则使用类上的定义
     */
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [
        context.getHandler(), // 方法级元数据（如：@Post 上写的）
        context.getClass(),   // 类级元数据（如：@Controller 上写的）
      ],
    );

    // 如果该接口没有标注任何角色要求，则默认允许所有人访问
    if (!requiredRoles) {
      return true;
    }

    // 从 HTTP 上下文中获取请求对象中的 user (这是之前 JwtStrategy 存入的)
    const { user } = context.switchToHttp().getRequest();

    // 如果请求中没有用户信息，说明前面的登录验证可能没过，直接抛出“未认证”
    if (!user) {
      throw new ForbiddenException('用户未登录，无法验证权限');
    }

    /**
     * 权限对比逻辑：
     * 判断当前用户的角色是否包含在接口要求的角色数组中
     */
    const hasRequiredRole = requiredRoles.some((role) => user.role === role);

    // 如果角色不匹配，抛出 403 Forbidden 异常
    if (!hasRequiredRole) {
      throw new ForbiddenException('权限不足，您没有访问该接口的权限');
    }

    // 返回 true 表示授权通过
    return true;
  }
}