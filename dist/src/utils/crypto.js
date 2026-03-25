import crypto from "node:crypto";
export function sha256Hex(input) {
    return crypto.createHash("sha256").update(input).digest("hex");
}
export function randomId(prefix) {
    const id = crypto.randomUUID();
    return prefix ? `${prefix}_${id}` : id;
}
export function stableStringify(value) {
    return JSON.stringify(sortDeep(value));
}
function sortDeep(value) {
    if (Array.isArray(value)) {
        return value.map(sortDeep);
    }
    if (value && typeof value === "object") {
        return Object.keys(value)
            .sort()
            .reduce((acc, key) => {
            acc[key] = sortDeep(value[key]);
            return acc;
        }, {});
    }
    return value;
}
//# sourceMappingURL=crypto.js.map