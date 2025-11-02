import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret', // ganti di .env nanti
      signOptions: { expiresIn: '1d' },
    }),
    UsersModule, // kalau kita butuh cek user
  ],
  controllers: [AuthController],
  providers: [AuthService]
})
export class AuthModule { }
