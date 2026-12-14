/**
 * Escapes closing/opening delimiter tags inside untrusted user data so user
 * inputs cannot break out of the delimited prompt block.
 */
export function formatUserDataBlock(data) {
  const safeJson = JSON.stringify(data, null, 2).replace(/<(\/?)user_data>/gi, '[$1user_data]');
  return `<user_data>\n${safeJson}\n</user_data>`;
}
