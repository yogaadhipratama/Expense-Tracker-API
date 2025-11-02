import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private jwtService: JwtService,) { }

    async register(dto: { email: string; password: string; name?: string }) {
        const { email, password, name } = dto;

        //cek email sudah ada atau belum

        const existing = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existing) {
            throw new BadRequestException('Email already registered')
        }

        //hash password
        const hashed = await bcrypt.hash(password, 10)

        const user = await this.prisma.user.create({
            data: {
                email,
                password: hashed,
                name: name ?? '',
            },
        });

        //generate token langsung setelah register
        const token = await this.signToken(user.id, user.email);

        return {
            message: 'Registerd succesfully',
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
        };
    }

    async login(dto: { email: string; password: string }) {
        const { email, password } = dto;

        const user = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid Credentials')
        }

        const token = await this.signToken(user.id, user.email);

        return {
            messsage: 'Login success',
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            }
        }
    }

    private async signToken(userId: string, email: string): Promise<string> {
        const payload = {
            sub: userId,
            email,
        };

        return this.jwtService.signAsync(payload);
    }

}

