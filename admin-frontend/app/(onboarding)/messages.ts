/** Wording per status, so a stale invitation reads as an explanation rather
 *  than as a generic failure. The invitation may have been settled in another
 *  tab, or revoked, between the page rendering and the button being pressed. */
export function inviteErrorMessage(status: number): string {
  switch (status) {
    case 401:
      return "Your session expired. Please sign in again."
    case 403:
      return "That invitation was sent to a different email address."
    case 404:
      return "That invitation no longer exists."
    case 409:
      return "That invitation has already been used or has expired."
    default:
      return "Something went wrong. Please try again."
  }
}
