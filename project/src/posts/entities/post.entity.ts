// import { User } from 'src/auth/entities/user.entity';
import { User } from 'src/auth/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';

@Entity()
export class Post {
  // 希望 id 列自动生成（这被称为自增/序列/串行/生成标识列）
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ length: 50 })
  title?: string;

  @Column({ type: 'text' })
  content?: string;

  @ManyToOne(() => User, (user) => user.posts)
  authorName?: User;

  @CreateDateColumn()
  createdDate?: Date;

  @UpdateDateColumn()
  updatedDate?: Date;
}
