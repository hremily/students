import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import  { EnvVars } from './env.validation';
import  { RedisConfig, MailConfig, AuthConfig } from '../../shared/types';

@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<EnvVars, true>) {}

  get nodeEnv(): EnvVars['NODE_ENV'] {
    return this.config.get('NODE_ENV');
  }

  get isProd(): boolean {
    return this.nodeEnv === 'prod';
  }

  get port(): number {
    return this.config.get('PORT');
  }

  get databaseUrl(): string {
    return this.config.get('DATABASE_URL');
  }

  get corsOrigin(): string | undefined {
    return this.config.get('CORS_ORIGIN');
  }

  get mail(): MailConfig {
    return {
      host: this.config.get('MAIL_HOST'),
      port: this.config.get('MAIL_PORT'),
      user: this.config.get('MAIL_USER'),
      pass: this.config.get('MAIL_PASS'),
      from: this.config.get('MAIL_FROM'),
    };
  }

  get redis(): RedisConfig {
    return {
      host: this.config.get('REDIS_HOST'),
      port: this.config.get('REDIS_PORT'),
      ttl: this.config.get('REDIS_TTL'),
      user: this.config.get('REDIS_USERNAME'),
      pass: this.config.get('REDIS_PASSWORD'),
    };
  }

  get auth(): AuthConfig {
    return {
      secret: this.config.get('JWT_SECRET'),
      refreshSecret: this.config.get('JWT_REFRESH_SECRET'),
      secretLife: this.config.get('JWT_SECRET_LIFE_TIME'),
      refreshSecretLife: this.config.get('JWT_REFRESH_LIFE_TIME'),
      sessionCount: this.config.get('MAX_COUNT_SESSIONS'),
    };
  }
}