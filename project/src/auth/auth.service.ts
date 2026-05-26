import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { UserEventsService } from 'src/events/user-events.service';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
        private jwtService: JwtService,
        private readonly userEventService: UserEventsService,
    ) {
        bcrypt.hash('123456', 10).then(console.log);
    }

    async register(registerDto: RegisterDto) {
        const existingUser = await this.usersRepository.findOne({
            where: { email: registerDto.email },
        });

        if (existingUser) {
            throw new ConflictException(
                '邮箱已被占用！请尝试使用其他邮箱。',
            );
        }

        const hashedPassword = await this.hashPassword(registerDto.password);

        const newlyCreatedUser = this.usersRepository.create({
            email: registerDto.email,
            name: registerDto.name,
            password: hashedPassword,
            role: UserRole.USER,
        });

        const savedUser = await this.usersRepository.save(newlyCreatedUser);

        // 发出用户注册事件
        this.userEventService.emitUserRegistered(newlyCreatedUser);

        const { password, ...result } = savedUser;
        return {
            user: result,
            message: '注册成功！请登录继续',
        };
    }

    async createAdmin(registerDto: RegisterDto) {
        const existingUser = await this.usersRepository.findOne({
            where: { email: registerDto.email },
        });

        if (existingUser) {
            throw new ConflictException(
                '邮箱已被占用！请尝试使用其他邮箱。',
            );
        }

        const hashedPassword = await this.hashPassword(registerDto.password);
        const newlyCreatedUser = this.usersRepository.create({
            email: registerDto.email,
            name: registerDto.name,
            password: hashedPassword,
            role: UserRole.ADMIN,
        });

        const savedUser = await this.usersRepository.save(newlyCreatedUser);

        const { password, ...result } = savedUser;
        return {
            user: result,
            message: '管理员用户创建成功！请登录继续',
        };
    }

    async login(loginDto: LoginDto) {
        const user = await this.usersRepository.findOne({
            where: { email: loginDto.email },
        });

        if (
            !user ||
            !(await this.verifyPassword(loginDto.password, user.password))
        ) {
            throw new UnauthorizedException(
                '凭据无效或帐户不存在',
            );
        }

        //generate the tokens
        const tokens = this.generateTokens(user);
        const { password, ...result } = user;
        return {
            user: result,
            ...tokens,
        };
    }

    async refreshToken(refreshToken: string) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: 'refresh_secret',
            });

            const user = await this.usersRepository.findOne({
                where: { id: payload.sub },
            });

            if (!user) {
                throw new UnauthorizedException('Invalid token');
            }

            const acccessToken = this.generateAccessToken(user);

            return { acccessToken };
        } catch (e) {
            throw new UnauthorizedException('Invalid token');
        }
    }

    //   Find the current user by ID

    async getUserById(userId: number) {
        const user = await this.usersRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('User not found!');
        }

        const { password, ...result } = user;

        return result;
    }

    private async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 10);
    }

    private async verifyPassword(
        plainPassword: string,
        hashedPassword: string,
    ): Promise<boolean> {
        return bcrypt.compare(plainPassword, hashedPassword);
    }

    private generateTokens(user: User) {
        return {
            acccessToken: this.generateAccessToken(user),
            refreshToken: this.generateRefreshToken(user),
        };
    }

    private generateAccessToken(user: User): string {
        // -> email , sub (id), role -> vvvI -> RBAC -> user ? Admin ?
        const payload = {
            email: user.email,
            sub: user.id,
            role: user.role,
        };

        return this.jwtService.sign(payload, {
            secret: 'jwt_secret',
            expiresIn: '15m',
        });
    }

    private generateRefreshToken(user: User): string {
        const payload = {
            sub: user.id,
        };

        return this.jwtService.sign(payload, {
            secret: 'refresh_secret',
            expiresIn: '7d',
        });
    }
}
