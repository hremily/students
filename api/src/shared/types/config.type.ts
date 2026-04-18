export type MailConfig = {
  host?: string;
  port?: number;
  user?: string;
  pass?: string;
  from?: string;
};

export type RedisConfig = {
  host?: string;
  port?: number;
  ttl?: number;
  user?: string;
  pass?: string;
};

export type AuthConfig = {
  secret?: string;
  refreshSecret?: string;
  secretLife?: string;
  refreshSecretLife?: string;
  sessionCount?: number;
};
