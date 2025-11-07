export function parseVars(vars: string[]): Record<string, string | number> {
  const filters: Record<string, string | number> = {};

  vars?.forEach((varStr) => {
    const index = varStr.indexOf("-");
    if (index > -1) {
      const key = varStr.substring(0, index);
      const value = varStr.substring(index + 1);
      filters[key] = isNaN(Number(value)) ? value : Number(value);
    }
  });

  return filters;
}

export const createURLStringFromFilters = (
  filters: Record<string, string | number | Date | null>
): string => {
  const formattedParts = Object.entries(filters)
    .filter(([_, value]) => value !== null && value !== undefined)
    .map(([key, value]) => `${key}-${value}`);

  return `/${formattedParts.join("/")}`;
};
