import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../entities/user.entity';

/**
 * ROLES_KEY 是一个常量，作为在元数据 (Metadata) 存储和读取角色要求的“唯一标识符”。
 * 它就像是一个键值对里的 Key，RolesGuard 会根据这个 Key 找到对应的权限设置。
 */
export const ROLES_KEY = 'roles';

/**
 * @Roles 装饰器：用于在 Controller 或其方法上标注允许访问的角色。
 * 
 * 工作原理：
 * 1. 它接收一个角色数组（例如：UserRole.ADMIN, UserRole.USER）。
 * 2. 利用 NestJS 内置的 SetMetadata 函数，将这些角色数据保存到该路由的元数据中。
 * 3. 随后，RolesGuard 会读取这些元数据，校验当前登录用户的角色是否符合要求。
 * 
 * @param roles 允许访问的角色列表
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);