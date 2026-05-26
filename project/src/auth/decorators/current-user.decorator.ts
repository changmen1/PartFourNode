import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * @CurrentUser 自定义参数装饰器
 * 
 * 作用：从请求对象中快速提取已认证的用户信息 (req.user)
 * 场景：通常配合 JwtAuthGuard 使用。当 JWT 验证通过后，Passport 会把用户信息挂载到 request.user 上。
 */
export const CurrentUser = createParamDecorator(
  /**
   * @param data 传给装饰器的参数。例如 @CurrentUser('email')，此时 data 就是 'email'
   * @param ctx 执行上下文，通过它可以获取到当前的 HTTP 请求对象
   */
  (data: unknown, ctx: ExecutionContext) => {
    // 将上下文切换到 HTTP 环境，并获取请求对象 (request)
    const request = ctx.switchToHttp().getRequest();

    // 如果你在使用装饰器时传入了具体的字段名（例如 @CurrentUser('id')）
    // 下面的逻辑可以让你只返回该字段，否则返回整个用户对象
    if (data) {
      return request.user?.[data as string];
    }

    // 返回由身份验证守卫（如 JwtStrategy）注入到请求中的用户对象
    return request.user;
  },
);