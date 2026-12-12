// Plain text is shown as it is, ending in exactly one newline.
export function text(content) {
  return content.endsWith('\n') ? content : `${content}\n`;
}
