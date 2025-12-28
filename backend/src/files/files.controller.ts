import { Controller, Post, UseInterceptors, UploadedFile, ParseFilePipeBuilder, HttpStatus, UseGuards, Request, Body, Param, Get, StreamableFile, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { createReadStream } from 'fs';
import type { Response } from 'express';

@Controller('files')
export class FilesController {
    constructor(private prisma: PrismaService) { }

    @Post('upload')
    @UseGuards(AuthGuard('jwt'))
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads',
            filename: (req, file, cb) => {
                const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
                cb(null, `${randomName}${extname(file.originalname)}`);
            },
        }),
        limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    }))
    async uploadFile(@UploadedFile() file: Express.Multer.File, @Body('taskId') taskId: string, @Request() req: any) {
        if (!file) return { success: false };

        // Save to DB
        const attachment = await this.prisma.attachment.create({
            data: {
                taskId,
                fileName: file.originalname,
                fileUrl: `/uploads/${file.filename}`,
                fileSize: file.size,
                mimeType: file.mimetype,
            }
        });

        return { success: true, data: attachment };
    }
}
