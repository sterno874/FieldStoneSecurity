package sandbox

import (
	"os"
	"testing"

	"gopkg.in/yaml.v3"
)

func TestComposeDockerMemoryObserveEnv(t *testing.T) {
	for _, file := range []string{"docker-compose.yml", "docker-compose.ghcr.yml", "docker-compose.sandbox.yml"} {
		t.Run(file, func(t *testing.T) {
			raw, err := os.ReadFile("../" + file)
			if err != nil {
				t.Fatal(err)
			}
			var project struct {
				Services map[string]struct {
					Environment map[string]string `yaml:"environment"`
				}
			}
			if err := yaml.Unmarshal(raw, &project); err != nil {
				t.Fatal(err)
			}
			if got := project.Services["fieldstone-runner"].Environment[EnvDockerMemoryObserve]; got != "${FIELDSTONE_DOCKER_MEMORY_OBSERVE:-${ARTEX_DOCKER_MEMORY_OBSERVE:-false}}" {
				t.Errorf("fieldstone-runner %s = %q", EnvDockerMemoryObserve, got)
			}
			for name, svc := range project.Services {
				if name == "fieldstone-runner" {
					continue
				}
				if _, present := svc.Environment[EnvDockerMemoryObserve]; present {
					t.Errorf("service %s unexpectedly receives %s", name, EnvDockerMemoryObserve)
				}
			}
		})
	}
}
