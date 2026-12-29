package server

import (
	"net/http/httptest"
	"strings"
	"testing"

	"golang.org/x/crypto/bcrypt"
)

func TestLoginAcceptsLegacyBreakGlassUsername(t *testing.T) {
	hash, err := bcrypt.GenerateFromPassword([]byte(oldPassword), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	store := newMemSessions()
	store.users["fieldstone"].PasswordHash = string(hash)
	s := &Server{jwtKey: []byte("0123456789abcdef0123456789abcdef"), loginLimit: newLoginLimiter(newFakeClock().now), pwdLimit: newLoginLimiter(newFakeClock().now), sessions: store}

	for _, name := range []string{"FIELDSTONE", "ARTEX", "artex"} {
		body := `{"username":"` + name + `","password":"` + oldPassword + `"}`
		r := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader(body))
		r.RemoteAddr = "192.0.2.10:1234"
		w := httptest.NewRecorder()
		s.login(w, r)
		if w.Code != 200 {
			t.Fatalf("login as %s: status %d body %s", name, w.Code, w.Body.String())
		}
	}
}
