package config

import "github.com/Autumn-27/fieldstone/internal/legacyenv"

func init() { AliasLegacyEnv() }

// AliasLegacyEnv copies ARTEX_* variables onto FIELDSTONE_* when the new name
// is unset. Called from package init and from test helpers that read the DSN
// after the process has already started.
func AliasLegacyEnv() { legacyenv.Apply() }
