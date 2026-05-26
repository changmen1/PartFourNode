import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  // 实例化 NestJS 内置日志类，指定上下文名称为当前类名
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * 拦截方法
   * @param context 执行上下文，可以获取请求和响应详情
   * @param next 调用处理器，用于执行后续的路由处理逻辑
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // 切换至 HTTP 上下文并获取请求对象
    const request = context.switchToHttp().getRequest();
    // 提取请求中的关键信息
    const { method, url, body, query, params } = request;
    const userAgent = request.get('user-agent') || 'unknown';

    // 获取用户信息
    const userId = request?.user?.id || 'unauthenticated';

    // 记录请求发起的日志
    this.logger.log(`
        [请求开始: ${method} ${url} - 用户 ID: ${userId} - 浏览器标识: ${userAgent}]
            `);

    // 记录开始时间戳
    const startTime = Date.now();

    /**
     * next.handle() 返回一个 RxJS Observable
     * 使用 .pipe(tap(...)) 在不修改返回数据的前提下执行副作用（打印日志）
     */
    return next.handle().pipe(
      tap({
        // 成功响应时的回调
        next: (data) => {
          const endTime = Date.now();
          const duration = endTime - startTime; // 计算耗时

          this.logger.log(`
                           [请求成功: ${method} ${url} - 耗时: ${duration}ms - 响应大小: ${JSON.stringify(data)?.length || 0} 字节] 
                            `);
        },
        // 发生错误时的回调
        error: (error) => {
          const endTime = Date.now();
          const duration = endTime - startTime;
          this.logger.error(`
                            [请求失败: ${method} ${url} - 耗时: ${duration}ms - 错误信息: ${error.message}] 
                             `);
        },
      }),
    );
  }
}