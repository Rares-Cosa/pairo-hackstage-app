/** Throw these from services/routes; the error middleware turns them into JSON responses. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string = 'error',
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
  }

  static badRequest(message: string, details?: unknown) {
    return new HttpError(400, message, 'bad_request', details);
  }
  static unauthorized(message = 'Not signed in') {
    return new HttpError(401, message, 'unauthorized');
  }
  static notFound(message = 'Not found') {
    return new HttpError(404, message, 'not_found');
  }
  static conflict(message: string, code = 'conflict') {
    return new HttpError(409, message, code);
  }
  static notConfigured(service: string) {
    return new HttpError(503, `${service} is not configured on the server (see server/.env.example)`, 'not_configured');
  }
}
