export function sitesErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "This organization does not have an active subscription."
    case 403:
      return "You do not have access to sites."
    case 404:
      return "That site no longer exists."
    case 400:
      return "That request could not be read. Reload the page and try again."
    case 409:
      return "That site is in use and cannot be changed."
    default:
      // 500, and anything else, such as nginx's own 502/503/504: an unlisted
      // status must not crash the page. The backend already logged the cause.
      return "An unexpected error occurred. Please try again."
  }
}

/**
 * Wording for a write, where the same status means something else than it does
 * on a read — a 403 here is a missing write permission, not missing access to
 * the section, and 409 only ever comes back from a blocked delete.
 *
 * Sites have no archive to fall back on the way products do, so the 409 has to
 * tell the user what to do instead: move the machines off the site first.
 */
export function siteWriteErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "This organization does not have an active subscription."
    case 403:
      return "You do not have permission to change sites."
    case 404:
      return "That site no longer exists."
    case 409:
      return "That site still has machines and cannot be deleted. Move them to another site first."
    case 400:
      return "Check the fields and try again."
    default:
      // 500, and anything else, such as nginx's own 502/503/504: an unlisted
      // status must not crash the page. The backend already logged the cause.
      return "An unexpected error occurred. Please try again."
  }
}
