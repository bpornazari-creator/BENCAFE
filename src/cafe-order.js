export function prepareDraft(lines, note) {
  if (!lines.length) return null;
  const items = lines.map(({ id, name, price, quantity }) => ({ id, name, price, quantity }));
  return {
    items,
    note: note.trim(),
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };
}
