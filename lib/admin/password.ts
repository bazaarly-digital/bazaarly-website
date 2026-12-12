/** Problem with a new admin password, or null if it is fine. */
export function passwordProblem(pw: string, again: string): string | null {
  if (pw.length < 10) return 'Use at least 10 characters.'
  if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) return 'Use both letters and numbers.'
  if (pw !== again) return 'The two passwords do not match.'
  return null
}
