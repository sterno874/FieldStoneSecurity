// Package legacyenv copies ARTEX_* environment variables onto the matching
// FIELDSTONE_* names when the new name is unset. Existing .env files and
// process environments keep working after the product rename.
package legacyenv

import (
	"os"
	"strings"
)

const (
	legacyPrefix = "ARTEX_"
	prefix       = "FIELDSTONE_"
)

func init() { Apply() }

// Apply copies each ARTEX_* value to FIELDSTONE_* when the new name is unset.
// An explicit empty FIELDSTONE_* value is left unchanged.
func Apply() {
	for _, kv := range os.Environ() {
		name, value, ok := strings.Cut(kv, "=")
		if !ok || !strings.HasPrefix(name, legacyPrefix) {
			continue
		}
		next := prefix + strings.TrimPrefix(name, legacyPrefix)
		if _, exists := os.LookupEnv(next); exists {
			continue
		}
		_ = os.Setenv(next, value)
	}
}

// LegacyName returns the ARTEX_* counterpart of a FIELDSTONE_* name.
func LegacyName(name string) string {
	if strings.HasPrefix(name, prefix) {
		return legacyPrefix + strings.TrimPrefix(name, prefix)
	}
	return ""
}
