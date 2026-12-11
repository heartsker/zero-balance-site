export const APP_RETURN_ACTIVE: boolean;
export const APP_RETURN_PATH: string;

export function handleAppReturn(options: {
  method: string;
  contentType: string | null;
  contentLength: string | null;
  readBody: () => Promise<string>;
  rawConfig: string | undefined;
}): Promise<Response>;
