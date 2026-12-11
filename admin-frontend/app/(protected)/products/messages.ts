export function productsErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "This organization does not have an active subscription."
    case 403:
      return "You do not have access to products."
    case 404:
      return "That product no longer exists."
    case 400:
      return "That request could not be read. Reload the page and try again."
    case 409:
      return "That product is in use and cannot be changed."
    default:
      // 500, and anything else, such as nginx's own 502/503/504: an unlisted
      // status must not crash the page. The backend already logged the cause.
      return "An unexpected error occurred. Please try again."
  }
}

/**
 * Wording for a write, where the same status means something else than it
 * does on a read — a 403 here is a missing write permission, not missing access
 * to the section, and 409 only ever comes back from a blocked delete.
 */
export function productWriteErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 402:
      return "This organization does not have an active subscription."
    case 403:
      return "You do not have permission to change products."
    case 404:
      return "That product no longer exists."
    case 409:
      return "That product is in a slot or has sales, so it cannot be deleted. Archive it instead."
    case 400:
      return "Check the fields and try again."
    default:
      // 500, and anything else, such as nginx's own 502/503/504: an unlisted
      // status must not crash the page. The backend already logged the cause.
      return "An unexpected error occurred. Please try again."
  }
}
