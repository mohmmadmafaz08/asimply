import type { IncomingMessage, ServerResponse } from 'http';

export interface VercelRequest extends IncomingMessage {
  query: Record<string, string | string[] | undefined>;
  cookies: Record<string, string | undefined>;
  body: Record<string, unknown> | undefined;
}

export interface VercelResponse extends ServerResponse {
  status(statusCode: number): VercelResponse;
  json(jsonBody: unknown): VercelResponse;
  send(body: unknown): VercelResponse;
}
