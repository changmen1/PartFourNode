import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { UserRegisteredEvent } from '../user-events.service';

//事件监听器 —— 响应由 EventEmitter 发出的事件

@Injectable()
export class UserRegisteredListener {
  private readonly logger = new Logger(UserRegisteredListener.name);

  @OnEvent('user.registered')
  handleUserRegisteredEvent(event: UserRegisteredEvent): void {
    const { user, timeStamp } = event;

    // 实际应用 —— 你主要将在此处执行操作
    // 向客户发送验证邮件
    this.logger.log(
      `欢迎, ${user.email}! 您的账户创建于 ${timeStamp.toISOString()}`,
    );
  }
}
