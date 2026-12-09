/** Sustituye marcas {clave} de un texto de `data/` por sus valores. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** Elige la forma singular o plural de un texto según la cantidad. */
export function plural(count: number, forms: { uno: string; varios: string }): string {
  return fill(count === 1 ? forms.uno : forms.varios, { n: count });
}
