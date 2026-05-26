// 日志中间件 -> 
// 包含请求(req)、响应(res)以及下一步回调(next) ->

import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  // 实例化 NestJS 日志类，并设置上下文标签为 'HTTP'
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    // 解构获取请求方法、原始 URL 和客户端 IP
    const { method, originalUrl, ip } = req;
    // 获取请求头中的浏览器标识 (User-Agent)
    const userAgent = req.get('user-agent') || 'unknown';

    // 记录进入系统的请求信息
    this.logger.log(
      `[请求进入] -> ${method} ${originalUrl} - IP: ${ip} - UA: ${userAgent}`,
    );

    // 在请求对象中记录当前时间戳，用于后续计算耗时
    req['startTime'] = Date.now();

    // 监听响应对象的 'finish' 事件（当响应发送完成后触发）
    res.on('finish', () => {
      // 计算从请求进入到响应结束的耗时
      const duration = Date.now() - req['startTime'];

      // 获取响应的状态码
      const { statusCode } = res;

      // 根据不同的状态码区间，使用不同的日志级别记录
      if (statusCode >= 500) {
        // 服务器错误记录为 error
        this.logger.error(
          `[响应结束] -> ${method} ${originalUrl} - 状态码: ${statusCode} - 耗时: ${duration}ms`,
        );
      } else if (statusCode >= 400) {
        // 客户端错误（如 404, 401）记录为 error 或 warn
        this.logger.error(
          `[响应结束] -> ${method} ${originalUrl} - 状态码: ${statusCode} - 耗时: ${duration}ms`,
        );
      } else {
        // 成功请求记录为普通 log
        this.logger.log(
          `[响应结束] -> ${method} ${originalUrl} - 状态码: ${statusCode} - 耗时: ${duration}ms`,
        );
      }
    });

    // 调用 next() 以执行中间件链中的下一个组件
    next();
  }
}