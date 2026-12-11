import { APP_RETURN_ACTIVE } from '../serverless/yandex-agent-router/function/app-return.cjs';

export function getYandexSignupSecret() {
  if (!APP_RETURN_ACTIVE) return null;

  const secretId = process.env.APP_RETURN_LOCKBOX_SECRET_ID;
  const versionId = process.env.APP_RETURN_LOCKBOX_VERSION_ID;
  if (!secretId || !versionId) {
    throw new Error('The active signup form needs APP_RETURN_LOCKBOX_SECRET_ID and APP_RETURN_LOCKBOX_VERSION_ID.');
  }
  return `environment-variable=APP_RETURN_SHEETS_CONFIG,id=${secretId},version-id=${versionId},key=config`;
}
