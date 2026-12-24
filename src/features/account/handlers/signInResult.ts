const CANCELLED = "access_denied";

/**
 * A sign-in that did not work comes back as "?error=…#error=…". Remove that
 * before the router reads the address, or it shows "page not found". Returns
 * whether something went wrong; cancelling at Google does not count.
 */
export function takeSignInFailure(): boolean {
  const { pathname, search } = window.location;
  const params = new URLSearchParams(search);
  const error = params.get("error");
  if (!error) return false;

  window.history.replaceState(null, "", pathname);
  if (error === CANCELLED) return false;
  console.error("Sign-in failed:", error, params.get("error_description"));
  return true;
}
