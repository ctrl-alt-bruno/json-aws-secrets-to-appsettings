export function unflattenJSON(
  flatJson: Record<string, any>,
  sep = "__"
) {
  const nested: Record<string, any> = {};

  for (const flatKey in flatJson) {
    const keys = flatKey.split(sep);
    let d = nested;

    for (const k of keys.slice(0, -1)) {
      if (!(k in d)) {
        d[k] = {};
      }
      d = d[k];
    }

    d[keys[keys.length - 1]] = flatJson[flatKey];
  }

  return nested;
}

export function flattenJSON(
  nestedJson: Record<string, any>,
  parentKey = "",
  sep = "__"
) {
  const items: Record<string, any> = {};

  for (const k in nestedJson) {
    const v = nestedJson[k];
    const newKey = parentKey ? `${parentKey}${sep}${k}` : k;

    if (typeof v === "object" && v !== null && !Array.isArray(v)) {
      Object.assign(items, flattenJSON(v, newKey, sep));
    } else {
      items[newKey] = v;
    }
  }

  return items;
}

export function ordenarJSON(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(ordenarJSON);
  }

  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
      .reduce((acc: any, key) => {
        acc[key] = ordenarJSON(obj[key]);
        return acc;
      }, {});
  }

  return obj;
}
