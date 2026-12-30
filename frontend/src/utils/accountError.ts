// Only messages written for the account UI can cross this boundary.
export class AccountError extends Error {}

export function accountMessage(error: unknown, fallback: string) {
  return error instanceof AccountError ? error.message : fallback;
}
