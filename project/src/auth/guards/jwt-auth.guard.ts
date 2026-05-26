import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// 保护需要身份验证的路由 -> 受保护的路由

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { }
