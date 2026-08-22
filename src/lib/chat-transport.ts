// Authenticated chat transport.
// Cookies are automatically sent and parsed by middleware,
// so we don't need to manually attach tokens to the requests.
import { DefaultChatTransport } from "ai";

export function createAuthenticatedTransport(options: {
  api: string;
  body?: Record<string, unknown>;
}): DefaultChatTransport<any> {
  return new DefaultChatTransport<any>({
    ...options,
  });
}
