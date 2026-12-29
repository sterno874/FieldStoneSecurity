package agent

import "testing"

func TestFromEnvGeminiUsesGoogleKeyAndPinnedEndpoint(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "gemini")
	t.Setenv("GOOGLE_API_KEY", "synthetic-google-key")
	t.Setenv("OPENAI_API_KEY", "sk-openai-must-not-be-used")
	t.Setenv("ANTHROPIC_API_KEY", "sk-ant-must-not-be-used")
	t.Setenv("ARTEX_LLM_MODEL", "")
	t.Setenv("GEMINI_MODEL", "")
	t.Setenv("ARTEX_LLM_BASE_URL", "")

	c, ok := FromEnv()
	if !ok {
		t.Fatal("FromEnv returned ok=false")
	}
	if c.Format != FormatGemini || c.Provider() != "gemini" {
		t.Fatalf("format=%v provider=%q, want gemini", c.Format, c.Provider())
	}
	if c.APIKey != "synthetic-google-key" {
		t.Fatal("gemini provider did not use GOOGLE_API_KEY")
	}
	if c.Model != defaultGeminiModel {
		t.Fatalf("model=%q, want %q", c.Model, defaultGeminiModel)
	}
	if c.BaseURL != DefaultGeminiBaseURL {
		t.Fatalf("base URL=%q, want %q", c.BaseURL, DefaultGeminiBaseURL)
	}
}

func TestFromEnvGoogleKeyAloneSelectsGemini(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "")
	t.Setenv("ANTHROPIC_API_KEY", "")
	t.Setenv("OPENAI_API_KEY", "")
	t.Setenv("GOOGLE_API_KEY", "synthetic-google-key")
	t.Setenv("ARTEX_LLM_MODEL", "")
	t.Setenv("GEMINI_MODEL", "")
	t.Setenv("ARTEX_LLM_BASE_URL", "")

	c, ok := FromEnv()
	if !ok || c.Provider() != "gemini" || c.Model != defaultGeminiModel || c.APIKey != "synthetic-google-key" {
		t.Fatalf("GOOGLE_API_KEY alone did not select Gemini: ok=%v provider=%q model=%q", ok, c.Provider(), c.Model)
	}
}

func TestFromEnvGeminiDoesNotInheritOtherProviderKeys(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "Gemini")
	t.Setenv("GOOGLE_API_KEY", "")
	t.Setenv("OPENAI_API_KEY", "sk-openai")
	t.Setenv("ANTHROPIC_API_KEY", "sk-ant")
	t.Setenv("ARTEX_LLM_BASE_URL", "")
	if _, ok := FromEnv(); ok {
		t.Fatal("gemini inherited an OpenAI or Anthropic key")
	}
}

func TestFromEnvOpenAIDoesNotUseGoogleKey(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "openai")
	t.Setenv("OPENAI_API_KEY", "")
	t.Setenv("GOOGLE_API_KEY", "synthetic-google-key")
	t.Setenv("ANTHROPIC_API_KEY", "")
	t.Setenv("ARTEX_LLM_BASE_URL", "")
	if _, ok := FromEnv(); ok {
		t.Fatal("openai provider used GOOGLE_API_KEY")
	}
}

func TestFromEnvAnthropicDoesNotUseGoogleKey(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "anthropic")
	t.Setenv("ANTHROPIC_API_KEY", "")
	t.Setenv("GOOGLE_API_KEY", "synthetic-google-key")
	t.Setenv("OPENAI_API_KEY", "")
	t.Setenv("ARTEX_LLM_BASE_URL", "")
	if _, ok := FromEnv(); ok {
		t.Fatal("anthropic provider used GOOGLE_API_KEY")
	}
}

func TestFromEnvGeminiRejectsForeignBaseURL(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "gemini")
	t.Setenv("GOOGLE_API_KEY", "synthetic-google-key")
	t.Setenv("ARTEX_LLM_MODEL", "")
	t.Setenv("GEMINI_MODEL", "")
	for _, base := range []string{
		"https://api.openai.com/v1",
		"https://api.anthropic.com",
		"https://gateway.example.com/v1",
	} {
		t.Setenv("ARTEX_LLM_BASE_URL", base)
		if _, ok := FromEnv(); ok {
			t.Fatalf("gemini accepted foreign base URL %q", base)
		}
	}
}

func TestFromEnvGeminiModelOverride(t *testing.T) {
	t.Setenv("ARTEX_LLM_PROVIDER", "gemini")
	t.Setenv("GOOGLE_API_KEY", "synthetic-google-key")
	t.Setenv("ARTEX_LLM_BASE_URL", DefaultGeminiBaseURL+"/chat/completions")
	t.Setenv("ARTEX_LLM_MODEL", "")
	t.Setenv("GEMINI_MODEL", "gemini-3.8-flash")
	c, ok := FromEnv()
	if !ok || c.Model != "gemini-3.8-flash" || c.BaseURL != DefaultGeminiBaseURL {
		t.Fatalf("GEMINI_MODEL override failed: ok=%v model=%q base=%q", ok, c.Model, c.BaseURL)
	}

	t.Setenv("ARTEX_LLM_MODEL", "gemini-custom")
	c, ok = FromEnv()
	if !ok || c.Model != "gemini-custom" {
		t.Fatalf("ARTEX_LLM_MODEL should win over GEMINI_MODEL: ok=%v model=%q", ok, c.Model)
	}
}

func TestConfigFromGeminiPinsEndpoint(t *testing.T) {
	c := ConfigFrom("gemini", "", "https://api.openai.com/v1", "synthetic-google-key", "")
	if c.Format != FormatGemini || c.BaseURL != DefaultGeminiBaseURL || c.Model != defaultGeminiModel {
		t.Fatalf("ConfigFrom gemini = format=%v base=%q model=%q", c.Format, c.BaseURL, c.Model)
	}
}

func TestNewProviderGeminiRejectsForeignEndpoint(t *testing.T) {
	c := Config{
		Format:  FormatGemini,
		BaseURL: "https://api.openai.com/v1",
		APIKey:  "synthetic-google-key",
		Model:   defaultGeminiModel,
		Stream:  true,
	}
	if _, err := c.NewProvider(); err == nil {
		t.Fatal("NewProvider sent a Gemini config to a foreign endpoint")
	}
}

func TestNewProviderGeminiAcceptsOfficialEndpoint(t *testing.T) {
	c := ConfigFrom("gemini", "", "", "synthetic-google-key", "")
	p, err := c.NewProvider()
	if err != nil {
		t.Fatal(err)
	}
	if p == nil {
		t.Fatal("NewProvider returned a nil provider")
	}
	if c.Format != FormatGemini {
		t.Fatalf("ConfigFrom format=%v", c.Format)
	}
}
