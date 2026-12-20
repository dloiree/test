(() => {
  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !window.supabase) {
    console.error("Supabase config/library belum dimuat.");
    return;
  }
  window.sb = window.supabase.createClient(cfg.url, cfg.anonKey);
})();
