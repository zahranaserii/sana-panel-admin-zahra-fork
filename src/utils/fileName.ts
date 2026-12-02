/** Keep the final suffix, including its dot and original case. */
export const fileExtension = (name: string) => {
  const dot = name.lastIndexOf('.');
  return dot > 0 && dot < name.length - 1 ? name.slice(dot) : '';
};

export const displayFileName = (name: string) => {
  const extension = fileExtension(name);
  const stem = Array.from(name.slice(0, name.length - extension.length));
  return stem.length > 10 ? stem.slice(0, 10).join('') + '…' + extension : name;
};
