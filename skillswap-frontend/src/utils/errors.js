// Turns any error (Axios error, thrown Error, unknown) into a message for the screen.
// The Spring Boot API will return errors as JSON with a "message" field.
export function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  )
}
