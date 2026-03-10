export function unflattenJSON(
  flatJson: Record<string, any>,
  sep = "__"
) {
  if (typeof flatJson !== "object" || flatJson === null || Array.isArray(flatJson)) {
    throw new Error("Input must be a plain JSON object.");
  }

  const nested: Record<string, any> = {};

  for (const flatKey of Object.keys(flatJson)) {
    const keys = flatKey.split(sep);
    let d = nested;

    for (const k of keys.slice(0, -1)) {
      if (k in d) {
        if (typeof d[k] !== "object" || d[k] === null || Array.isArray(d[k])) {
          throw new Error(`Key conflict: "${k}" is both a scalar value and a parent key.`);
        }
      } else {
        d[k] = {};
      }
      d = d[k];
    }

    const lastKey = keys[keys.length - 1];
    if (lastKey in d && typeof d[lastKey] === "object" && d[lastKey] !== null) {
      throw new Error(`Key conflict: "${lastKey}" is both a parent key and a scalar value.`);
    }
    d[lastKey] = flatJson[flatKey];
  }

  return convertArrayLikeObjects(nested) as Record<string, any>;
}

function convertArrayLikeObjects(val: any): any {
  if (typeof val !== "object" || val === null || Array.isArray(val)) {
    return val;
  }

  const keys = Object.keys(val);
  const isArrayLike =
    keys.length > 0 &&
    keys.every((k, i) => k === String(i));

  if (isArrayLike) {
    return keys.map(k => convertArrayLikeObjects(val[k]));
  }

  const result: Record<string, any> = {};
  for (const key of keys) {
    result[key] = convertArrayLikeObjects(val[key]);
  }
  return result;
}

export function flattenJSON(
  nestedJson: Record<string, any>,
  parentKey = "",
  sep = "__"
): Record<string, any> {
  if (typeof nestedJson !== "object" || nestedJson === null || Array.isArray(nestedJson)) {
    throw new Error("Input must be a plain JSON object.");
  }

  const items: Record<string, any> = {};
  flattenInto(nestedJson, parentKey, sep, items);
  return items;
}

function flattenInto(val: any, prefix: string, sep: string, items: Record<string, any>) {
  if (Array.isArray(val)) {
    val.forEach((item, i) =>
      flattenInto(item, prefix ? `${prefix}${sep}${i}` : String(i), sep, items)
    );
  } else if (typeof val === "object" && val !== null) {
    for (const [k, v] of Object.entries(val)) {
      flattenInto(v, prefix ? `${prefix}${sep}${k}` : k, sep, items);
    }
  } else {
    items[prefix] = val;
  }
}

export function sortJSON(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(sortJSON);
  }

  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
      .reduce((acc: any, key) => {
        acc[key] = sortJSON(obj[key]);
        return acc;
      }, {});
  }

  return obj;
}
