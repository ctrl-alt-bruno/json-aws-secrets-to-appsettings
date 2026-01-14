"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unflattenJSON = unflattenJSON;
exports.flattenJSON = flattenJSON;
exports.ordenarJSON = ordenarJSON;
function unflattenJSON(flatJson, sep = "__") {
    const nested = {};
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
function flattenJSON(nestedJson, parentKey = "", sep = "__") {
    const items = {};
    for (const k in nestedJson) {
        const v = nestedJson[k];
        const newKey = parentKey ? `${parentKey}${sep}${k}` : k;
        if (typeof v === "object" && v !== null && !Array.isArray(v)) {
            Object.assign(items, flattenJSON(v, newKey, sep));
        }
        else {
            items[newKey] = v;
        }
    }
    return items;
}
function ordenarJSON(obj) {
    if (Array.isArray(obj)) {
        return obj.map(ordenarJSON);
    }
    if (obj !== null && typeof obj === "object") {
        return Object.keys(obj)
            .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
            .reduce((acc, key) => {
            acc[key] = ordenarJSON(obj[key]);
            return acc;
        }, {});
    }
    return obj;
}
//# sourceMappingURL=jsonUtils.js.map