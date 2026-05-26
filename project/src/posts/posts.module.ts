import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { Post } from './entities/post.entity';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [
    // 这将使帖子存储库可用于注入
    //在当前范围内可用
    //作用域
    TypeOrmModule.forFeature([Post]),
    AuthModule,
  ],
  controllers: [PostsController],
  providers: [PostsService]
})
export class PostsModule { }
