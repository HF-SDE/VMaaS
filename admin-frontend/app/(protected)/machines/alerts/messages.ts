/** Wording for a failed load of the alert log. */
export function alertsErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "This organization does not have an active subscription."
    case 403:
      return "You do not have access to alerts."
    default:
      // 500, and anything else, such as nginx's own 502/503/504. The backend
      // already logged the cause.
      return "The alerts could not be loaded. Please try again."
  }
}
