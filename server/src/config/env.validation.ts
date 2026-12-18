//  src/config/env.validation.ts
import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  OTP_SECRET: Joi.string().min(32).required(),
  JWT_SECRET: Joi.string().min(32).required(),
  GEMINI_API_KEY: Joi.string().allow('').optional(),
  GEMINI_MODEL: Joi.string().default('gemini-3.5-flash-lite'),
  MAX_ROOMS_PER_USER: Joi.number().integer().min(1).default(5),
  AI_DAILY_LIMIT: Joi.number().integer().min(0).default(500),
  MAIL_DRIVER: Joi.string().valid('console', 'resend').default('console'),
  RESEND_API_KEY: Joi.string().allow('').optional(),
  MAIL_FROM: Joi.string().default('Ország-város <noreply@orszagvaros.feketebela.hu>'),
  MAIL_REPLY_TO: Joi.string().email().optional(),
});
