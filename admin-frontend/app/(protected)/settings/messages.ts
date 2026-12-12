export function settingsErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "The organization has no active subscription, so its settings cannot be shown."
    case 403:
      return "You do not have access to the organization's settings."
    case 404:
      return "That organization no longer exists."
    case 400:
      return "That request could not be read. Reload the page and try again."
    case 500:
      // The backend already logged the cause; the page only needs something to show.
      return "An unexpected error occurred. Please try again."
    default:
      throw new Error(`Unexpected error - status: ${status}`)
  }
}

/**
 * Wording for a write, where a 403 is the missing `tenant:manage` rather than
 * missing access to the page: among the default roles only the owner holds it.
 */
export function settingsWriteErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "The organization has no active subscription, so its settings cannot be changed."
    case 403:
      return "Only the organization's owner can change its settings."
    case 404:
      return "That organization no longer exists."
    case 400:
      return "Check the setting and try again."
    case 500:
      return "An unexpected error occurred. Please try again."
    default:
      throw new Error(`Unexpected error - status: ${status}`)
  }
}
