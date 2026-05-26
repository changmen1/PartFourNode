import { Inject, Injectable } from '@nestjs/common';
import { UploadApiErrorResponse, UploadApiResponse } from 'cloudinary';
import * as streamifier from 'streamifier';

@Injectable()
export class CloudinaryService {
    constructor(
        // 通过自定义 Token 'CLOUDINARY' 注入已配置好的 Cloudinary 实例
        @Inject('CLOUDINARY')
        private readonly cloudinary: any,
    ) { }

    /**
     * 上传文件
     * @param file 从 Multer 拦截器获取的 Express 文件对象
     * @returns 返回包含上传结果（如 URL、public_id 等）的 Promise
     */
    uploadFile(file: Express.Multer.File): Promise<UploadApiResponse> {
        return new Promise<UploadApiResponse>((resolve, reject) => {
            // 1. 创建一个 Cloudinary 上传流
            const uploadStream = this.cloudinary.uploader.upload_stream(
                {
                    folder: 'youtube-nestjs-course', // 指定存储在云端的文件夹名称
                    resource_type: 'auto',          // 自动检测资源类型（图片、视频、原始文件等）
                },
                // 2. 上传完成后的回调处理
                (error: UploadApiErrorResponse, result: UploadApiResponse) => {
                    if (error) return reject(error); // 如果报错，将 Promise 标记为失败
                    resolve(result);                // 否则返回上传成功的详细结果
                },
            );

            /**
             * 3. 核心转换逻辑：
             * file.buffer 是存储在内存中的二进制数据。
             * streamifier.createReadStream(file.buffer) 将 Buffer 转换为可读流。
             * .pipe(uploadStream) 将这个可读流“管道输送”到 Cloudinary 的上传接口。
             */
            streamifier.createReadStream(file.buffer).pipe(uploadStream);
        });
    }

    /**
     * 删除云端文件
     * @param publicId 文件的唯一标识符（在上传返回结果中可以拿到）
     */
    async deleteFile(publicId: string): Promise<any> {
        // 调用 Cloudinary 提供的 destroy 方法执行删除操作
        return this.cloudinary.uploader.destroy(publicId);
    }
}