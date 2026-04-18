export type AccessTokenPayload = {
  user_id: string;
  email?: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken?: string;
};
