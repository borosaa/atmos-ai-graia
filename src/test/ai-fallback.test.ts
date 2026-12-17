import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const GROQ = "https://api.groq.com/openai/v1/chat/completions";
const OPENAI = "https://api.openai.com/v1/chat/completions";

function completion(content: string) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
}

type Reply = () => Response | Promise<Response>;

function mockProviders(groq: Reply, openai: Reply = () => completion('{"from":"openai"}')) {
  const fetchMock = vi.fn(async (url: URL | string) => (String(url) === GROQ ? groq() : openai()));
  vi.stubGlobal("fetch", fetchMock);
  const calls = (target: string) =>
    fetchMock.mock.calls.filter(([url]) => String(url) === target).length;
  return { groqCalls: () => calls(GROQ), openaiCalls: () => calls(OPENAI) };
}

async function load() {
  vi.resetModules();
  return import("@/lib/weather.server");
}

describe("Groq with optional OpenAI fallback", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "groq-test");
    vi.stubEnv("OPENAI_API_KEY", "openai-test");
    vi.stubEnv("OPENAI_FALLBACK_MAX_PER_HOUR", "");
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("uses Groq and never calls OpenAI when Groq succeeds", async () => {
    const providers = mockProviders(() => completion('{"from":"groq"}'));
    const { requestAiJson } = await load();
    const result = await requestAiJson("recommendations", "system", {});
    expect(result).toEqual({ data: { from: "groq" }, provider: "groq" });
    expect(providers.openaiCalls()).toBe(0);
  });

  it("falls back to OpenAI on a Groq rate limit and respects Retry-After", async () => {
    const providers = mockProviders(
      () => new Response("{}", { status: 429, headers: { "retry-after": "120" } }),
    );
    const { requestAiJson } = await load();
    const first = await requestAiJson("recommendations", "system", {});
    expect(first).toEqual({ data: { from: "openai" }, provider: "openai" });
    const second = await requestAiJson("side-quest", "system", {});
    expect(second.provider).toBe("openai");
    expect(providers.groqCalls()).toBe(1);
    expect(providers.openaiCalls()).toBe(2);
  });

  it.each([
    ["a temporary server error", () => new Response("{}", { status: 503 })],
    [
      "a network error or timeout",
      () => {
        throw new TypeError("fetch failed");
      },
    ],
  ])("falls back to OpenAI on %s", async (_label, groq) => {
    mockProviders(groq);
    const { requestAiJson } = await load();
    await expect(requestAiJson("recommendations", "system", {})).resolves.toMatchObject({
      provider: "openai",
    });
  });

  it("does not fall back when Groq rejects the API key", async () => {
    const providers = mockProviders(() => new Response("{}", { status: 401 }));
    const { requestAiJson } = await load();
    await expect(requestAiJson("recommendations", "system", {})).rejects.toThrow("API key");
    expect(providers.openaiCalls()).toBe(0);
  });

  it("reports the Groq rate limit when OpenAI credentials are missing", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    const providers = mockProviders(() => new Response("{}", { status: 429 }));
    const { requestAiJson } = await load();
    await expect(requestAiJson("recommendations", "system", {})).rejects.toThrow("request limit");
    expect(providers.openaiCalls()).toBe(0);
  });

  it("rejects an invalid Groq response without spending an OpenAI request", async () => {
    const providers = mockProviders(() => completion("not json"));
    const { requestAiJson } = await load();
    await expect(requestAiJson("recommendations", "system", {})).rejects.toThrow("malformed JSON");
    expect(providers.openaiCalls()).toBe(0);
  });

  it("surfaces a provider error when both providers fail", async () => {
    const providers = mockProviders(
      () => new Response("{}", { status: 429 }),
      () => new Response("{}", { status: 500 }),
    );
    const { requestAiJson, ProviderError } = await load();
    const failure = requestAiJson("recommendations", "system", {}, 0.65, "hr");
    await expect(failure).rejects.toBeInstanceOf(ProviderError);
    await expect(failure).rejects.toThrow("Dosegnuto je ograničenje broja zahtjeva");
    expect(providers.openaiCalls()).toBe(1);
  });

  it("stops calling OpenAI once the hourly fallback limit is reached", async () => {
    vi.stubEnv("OPENAI_FALLBACK_MAX_PER_HOUR", "1");
    const providers = mockProviders(() => new Response("{}", { status: 503 }));
    const { requestAiJson } = await load();
    await expect(requestAiJson("recommendations", "system", {})).resolves.toMatchObject({
      provider: "openai",
    });
    await expect(requestAiJson("recommendations", "system", {})).rejects.toThrow(
      "temporarily unavailable",
    );
    expect(providers.openaiCalls()).toBe(1);
  });
});
