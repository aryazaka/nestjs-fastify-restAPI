import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../infra/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RefreshToken, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../infra/redis/redis.service';
import { randomBytes, createHash } from 'crypto';
import { add } from 'date-fns';
import { ProfileDto } from './dto/profile.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisService: RedisService,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: Omit<User, 'passwordHash'>) {
    const tokens = await this._generateTokens(user);

    await this._saveRefreshToken(
      tokens.refresh_token,
      user.id,
      parseInt(this.configService.get('JWT_REFRESH_EXPIRES_IN_DAYS', '7')),
    );

    // Hapus cache profil lama jika ada, untuk memastikan data terbaru saat login berikutnya
    await this.clearUserProfileCache(user.id);

    return {
      ...tokens,
      user: {
        ...user,
      },
    };
  }

  async refreshTokenFromRequest(refreshToken: RefreshTokenDto) {
    const hashedToken = this._hashRefreshToken(refreshToken.refresh_token);

    let dbToken: {
      id: string;
      userId: number;
      hashedToken: string;
      expiresAt: Date;
      isRevoked: boolean;
      createdAt: Date;
      updatedAt: Date;
    };
    const cachedToken = await this.redisService.get(
      `refresh_token:${hashedToken}`,
    );
    if (cachedToken) {
      dbToken = JSON.parse(cachedToken);
      if (dbToken.isRevoked) {
        throw new ForbiddenException('Refresh token has been revoked');
      }
    } else {
      dbToken = await this.prisma.refreshToken.findUnique({
        where: { hashedToken },
      });
    }

    if (!dbToken || dbToken.isRevoked) {
      if (dbToken) {
        await this.prisma.refreshToken.updateMany({
          where: { userId: dbToken.userId },
          data: { isRevoked: true },
        });
      }
      throw new ForbiddenException(
        'Refresh token has been revoked or is invalid',
      );
    }

    if (new Date() > new Date(dbToken.expiresAt)) {
      throw new ForbiddenException('Refresh token has expired');
    }

    return this._refresh(dbToken, hashedToken);
  }

  private async _refresh(dbToken: any, oldHashedToken: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: dbToken.userId },
    });
    if (!user) {
      throw new ForbiddenException('Access Denied');
    }

    await this.prisma.refreshToken.update({
      where: { id: dbToken.id },
      data: { isRevoked: true },
    });
    await this.redisService.del(`refresh_token:${oldHashedToken}`);

    const tokens = await this._generateTokens(user);

    await this._saveRefreshToken(
      tokens.refresh_token,
      user.id,
      parseInt(this.configService.get('JWT_REFRESH_EXPIRES_IN_DAYS', '7')),
    );

    return tokens;
  }

  async logout(userId: number, accessToken?: string) {
    // 1. Revoke access token by adding it to a denylist in Redis
    if (accessToken) {
      const decoded = this.jwtService.decode(accessToken);
      if (decoded && decoded.exp) {
        const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
        if (expiresIn > 0) {
          // Add to denylist with the remaining time as TTL
          await this.redisService.set(
            `revoked_token:${accessToken}`,
            'true',
            expiresIn,
          );
        }
      }
    }

    // 2. Hapus cache profil pengguna
    await this.clearUserProfileCache(userId);

    // 3. Hapus cache refresh token
    const userTokens = await this.prisma.refreshToken.findMany({
      where: { userId, isRevoked: false },
    });
    for (const token of userTokens) {
      await this.redisService.del(`refresh_token:${token.hashedToken}`);
    }

    // 4. Cabut refresh token di database
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
      },
    });

    return { message: 'Logged out successfully' };
  }

  async me(user: any) {
    const cacheKey = `user_profile:${user.userId}`;
    const cacheTTL = 300; // 5 menit

    // 1. Coba ambil dari cache
    const cachedProfile = await this.redisService.get(cacheKey);
    if (cachedProfile) {
      return JSON.parse(cachedProfile);
    }

    // 2. Jika tidak ada, ambil dari DB
    const userData = await this.prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        contactNumber: true,
        imgProfile: true,
        role: true,
      },
    });

    if (!userData) {
      throw new UnauthorizedException('User not found or has been deleted');
    }

    // 3. Simpan ke cache sebelum mengembalikan
    await this.redisService.set(cacheKey, JSON.stringify(userData), cacheTTL);

    return userData;
  }

  async profile(user: any, updateData: ProfileDto) {
    const cacheKey = `user_profile:${user.userId}`;
    const cacheTTL = 300; // 5 menit

    // 1. Update data di database
    const updatedUser = await this.prisma.user.update({
      where: { id: user.userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        contactNumber: true,
        role: true,
        imgProfile: true,
      },
    });

    // 2. Hapus cache profil lama
    await this.redisService.del(cacheKey);

    // 3. Simpan profil yang baru di cache
    await this.redisService.set(
      cacheKey,
      JSON.stringify(updatedUser),
      cacheTTL,
    );

    return updatedUser;
  }

  // Fungsi publik untuk invalidasi cache dari service lain (misal: UserService)
  async clearUserProfileCache(userId: number) {
    const cacheKey = `user_profile:${userId}`;
    await this.redisService.del(cacheKey);
  }

  private async _generateTokens(user: Omit<User, 'passwordHash'>) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      companyId: user.companyId,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: `${this.configService.get('JWT_EXPIRES_IN_MINUTES', '15')}m`,
    });

    const refreshToken = randomBytes(32).toString('hex');

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  private _hashRefreshToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async _saveRefreshToken(
    token: string,
    userId: number,
    expiresInDays: number,
  ) {
    const hashedToken = this._hashRefreshToken(token);
    const expiresAt = add(new Date(), { days: expiresInDays });

    const savedToken = await this.prisma.refreshToken.create({
      data: {
        hashedToken,
        userId,
        expiresAt,
      },
    });

    await this.redisService.set(
      `refresh_token:${hashedToken}`,
      JSON.stringify(savedToken),
      expiresInDays * 24 * 60 * 60,
    );
  }
}

