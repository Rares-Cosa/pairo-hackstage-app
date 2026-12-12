/** An error the UI can show as-is: `message` is Romanian (from the api's `ApiError`, or written here). */
export class ApiClientError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export const NETWORK_ERROR = "Nu ne putem conecta la server. Verificați conexiunea și reîncercați.";
export const BAD_RESPONSE_ERROR = "Serverul a trimis un răspuns neașteptat. Reîncercați.";

export function errorMessage(error: unknown): string {
  return error instanceof ApiClientError ? error.message : BAD_RESPONSE_ERROR;
}
