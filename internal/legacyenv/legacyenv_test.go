package legacyenv

import (
	"os"
	"testing"
)

func TestApplyCopiesLegacyWhenNewUnset(t *testing.T) {
	t.Setenv("ARTEX_LEGACYENV_PROBE", "from-legacy")
	_ = os.Unsetenv("FIELDSTONE_LEGACYENV_PROBE")
	Apply()
	if got := os.Getenv("FIELDSTONE_LEGACYENV_PROBE"); got != "from-legacy" {
		t.Fatalf("FIELDSTONE_LEGACYENV_PROBE=%q, want from-legacy", got)
	}
}

func TestApplyKeepsExplicitNewValue(t *testing.T) {
	t.Setenv("ARTEX_LEGACYENV_PROBE", "from-legacy")
	t.Setenv("FIELDSTONE_LEGACYENV_PROBE", "from-new")
	Apply()
	if got := os.Getenv("FIELDSTONE_LEGACYENV_PROBE"); got != "from-new" {
		t.Fatalf("FIELDSTONE_LEGACYENV_PROBE=%q, want from-new", got)
	}
}

func TestLegacyName(t *testing.T) {
	if got := LegacyName("FIELDSTONE_SECRET_KEY"); got != "ARTEX_SECRET_KEY" {
		t.Fatalf("LegacyName = %q", got)
	}
	if got := LegacyName("POSTGRES_PASSWORD"); got != "" {
		t.Fatalf("LegacyName for unrelated = %q", got)
	}
}
