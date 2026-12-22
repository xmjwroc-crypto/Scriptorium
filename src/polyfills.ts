// Uzupelnienia dla starszych silnikow WebKit (macOS 11 i starsze Safari < 15.4),
// ktore nie maja nowszych funkcji JavaScript. Ladowane jako pierwsze w main.tsx.
/* eslint-disable @typescript-eslint/no-explicit-any */
function def(proto: any, name: string, fn: any) {
  if (typeof proto[name] !== "function") {
    Object.defineProperty(proto, name, { value: fn, writable: true, configurable: true });
  }
}

function at(this: any, n: number) {
  const len = this.length >>> 0;
  let i = Math.trunc(Number(n)) || 0;
  if (i < 0) i += len;
  return i < 0 || i >= len ? undefined : this[i];
}
def(Array.prototype, "at", at);
def(String.prototype, "at", at);
for (const T of [Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array,
  Int32Array, Uint32Array, Float32Array, Float64Array]) {
  def(T.prototype, "at", at);
}

def(String.prototype, "replaceAll", function (this: string, a: any, b: any) {
  if (a instanceof RegExp) {
    if (!a.global) throw new TypeError("replaceAll must be called with a global RegExp");
    return this.replace(a, b);
  }
  return this.split(String(a)).join(b as string);
});

if (typeof (Object as any).hasOwn !== "function") {
  (Object as any).hasOwn = (o: any, k: PropertyKey) =>
    Object.prototype.hasOwnProperty.call(o, k);
}

def(Array.prototype, "findLast", function (this: any[], f: any, t?: any) {
  for (let i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return this[i];
  return undefined;
});
def(Array.prototype, "findLastIndex", function (this: any[], f: any, t?: any) {
  for (let i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i;
  return -1;
});

export {};
