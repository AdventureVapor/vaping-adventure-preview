# MVA Community – Sitzungsbindung 0.2

**Stand 20.12.2026 · ausschließlich MVA Migration Test.** Die echte Nachrichtenfunktion in der veröffentlichten Preview bleibt ausgeschaltet. Die gemeinsame produktive Datenbank und die bisherige Tagebuch-Speicherlogik wurden nicht verändert.

## Änderung

Die zuvor beobachtete Lücke (HTTP 200 beim Community-RPC mit einem alten, noch nicht abgelaufenen Token unmittelbar nach einem echten Supabase-Logout) wird im privaten Community-Dispatcher behoben. Migration: [20261220182055_mva_community_active_session.sql](../supabase/community-drafts/20261220182055_mva_community_active_session.sql). Im Testprojekt angewendet, außerhalb der automatisch erkannten produktiven Migrationen. Erst nach Freigabe mit der Basis-Migration anwenden.

- `auth.uid()` muss zu einem verifizierten, nicht anonymen und nicht gesperrten Benutzer gehören.
- Das signierte Token-Claim `session_id` muss eine gültige UUID sein und zu einer noch vorhandenen Sitzung **desselben** Benutzers in `auth.sessions` gehören.
- Ist `not_after` angegeben, darf die Sitzung nicht abgelaufen sein. Fehlendes, fehlerhaftes, fremdes oder widerrufenes Claim wird einheitlich mit `MVA_AUTH_REQUIRED` (SQLSTATE 42501) abgelehnt.
- Der Check steht vor jeder Nutzeraktion, einschließlich direktem Aufruf des privaten Dispatchers. Keine Identitätsübernahme aus Nutzereingaben, keine Änderungen an den offiziellen Service-RPCs, keine neuen Berechtigungen.
- Die vorhandene private SECURITY-DEFINER-Funktion, leeres `search_path`, Eigentümer postgres und EXECUTE nur für authenticated (plus Eigentümer) wurden nach der Migration verifiziert. Die öffentliche RPC bleibt SECURITY INVOKER. Keine neue Exposition von `auth.sessions`, keine globalen Auth-Einstellungen verändert.
- Supabase dokumentiert dieses Muster selbst: [User sessions – JWT nach Logout](https://supabase.com/docs/guides/auth/sessions#how-to-ensure-an-access-token-jwt-cannot-be-used-after-a-user-signs-out). Bereits vor erfolgreichem Logout begonnene Requests können noch abgeschlossen werden; eine sofortige Sperre gilt für neue Community-Abfragen nach serverseitiger Bestätigung.

## Nachgewiesene Prüfungen

- [SQL-Regressionsskript](../tests/sql/mva-community-foundation.test.sql): **100/100 Prüfungen bestanden**, davon 89 bisherige und 11 zusätzliche Sitzungsprüfungen. Unter anderem keine/fehlerhafte/fremde/nicht vorhandene/abgelaufene Sitzung, direkter Dispatcher, Widerruf, andere Sitzung desselben Nutzers und eines anderen Nutzers. Alle synthetischen SQL-Tests in Transaktion mit Rollback; Kontrollabfrage: null synthetische Sessions, alle sechs Community-Tabellen leer, ein vorhandenes Auth-Konto unverändert.
- [Gezielter HTTP-Test für lokale Abmeldung](../tests/community-session-scope.test.py): **6/6 bestanden**. Zwei echte Auth-Logins für dasselbe synthetische Testkonto, beide anfänglich zugriffsberechtigt. Logout mit `scope=local` akzeptiert; der alte Token wird sofort mit HTTP 403 `MVA_AUTH_REQUIRED` abgewiesen. Die zweite Sitzung bleibt nutzbar; der Refresh-Token der abgemeldeten Sitzung wird ebenfalls abgewiesen.
- Security Advisor: keine neuen Community-Warnungen. Die sechs Community-Tabellen melden absichtlich RLS ohne Policies (INFO), da ausschließlich autorisierte RPCs Zugriff erhalten. Vorbestehende Warnungen zu `public.rls_auto_enable` und Leaked Password Protection wurden nicht verändert ([Security Advisor](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable), [Passwortschutz](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)). Performance-Advisor-Warnungen betreffen nicht die Community.
- Vollständige [Auth-/HTTP-Regression](../tests/community-http.test.py) mit drei neuen synthetischen Konten: **75/75 bestanden**, ohne Unterbrechung. Alle 70 zuvor erfolgreichen Funktions-/Berechtigungsprüfungen, plus sofortige Abweisung des alten Tokens (HTTP 403) nach globalem Auth-Logout, erneuter Login, Zugriff mit neuer Sitzung, fortgesetzte Abweisung des alten Tokens nach neuer Anmeldung und fortbestehender Zugriff eines anderen Nutzers. Alle drei Auth-Logouts HTTP 204.
- Bereinigung: vor Entfernung der drei genau identifizierten Testkonten null zugehörige Sitzungen; anschließend **0** Test-Auth-Konten, **0** Test-Identitäten, **0** Test-Sitzungen und **0** Zeilen in jeder der sechs Community-Tabellen. Das bereits vorhandene eine Auth-Konto im Testprojekt blieb bestehen. Lokale temporäre Zugangsdaten entfernt. Keine Produktionsdaten verändert.

## Offene App-Integration (Freigabesperre)

Die bestehende MVA-App löscht in `logoutProfile()` und `switchLocal()` aktuell lokale Auth- und Schlüsselobjekte, ohne einen echten Supabase-Logout vorzunehmen. Der Backend-Fix verhindert Zugriff **nach tatsächlicher serverseitiger Abmeldung**; bloßes lokales Entfernen eines Tokens kann ihn nicht serverseitig widerrufen. Vor der Live-Freigabe muss die App:

1. die bereits bestehende Bestätigung der Cloud-Speicherung beibehalten, keine ungespeicherten Diary-Daten verlieren;
2. den aktuellen Auth-Session-Token gebunden verwenden und serverseitig `POST /auth/v1/logout?scope=local` ausführen (andere Geräte nicht unnötig abmelden);
3. private Postfachansicht, Entwurf, Badge und verspätete Ergebnisse bei Logout/Kontowechsel oder `MVA_AUTH_REQUIRED` sofort aus dem aktiven UI-Kontext entfernen;
4. bei fehlender Internetverbindung bzw. unklarer Serverantwort zwischen lokaler Sperre und bestätigter Server-Abmeldung klar unterscheiden; kein falsches Erfolgsversprechen;
5. in einem isolierten App-/Browser-Test mit synthetischen Konten auch Offline, Konto- und Speicherwechsel, Rechts-/Datenschutzhinweise und bestehende Diary-Speicherpfade prüfen. Erst nach Freigabe die gemeinsame Produktivdatenbank und den Live-Schalter anfassen.

