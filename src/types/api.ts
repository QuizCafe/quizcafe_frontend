export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  err?: {
    code?: string;
    detail?: string;
    path?: string;
  }
};
