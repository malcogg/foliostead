/** Blob uploads stay off until the server token is set. The value is never logged. */
export function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}
