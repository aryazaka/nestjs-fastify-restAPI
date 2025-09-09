import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../../infra/redis/redis.service'; // Path adjusted
import { Request } from 'express';

@Injectable()
export class JwtFlexibleStrategy extends PassportStrategy(
  Strategy,
  'jwt-flexible',
) {
  constructor(
    private configService: ConfigService,
    private redisService: RedisService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: true, // Allow expired tokens
      secretOrKey: jwtSecret,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: any) {
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);

    // Still check if the token has been manually revoked (is in the denylist)
    if (token) {
      const isRevoked = await this.redisService.get(`revoked_token:${token}`);
      if (isRevoked) {
        // If it's in the denylist, it's definitely unauthorized.
        throw new UnauthorizedException('Token has been revoked');
      }
    }

    // For a validly signed token (even if expired), return the payload
    // so the logout logic can proceed.
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      companyId: payload.companyId,
      employeeId: payload.employeeId,
    };
  }
}
