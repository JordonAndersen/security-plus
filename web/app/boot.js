// Boot: decide before first paint whether to show the sign-in page
// (Moved out of index.html so the site works under a strict Content-Security-Policy: script-src 'self'.)
// Show the sign-in page first when cloud sync is configured and there's no session / guest choice yet.
(() => { try {
  const c = window.SECPLUS_CONFIG || {}; if (!c.supabaseUrl || !c.supabaseAnonKey) return;
  const ref = new URL(c.supabaseUrl).hostname.split(".")[0];
  window.__landingHash = location.hash; // Supabase puts link errors here; read before the app rewrites the hash
  if (!localStorage.getItem(`sb-${ref}-auth-token`) && localStorage.getItem("sp:__guest") !== "1") document.documentElement.classList.add("auth-mode");
} catch (e) {} })();
