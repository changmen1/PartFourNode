import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { Roles } from 'src/auth/decorators/roles.decorators';
import { User, UserRole } from 'src/auth/entities/user.entity';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-guard';
import { UploadFileDto } from './dto/upload-file.dto';
import { FileUploadService } from './file-upload.service';

@Controller('file-upload')
export class FileUploadController {
    constructor(private readonly fileUploadService: FileUploadService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body() uploadFileDto: UploadFileDto,
        @CurrentUser() user: User,
    ): Promise<any> {
        if (!file) {
            throw new BadRequestException('File is required');
        }
        return this.fileUploadService.uploadFile(
            file,
            uploadFileDto.description,
            user,
        );
    }

    @Get()
    async findAll() {
        return this.fileUploadService.findAll();
    }

    @Delete(':id')
    @Roles(UserRole.ADMIN)
    @UseGuards(JwtAuthGuard, RolesGuard)
    async remove(@Param('id', ParseUUIDPipe) id: string) {
        await this.fileUploadService.remove(id);
        return {
            message: '文件删除成功',
        };
    }
}
