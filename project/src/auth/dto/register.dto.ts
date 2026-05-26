import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class RegisterDto {
    @IsEmail({}, { message: '请提供有效的电子邮件地址' })
    email!: string;

    @IsNotEmpty({ message: '姓名必填！请提供姓名' })
    @IsString({ message: '名称必须是字符串' })
    @MinLength(3, { message: '名称长度必须至少为 3 个字符' })
    @MaxLength(50, { message: '名称长度不得超过 50 个字符' })
    name!: string;

    @IsNotEmpty({ message: '需要输入密码！请提供密码' })
    @MinLength(6, { message: '密码长度必须至少为 6 个字符。' })
    password!: string;
}
