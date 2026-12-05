export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  title: string;
  notifyOnFail: boolean;
  role: AppRole;
  permissions: string[];
};

export type PageQuery = Record<string, string | string[] | undefined>;
