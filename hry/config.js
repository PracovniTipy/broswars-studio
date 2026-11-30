/* ============================================================================
   BrosWars Games – NASTAVENÍ WEBU
   Tady jsou jediná místa, kam se vkládá adresa webu a ID reklam.
   ========================================================================== */
window.BW_CONFIG = {
  // Adresa webu bez lomítka na konci (pro sdílení, Open Graph a sitemap).
  siteUrl: 'https://broswarsstudio.chatnelo.com/hry',

  // Kontakt na studio.
  contactEmail: 'broswars@chatnelo.com',

  // ---- REKLAMY -------------------------------------------------------------
  // Sem vlož své AdSense ID ve tvaru 'ca-pub-1234567890123456'.
  // Dokud je prázdné, na místech reklam se ukáže jen nenápadný rámeček.
  adsenseClient: 'ca-pub-8372177693491161',

  // ID reklamních bloků z AdSense (Reklamy → Podle reklamní jednotky → Grafická).
  // Když necháš prázdné, použije se automatický blok.
  adSlots: { underGame: '', sidebar: '', grid: '' },

  // H5 Games Ads (adBreak): reklama před spuštěním hry a odměňované reklamy pro hry.
  // Funguje až po schválení H5 Games Ads v AdSense účtu.
  h5Ads: true,
  // Testovací režim H5 reklam (true = Google ukazuje testovací reklamy).
  h5AdsTest: false,

  // ---- MĚŘENÍ --------------------------------------------------------------
  // Počet spuštění her se ukládá do prohlížeče hráče (sekce Nejhranější).
  // Volitelně: adresa, kam se pošle zpráva o spuštění hry (POST JSON). Prázdné = nic se neposílá.
  statsEndpoint: '',
};
