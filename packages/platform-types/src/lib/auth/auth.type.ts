export type RequestOtpResponse = {
  message: string;
  success: boolean;
};

export type VerifyOtpResponse = { token: string; userId: string };
