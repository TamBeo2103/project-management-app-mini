import { Controller, Post, Body, UseGuards, Request, Res, Get, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import type { Response } from 'express';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    async register(@Body() body: any, @Res() res: Response) {
        // Basic validation here or use DTOs with ValidationPipe
        const { email, password, name } = body;
        const { accessToken } = await this.authService.register(email, password, name);

        // Set cookie
        res.setHeader('Set-Cookie', this.authService.getCookieWithJwtToken(accessToken));
        return res.status(HttpStatus.CREATED).json({ success: true });
    }

    @UseGuards(AuthGuard('local'))
    @Post('login')
    async login(@Request() req: any, @Res() res: Response) {
        const { accessToken } = await this.authService.login(req.user);
        res.setHeader('Set-Cookie', this.authService.getCookieWithJwtToken(accessToken));
        return res.status(HttpStatus.OK).json({ success: true, user: req.user });
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('logout')
    async logout(@Request() req: any, @Res() res: Response) {
        res.setHeader('Set-Cookie', this.authService.getCookieForLogOut());
        return res.status(HttpStatus.OK).json({ success: true });
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('me')
    getProfile(@Request() req: any) {
        return { success: true, user: req.user };
    }
}
