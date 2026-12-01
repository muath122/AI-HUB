export function announcementPush(title: string, body: string) {
  const characters = Array.from(body.replace(/\s+/g, ' ').trim());
  const previewLimit = 220;
  const preview = characters.length > previewLimit
    ? characters.slice(0, previewLimit - 1).join('').trimEnd() + '…'
    : characters.join('');
  return { title, body: preview };
}
