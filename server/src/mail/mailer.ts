//  server/src/mail/mailer.ts
export abstract class Mailer {
  abstract sendOtp(email: string, code: string): Promise<void>;
}
