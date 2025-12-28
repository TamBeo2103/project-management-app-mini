import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) { }

    async validateUser(email: string, pass: string): Promise<User | null> {
        const user = await this.usersService.findOne(email);
        if (user && (await bcrypt.compare(pass, user.passwordHash))) {
            const { passwordHash, ...result } = user;
            return user; // Return full user, sanitization usually happens fast
        }
        return null;
    }

    async login(user: User) {
        const payload = { email: user.email, sub: user.id, role: 'USER' }; // Add role logic later
        const token = this.jwtService.sign(payload);

        return {
            accessToken: token,
        };
    }

    async register(email: string, password: string, name: string) {
        const existingUser = await this.usersService.findOne(email);
        if (existingUser) {
            throw new BadRequestException('User already exists');
        }

        const salt = await bcrypt.genSalt();
        const passwordHash = await bcrypt.hash(password, salt);

        const user = await this.usersService.create({
            email,
            passwordHash,
            name,
        });

        return this.login(user);
    }

    getCookieWithJwtToken(token: string) {
        return `Authentication=${token}; HttpOnly; Path=/; Max-Age=${this.configService.get('JWT_EXPIRATION_SECONDS') || 900}`;
    }

    getCookieForLogOut() {
        return `Authentication=; HttpOnly; Path=/; Max-Age=0`;
    }
}
