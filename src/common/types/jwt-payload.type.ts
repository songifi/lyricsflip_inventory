export type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  companyId?: string | null;
  roles?: string[];
};
