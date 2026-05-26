import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * 创建帖子的 DTO (数据传输对象)
 * 用于验证前端通过 POST 请求发送过来的数据体
 */
export class CreatePostDto {

    // 验证：标题不能为空
    @IsNotEmpty({ message: '标题不能为空' })
    // 验证：必须是字符串
    @IsString({ message: '标题必须是字符串' })
    // 验证：最小长度为 3
    @MinLength(3, { message: '标题长度至少为 3 个字符' })
    // 验证：最大长度为 50
    @MaxLength(50, { message: '标题长度不能超过 50 个字符' })
    title!: string;

    // 验证：正文内容不能为空
    @IsNotEmpty({ message: '内容不能为空' })
    // 验证：必须是字符串
    @IsString({ message: '内容必须是字符串' })
    // 验证：最小长度为 5
    @MinLength(5, { message: '内容长度至少为 5 个字符' })
    content!: string;

    /**
     * 注释掉的部分：作者姓名验证
     * 如果后期需要验证作者，可以参考以下中文配置
     */
    // @IsNotEmpty({ message: '作者名称不能为空' })
    // @IsString({ message: '作者名称必须是字符串' })
    // @MinLength(2, { message: '作者名称至少为 2 个字符' })
    // @MaxLength(25, { message: '作者名称不能超过 25 个字符' })
    // authorName?: string;
}