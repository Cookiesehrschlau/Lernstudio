# Online-Rangliste einschalten (einmalig)

Am besten macht das ein Elternteil mit dir zusammen (dafür braucht man ein Konto).

1. Auf https://supabase.com ein kostenloses Konto anlegen und "New project" wählen (Region: Frankfurt).
2. Im Projekt links "SQL Editor" öffnen, den ganzen Inhalt von `supabase/setup.sql` einfügen, "Run" drücken.
3. Unter "Project Settings" die **Project URL** und den **publishable** (oder **anon**) Schlüssel kopieren.
4. In `config.js` eintragen:
   `window.LERNSTUDIO_ONLINE={url:"https://DEINPROJEKT.supabase.co",key:"DEIN_SCHLUESSEL"};`
5. Speichern (Commit), 2 Minuten warten, Seite neu laden.

Niemals den "secret" / "service_role" Schlüssel oder dein Passwort eintragen oder weitergeben.
Nur Spitznamen verwenden, keine echten Namen.
