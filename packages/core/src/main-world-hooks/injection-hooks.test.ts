/**
 * Injection Hooks のテスト
 *
 * WebAssembly.compile フックが引数をそのまま元の関数へ渡すことを検証。
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { initInjectionHooks } from "./injection-hooks.js";

describe("WebAssembly.compile hook", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("forwards bytes and compile options, and reports large binaries", async () => {
    const compiled = {} as WebAssembly.Module;
    const originalCompile = vi.fn().mockResolvedValue(compiled);
    vi.stubGlobal("Element", class {});
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("location", { href: "https://example.com/" });
    vi.stubGlobal("WebAssembly", { compile: originalCompile });
    const emit = vi.fn();
    initInjectionHooks(emit);

    const bytes = new Uint8Array(1024 * 1024 + 1);
    const options = { builtins: ["js-string"] };
    await expect(WebAssembly.compile(bytes, options)).resolves.toBe(compiled);

    expect(originalCompile).toHaveBeenCalledWith(bytes, options);
    expect(emit).toHaveBeenCalledWith(
      "__WASM_EXECUTION_DETECTED__",
      expect.objectContaining({ method: "compile", byteLength: bytes.byteLength }),
    );
  });
});
