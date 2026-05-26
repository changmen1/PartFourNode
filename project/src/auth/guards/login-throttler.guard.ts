import { Injectable } from '@nestjs/common';
import {
  ThrottlerException,
  ThrottlerGuard
} from '@nestjs/throttler';

/**
 * 登录频率限制守卫
 * 继承自 NestJS 官方的 ThrottlerGuard，专门用于保护登录接口免受暴力破解
 */
@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {

  /**
   * 追踪器：决定以什么作为限流的“唯一标识”
   * 这里根据请求体中的 email 来限制。如果一个邮箱频繁尝试，就会被锁定。
   * @param req 请求对象
   */
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // 提取请求体中的 email，如果没传则标记为 'anonymous' (匿名)
    const email = req.body?.email || 'anonymous';
    // 返回一个唯一的 Key，例如 "login-test@example.com"
    return `login-${email}`;
  }

  /**
   * 设置限制次数
   * 在当前时间窗口内允许的最大尝试次数
   * 这里硬编码为 5 次
   */
  protected getLimit(): Promise<number> {
    return Promise.resolve(5);
  }

  /**
   * 设置时间窗口 (TTL - Time To Live)
   * 单位是毫秒。这里设置为 60,000 毫秒（即 1 分钟）
   */
  protected getTtl(): Promise<number> {
    return Promise.resolve(60000);
  }

  /**
   * 当超过限制时抛出的自定义异常
   * 前端会收到这个错误提示
   */
  protected async throwThrottlingException(): Promise<void> {
    throw new ThrottlerException(
      `尝试次数过多。请在 1 分钟后再试`,
    );
  }
}