import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service';

/**
 * JWT 认证策略类
 * 当你在 Controller 上使用 @UseGuards(JwtAuthGuard) 时，Nest 会调用这个类的逻辑
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    // 基础配置
    super({
      // 提取方式：规定前端必须在请求头的 Authorization 中以 "Bearer <Token>" 的格式传值
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // 是否忽略过期时间：false 表示如果 Token 过期了，验证会直接失败（返回 401）
      ignoreExpiration: false,

      // 秘钥：必须与你生成 Token (sign) 时使用的秘钥完全一致
      secretOrKey: 'jwt_secret',
    });
  }

  /**
   * 验证函数：当 Token 基础校验（签名、有效期）通过后，会自动调用此方法
   * @param payload JWT 解码后的负载数据（包含 sub, iat, exp 等）
   */
  async validate(payload: any) {
    try {
      // payload.sub 通常存的是用户的 ID
      // 这一步是去数据库确认该用户是否依然存在或状态正常
      const user = await this.authService.getUserById(payload.sub);

      // 返回的对象会被挂载到请求对象 Request 上（即 req.user）
      // 这样你在 Controller 里通过 @Req() 或自定义装饰器就能直接拿到这些信息
      return {
        id: user.id,
        role: user.role,
        email: user.email,
        name: user.name,
      };
    } catch (error) {
      // 如果数据库查无此人，抛出“未经授权”的异常
      throw new UnauthorizedException('无效的身份令牌 (Token)');
    }
  }
}