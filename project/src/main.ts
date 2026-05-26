import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  // 创建一个名为 'Bootstrap' 的日志实例，用于在启动阶段打印信息
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    // 配置内置日志级别：显示错误、警告、普通日志、调试和详细日志
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  /**
 * 全局管道配置：用于自动验证请求体 (DTO)
 */
  app.useGlobalPipes(
    new ValidationPipe({
      // 开启白名单：自动剥离掉那些在 DTO 类中没有使用装饰器定义的属性
      whitelist: true,

      // 非白名单抛错：如果请求中包含了 DTO 中未定义的属性，直接报错（400 Bad Request）
      forbidNonWhitelisted: true,

      // 自动类型转换：根据 DTO 类的类型声明，自动将 plain object 转换为对应的类实例
      // 例如：将字符串 "1" 自动转为 DTO 中定义的数字 1
      transform: true,

      // 是否禁用详细错误消息：false 表示在验证失败时给前端返回具体的错误原因
      disableErrorMessages: false,
    })
  );

  /**
 * 全局拦截器配置
 * LoggingInterceptor 通常用于记录每一个进入系统的 HTTP 请求的耗时、路径等信息
 */
  app.useGlobalInterceptors(new LoggingInterceptor());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
