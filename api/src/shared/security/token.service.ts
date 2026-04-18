import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { AccessTokenPayload, TokenPair } from './token.types';

@Injectable()
export class TokenService {
  private readonly accessSecret = process.env.JWT_SECRET as string;
  private readonly refreshSecret = process.env.JWT_REFRESH_SECRET as string;

  generateAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, this.accessSecret, {
      expiresIn: '15m',
    });
  }

  generateRefreshToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, this.refreshSecret, {
      expiresIn: '7d',
    });
  }

  generateTokenPair(payload: AccessTokenPayload): TokenPair {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, this.accessSecret) as AccessTokenPayload;
  }

  verifyRefreshToken(token: string): AccessTokenPayload {
    return jwt.verify(token, this.refreshSecret) as AccessTokenPayload;
  }
}
