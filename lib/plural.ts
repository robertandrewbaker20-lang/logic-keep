function pluralNoun(singular: string): string {
  if (/[^aeiou]y$/i.test(singular)) return `${singular.slice(0, -1)}ies`;
  return `${singular}s`;
}

export function pluralize(count: number, singular: string): string {
  const noun = count === 1 ? singular : pluralNoun(singular);
  return `${count} ${noun}`;
}
