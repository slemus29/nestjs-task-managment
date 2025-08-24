import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { DataSource } from 'typeorm';
import { User } from './user.entity';
import { UserRepository } from './users.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.stategy';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [    
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt'}),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
        expiresIn: 3600,
      }
      })
    }),
    TypeOrmModule.forFeature([User])
  ],
  providers: [
    AuthService,
    JwtStrategy,
    {
          provide: UserRepository,
          useFactory: (dataSource: DataSource) => {
            const base = dataSource.getRepository(User);
            Object.setPrototypeOf(base, UserRepository.prototype);
            return base as UserRepository;
          },
          inject: [DataSource],
        },
  ],
  controllers: [AuthController],
  exports: [UserRepository, JwtStrategy, PassportModule],
})
export class AuthModule {}
