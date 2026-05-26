import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
    @IsEmail({}, { message: '请提供有效的电子邮件地址' })
    email!: string;

    @IsNotEmpty({ message: '需要输入密码！请提供密码' })
    @MinLength(6, { message: '密码长度必须至少为 6 个字符。' })
    password!: string;
}
