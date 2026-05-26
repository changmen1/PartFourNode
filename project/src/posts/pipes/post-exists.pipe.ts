import {
  ArgumentMetadata,
  Injectable,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { PostsService } from '../posts.service';

/**
 * 帖子存在性验证管道
 * 作用：在处理请求参数（如 ID）时，自动校验该帖子是否在数据库中真实存在
 */
@Injectable()
export class PostExistsPipe implements PipeTransform {
  // 通过构造函数注入 PostsService，以便查询数据库
  constructor(private readonly postsService: PostsService) { }

  /**
   * transform 是 PipeTransform 接口必须实现的方法
   * @param value 传入的参数值（通常是前端传来的 ID）
   * @param metadata 关于参数的元数据（比如这个参数是从 @Param 还是 @Query 来的）
   */
  async transform(value: any, metadata: ArgumentMetadata) {
    try {
      // 调用 Service 层的方法查找帖子
      // 注意：这里的 findOne 内部通常会因为找不到记录而抛出异常
      // 如果你的 findOne 是异步的，这里应该加上 await
      await this.postsService.findOne(value);
    } catch (e) {
      // 如果数据库里找不到该记录，直接抛出 NestJS 内置的 404 异常
      // 这样请求就不会进入到 Controller 的实际方法中，保护了业务逻辑
      throw new NotFoundException(`ID 为 ${value} 的文章未找到`);
    }

    // 如果校验通过（即帖子存在），则原样返回这个值，让流程继续向下走
    return value;
  }
}