import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      sessionVersion?: number;
      name?: string | null;
      email?: string | null;
    };
  }
  interface User {
    sessionVersion: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    sessionVersion?: number;
  }
}
