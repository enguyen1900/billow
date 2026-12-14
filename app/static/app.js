"use strict";
// Billo UI. All state lives in this object in memory only: no localStorage, no cookies, no disk.

// Tennessee Justice Center's phone for the help card. null until the number is verified on their own page: the line then shows the name only.
const TJC_PHONE = "(615) 255-0331"; // verified 2026-10-18 08:35 CDT on tnjustice.org/contact ("Call us at 615-255-0331")
// Hospital names for the ?hospital=<key> link and QR code (informational: the bill's own hospital name picks the policy).
const HOSPITALS = {vumc: "Vanderbilt University Medical Center", ascension_saint_thomas: "Ascension Saint Thomas",
                   cumberland_synthetic: "Cumberland General Hospital (SYNTHETIC)"};

// Every language the app offers, in dropdown order. Copied from app/data/languages.json (keep the two in step).
const LANGS = [
  {code: "en", native: "English", dir: "ltr"},
  {code: "es", native: "EspaÃ±ol", dir: "ltr"},
  {code: "ar", native: "Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©", dir: "rtl"},
  {code: "zh-CN", native: "ç®€ä½“ä¸­æ–‡", dir: "ltr"},
  {code: "zh-TW", native: "ç¹é«”ä¸­æ–‡", dir: "ltr"},
  {code: "cs", native: "ÄŒeÅ¡tina", dir: "ltr"},
  {code: "da", native: "Dansk", dir: "ltr"},
  {code: "de", native: "Deutsch", dir: "ltr"},
  {code: "el", native: "Î•Î»Î»Î·Î½Î¹ÎºÎ¬", dir: "ltr"},
  {code: "fr", native: "FranÃ§ais", dir: "ltr"},
  {code: "fr-CA", native: "FranÃ§ais (Canada)", dir: "ltr"},
  {code: "he", native: "×¢×‘×¨×™×ª", dir: "rtl"},
  {code: "hi", native: "à¤¹à¤¿à¤¨à¥à¤¦à¥€", dir: "ltr"},
  {code: "hr", native: "Hrvatski", dir: "ltr"},
  {code: "it", native: "Italiano", dir: "ltr"},
  {code: "ja", native: "æ—¥æœ¬èªž", dir: "ltr"},
  {code: "ko", native: "í•œêµ­ì–´", dir: "ltr"},
  {code: "hu", native: "Magyar", dir: "ltr"},
  {code: "nl", native: "Nederlands", dir: "ltr"},
  {code: "no", native: "Norsk", dir: "ltr"},
  {code: "pl", native: "Polski", dir: "ltr"},
  {code: "pt", native: "PortuguÃªs", dir: "ltr"},
  {code: "pt-BR", native: "PortuguÃªs (Brasil)", dir: "ltr"},
  {code: "ro", native: "RomÃ¢nÄƒ", dir: "ltr"},
  {code: "ru", native: "Ð ÑƒÑÑÐºÐ¸Ð¹", dir: "ltr"},
  {code: "sk", native: "SlovenÄina", dir: "ltr"},
  {code: "sl", native: "SlovenÅ¡Äina", dir: "ltr"},
  {code: "fi", native: "Suomi", dir: "ltr"},
  {code: "sv", native: "Svenska", dir: "ltr"},
  {code: "th", native: "à¹„à¸—à¸¢", dir: "ltr"},
  {code: "tr", native: "TÃ¼rkÃ§e", dir: "ltr"},
  {code: "vi", native: "Tiáº¿ng Viá»‡t", dir: "ltr"},
];
const dirOf = c => (LANGS.find(l => l.code === c) || {}).dir || "ltr";

// UI strings. Every es, ar, zh-CN and zh-TW string is a draft for a human translator.
// TODO-REVIEW: all es/ar/zh strings below (one marker per line).
// en, es, ar, zh-CN and zh-TW are inline below. Every other language's interface strings are fetched on demand
// from i18n/<code>.json into I18N (see loadLang); t() falls back to English for any missing key.
const T = {
  app_title:   {en: "Billo", es: "Billo", ar: "Billo", "zh-CN": "Billo", "zh-TW": "Billo"}, // brand name: identical in every language
  notice:      {en: "Nothing you enter is saved. Demo uses synthetic bills only.", es: "Nada de lo que escribe se guarda. La demostraciÃ³n usa solo facturas sintÃ©ticas.", ar: "Ù„Ø§ ÙŠØªÙ… Ø­ÙØ¸ Ø£ÙŠ Ø´ÙŠØ¡ ØªØ¯Ø®Ù„Ù‡. Ø§Ù„Ø¹Ø±Ø¶ Ø§Ù„ØªØ¬Ø±ÙŠØ¨ÙŠ ÙŠØ³ØªØ®Ø¯Ù… ÙÙˆØ§ØªÙŠØ± Ø§ØµØ·Ù†Ø§Ø¹ÙŠØ© ÙÙ‚Ø·.", "zh-CN": "æ‚¨è¾“å…¥çš„ä»»ä½•å†…å®¹éƒ½ä¸ä¼šè¢«ä¿å­˜ã€‚æ¼”ç¤ºä»…ä½¿ç”¨åˆæˆè´¦å•ã€‚", "zh-TW": "æ‚¨è¼¸å…¥çš„ä»»ä½•å…§å®¹éƒ½ä¸æœƒè¢«å„²å­˜ã€‚ç¤ºç¯„åƒ…ä½¿ç”¨åˆæˆå¸³å–®ã€‚"}, // TODO-REVIEW es+ar+zh
  no_id:       {en: "We do not ask for your name, immigration status, Social Security number, or ID.", es: "No pedimos su nombre, su estatus migratorio, su nÃºmero de Seguro Social ni su identificaciÃ³n.", ar: "Ù„Ø§ Ù†Ø·Ù„Ø¨ Ø§Ø³Ù…Ùƒ Ø£Ùˆ ÙˆØ¶Ø¹Ùƒ ÙÙŠ Ø§Ù„Ù‡Ø¬Ø±Ø© Ø£Ùˆ Ø±Ù‚Ù… Ø§Ù„Ø¶Ù…Ø§Ù† Ø§Ù„Ø§Ø¬ØªÙ…Ø§Ø¹ÙŠ Ø£Ùˆ Ø£ÙŠ Ù‡ÙˆÙŠØ©.", "zh-CN": "æˆ‘ä»¬ä¸ä¼šè¯¢é—®æ‚¨çš„å§“åã€ç§»æ°‘èº«ä»½ã€ç¤¾ä¼šå®‰å…¨å·ç æˆ–èº«ä»½è¯ä»¶ã€‚", "zh-TW": "æˆ‘å€‘ä¸æœƒè©¢å•æ‚¨çš„å§“åã€ç§»æ°‘èº«åˆ†ã€ç¤¾æœƒå®‰å…¨è™Ÿç¢¼æˆ–èº«åˆ†è­‰ä»¶ã€‚"}, // TODO-REVIEW es+ar+zh
  pick_lang:   {en: "Choose a language", es: "Elija un idioma", ar: "Ø§Ø®ØªØ± Ø§Ù„Ù„ØºØ©", "zh-CN": "é€‰æ‹©è¯­è¨€", "zh-TW": "é¸æ“‡èªžè¨€"}, // TODO-REVIEW es+ar+zh
  for_whom:    {en: "This bill is for:", es: "Esta factura es para:", ar: "Ù‡Ø°Ù‡ Ø§Ù„ÙØ§ØªÙˆØ±Ø© Ù„Ù€:", "zh-CN": "è¿™ä»½è´¦å•æ˜¯ç»™ï¼š", "zh-TW": "é€™ä»½å¸³å–®æ˜¯çµ¦ï¼š"}, // TODO-REVIEW es+ar+zh
  me:          {en: "Me", es: "Yo", ar: "Ø£Ù†Ø§", "zh-CN": "æˆ‘", "zh-TW": "æˆ‘"}, // TODO-REVIEW es+ar+zh
  family:      {en: "A family member", es: "Un familiar", ar: "Ø£Ø­Ø¯ Ø£ÙØ±Ø§Ø¯ Ø¹Ø§Ø¦Ù„ØªÙŠ", "zh-CN": "å®¶äºº", "zh-TW": "å®¶äºº"}, // TODO-REVIEW es+ar+zh
  start:       {en: "Start", es: "Comenzar", ar: "Ø§Ø¨Ø¯Ø£", "zh-CN": "å¼€å§‹", "zh-TW": "é–‹å§‹"}, // TODO-REVIEW es+ar+zh
  bill_title:  {en: "Your bill", es: "Su factura", ar: "ÙØ§ØªÙˆØ±ØªÙƒ", "zh-CN": "æ‚¨çš„è´¦å•", "zh-TW": "æ‚¨çš„å¸³å–®"}, // TODO-REVIEW es+ar+zh
  upload:      {en: "Upload or take a photo of the bill", es: "Suba o tome una foto de la factura", ar: "Ø§Ø±ÙØ¹ ØµÙˆØ±Ø© Ø§Ù„ÙØ§ØªÙˆØ±Ø© Ø£Ùˆ Ø§Ù„ØªÙ‚Ø·Ù‡Ø§", "zh-CN": "ä¸Šä¼ æˆ–æ‹æ‘„è´¦å•ç…§ç‰‡", "zh-TW": "ä¸Šå‚³æˆ–æ‹æ”å¸³å–®ç…§ç‰‡"}, // TODO-REVIEW es+ar+zh
  reading:     {en: "Reading the bill...", es: "Leyendo la factura...", ar: "Ø¬Ø§Ø±Ù Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„ÙØ§ØªÙˆØ±Ø©...", "zh-CN": "æ­£åœ¨è¯»å–è´¦å•...", "zh-TW": "æ­£åœ¨è®€å–å¸³å–®..."}, // TODO-REVIEW es+ar+zh
  read_failed: {en: "Photo reading is not available right now. Type the fields in by hand.", es: "La lectura de fotos no estÃ¡ disponible ahora. Escriba los campos a mano.", ar: "Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„ØµÙˆØ±Ø© ØºÙŠØ± Ù…ØªØ§Ø­Ø© Ø§Ù„Ø¢Ù†. Ø§ÙƒØªØ¨ Ø§Ù„Ø­Ù‚ÙˆÙ„ ÙŠØ¯ÙˆÙŠÙ‹Ø§.", "zh-CN": "ç›®å‰æ— æ³•è¯»å–ç…§ç‰‡ã€‚è¯·æ‰‹åŠ¨å¡«å†™å„å­—æ®µã€‚", "zh-TW": "ç›®å‰ç„¡æ³•è®€å–ç…§ç‰‡ã€‚è«‹æ‰‹å‹•å¡«å¯«å„æ¬„ä½ã€‚"}, // TODO-REVIEW es+ar+zh
  bill_hint:   {en: "Check each field against your bill, fix mistakes, then confirm each one. A blank field means we could not read it: type it in.", es: "Compare cada campo con su factura, corrija los errores y confirme cada uno. Un campo en blanco significa que no pudimos leerlo: escrÃ­balo.", ar: "Ù‚Ø§Ø±Ù† ÙƒÙ„ Ø­Ù‚Ù„ Ø¨ÙØ§ØªÙˆØ±ØªÙƒ ÙˆØµØ­Ø­ Ø§Ù„Ø£Ø®Ø·Ø§Ø¡ Ø«Ù… Ø£ÙƒÙ‘Ø¯ ÙƒÙ„ Ø­Ù‚Ù„. Ø§Ù„Ø­Ù‚Ù„ Ø§Ù„ÙØ§Ø±Øº ÙŠØ¹Ù†ÙŠ Ø£Ù†Ù†Ø§ Ù„Ù… Ù†Ø³ØªØ·Ø¹ Ù‚Ø±Ø§Ø¡ØªÙ‡: Ø§ÙƒØªØ¨Ù‡.", "zh-CN": "è¯·å¯¹ç…§è´¦å•æ£€æŸ¥æ¯ä¸ªå­—æ®µï¼Œä¿®æ­£é”™è¯¯ï¼Œç„¶åŽé€ä¸€ç¡®è®¤ã€‚å­—æ®µä¸ºç©ºè¡¨ç¤ºæˆ‘ä»¬æ— æ³•è¯»å–ï¼šè¯·è‡ªè¡Œå¡«å†™ã€‚", "zh-TW": "è«‹å°ç…§å¸³å–®æª¢æŸ¥æ¯å€‹æ¬„ä½ï¼Œä¿®æ­£éŒ¯èª¤ï¼Œç„¶å¾Œé€ä¸€ç¢ºèªã€‚æ¬„ä½ç©ºç™½è¡¨ç¤ºæˆ‘å€‘ç„¡æ³•è®€å–ï¼šè«‹è‡ªè¡Œå¡«å¯«ã€‚"}, // TODO-REVIEW es+ar+zh
  f_hospital:  {en: "Hospital", es: "Hospital", ar: "Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰", "zh-CN": "åŒ»é™¢", "zh-TW": "é†«é™¢"}, // TODO-REVIEW es+ar+zh
  f_statement: {en: "Statement date", es: "Fecha del estado de cuenta", ar: "ØªØ§Ø±ÙŠØ® Ø§Ù„ÙƒØ´Ù", "zh-CN": "è´¦å•æ—¥æœŸ", "zh-TW": "å¸³å–®æ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  f_account:   {en: "Account number", es: "NÃºmero de cuenta", ar: "Ø±Ù‚Ù… Ø§Ù„Ø­Ø³Ø§Ø¨", "zh-CN": "è´¦å·", "zh-TW": "å¸³è™Ÿ"}, // TODO-REVIEW es+ar+zh
  f_amount:    {en: "Amount due (US dollars)", es: "Monto adeudado (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ø³ØªØ­Ù‚ (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "åº”ä»˜é‡‘é¢ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "æ‡‰ä»˜é‡‘é¡ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  f_service:   {en: "Date of service", es: "Fecha del servicio", ar: "ØªØ§Ø±ÙŠØ® Ø§Ù„Ø®Ø¯Ù…Ø©", "zh-CN": "æœåŠ¡æ—¥æœŸ", "zh-TW": "æœå‹™æ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  f_insurance: {en: "Insurance", es: "Seguro mÃ©dico", ar: "Ø§Ù„ØªØ£Ù…ÙŠÙ†", "zh-CN": "ä¿é™©", "zh-TW": "ä¿éšª"}, // TODO-REVIEW es+ar+zh
  ins_blank:   {en: "(not set)", es: "(sin definir)", ar: "(ØºÙŠØ± Ù…Ø­Ø¯Ø¯)", "zh-CN": "ï¼ˆæœªè®¾ç½®ï¼‰", "zh-TW": "ï¼ˆæœªè¨­å®šï¼‰"}, // TODO-REVIEW es+ar+zh
  ins_self_pay:{en: "Self-pay (no insurance)", es: "Pago propio (sin seguro)", ar: "Ø¯ÙØ¹ Ø´Ø®ØµÙŠ (Ø¨Ø¯ÙˆÙ† ØªØ£Ù…ÙŠÙ†)", "zh-CN": "è‡ªè´¹ï¼ˆæ— ä¿é™©ï¼‰", "zh-TW": "è‡ªè²»ï¼ˆç„¡ä¿éšªï¼‰"}, // TODO-REVIEW es+ar+zh
  ins_insured: {en: "Insured", es: "Con seguro", ar: "Ù…Ø¤Ù…ÙŽÙ‘Ù†", "zh-CN": "å·²æŠ•ä¿", "zh-TW": "å·²æŠ•ä¿"}, // TODO-REVIEW es+ar+zh
  ins_unknown: {en: "Unknown", es: "Desconocido", ar: "ØºÙŠØ± Ù…Ø¹Ø±ÙˆÙ", "zh-CN": "æœªçŸ¥", "zh-TW": "æœªçŸ¥"}, // TODO-REVIEW es+ar+zh
  unreadable:  {en: "Could not read this. Please type it.", es: "No se pudo leer. EscrÃ­balo, por favor.", ar: "ØªØ¹Ø°Ù‘Ø±Øª Ù‚Ø±Ø§Ø¡Ø© Ù‡Ø°Ø§ Ø§Ù„Ø­Ù‚Ù„. Ø§Ù„Ø±Ø¬Ø§Ø¡ ÙƒØªØ§Ø¨ØªÙ‡.", "zh-CN": "æ— æ³•è¯»å–æ­¤é¡¹ã€‚è¯·æ‰‹åŠ¨å¡«å†™ã€‚", "zh-TW": "ç„¡æ³•è®€å–æ­¤é …ã€‚è«‹æ‰‹å‹•å¡«å¯«ã€‚"}, // TODO-REVIEW es+ar+zh
  required:    {en: "Required", es: "Obligatorio", ar: "Ù…Ø·Ù„ÙˆØ¨", "zh-CN": "å¿…å¡«", "zh-TW": "å¿…å¡«"}, // TODO-REVIEW es+ar+zh
  confirm:     {en: "This is correct", es: "Esto es correcto", ar: "Ù‡Ø°Ø§ ØµØ­ÙŠØ­", "zh-CN": "æ­¤é¡¹æ­£ç¡®", "zh-TW": "æ­¤é …æ­£ç¢º"}, // TODO-REVIEW es+ar+zh
  continue_:   {en: "Continue", es: "Continuar", ar: "Ù…ØªØ§Ø¨Ø¹Ø©", "zh-CN": "ç»§ç»­", "zh-TW": "ç¹¼çºŒ"}, // TODO-REVIEW es+ar+zh
  back:        {en: "Back", es: "AtrÃ¡s", ar: "Ø±Ø¬ÙˆØ¹", "zh-CN": "è¿”å›ž", "zh-TW": "è¿”å›ž"}, // TODO-REVIEW es+ar+zh
  q_title:     {en: "Three questions", es: "Tres preguntas", ar: "Ø«Ù„Ø§Ø«Ø© Ø£Ø³Ø¦Ù„Ø©", "zh-CN": "ä¸‰ä¸ªé—®é¢˜", "zh-TW": "ä¸‰å€‹å•é¡Œ"}, // TODO-REVIEW es+ar+zh
  q_size:      {en: "How many people live in your household (1 to 12)?", es: "Â¿CuÃ¡ntas personas viven en su hogar (de 1 a 12)?", ar: "ÙƒÙ… Ø¹Ø¯Ø¯ Ø§Ù„Ø£Ø´Ø®Ø§Øµ ÙÙŠ Ø£Ø³Ø±ØªÙƒ (Ù…Ù† 1 Ø¥Ù„Ù‰ 12)ØŸ", "zh-CN": "æ‚¨å®¶æœ‰å‡ å£äººï¼ˆ1 åˆ° 12ï¼‰ï¼Ÿ", "zh-TW": "æ‚¨å®¶æœ‰å¹¾å£äººï¼ˆ1 åˆ° 12ï¼‰ï¼Ÿ"}, // TODO-REVIEW es+ar+zh
  q_income:    {en: "Total yearly household income before taxes, in US dollars", es: "Ingreso anual total del hogar antes de impuestos, en dÃ³lares", ar: "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø¯Ø®Ù„ Ø§Ù„Ø£Ø³Ø±Ø© Ø§Ù„Ø³Ù†ÙˆÙŠ Ù‚Ø¨Ù„ Ø§Ù„Ø¶Ø±Ø§Ø¦Ø¨ Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±", "zh-CN": "å®¶åº­ç¨Žå‰å¹´æ€»æ”¶å…¥ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "å®¶åº­ç¨…å‰å¹´ç¸½æ”¶å…¥ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  q_tax:       {en: "Do you file a tax return?", es: "Â¿Presenta una declaraciÃ³n de impuestos?", ar: "Ù‡Ù„ ØªÙ‚Ø¯Ù‘Ù… Ø¥Ù‚Ø±Ø§Ø±Ù‹Ø§ Ø¶Ø±ÙŠØ¨ÙŠÙ‹Ø§ØŸ", "zh-CN": "æ‚¨æ˜¯å¦æŠ¥ç¨Žï¼Ÿ", "zh-TW": "æ‚¨æ˜¯å¦å ±ç¨…ï¼Ÿ"}, // TODO-REVIEW es+ar+zh
  yes:         {en: "Yes", es: "SÃ­", ar: "Ù†Ø¹Ù…", "zh-CN": "æ˜¯", "zh-TW": "æ˜¯"}, // TODO-REVIEW es+ar+zh
  no:          {en: "No", es: "No", ar: "Ù„Ø§", "zh-CN": "å¦", "zh-TW": "å¦"}, // TODO-REVIEW es+ar+zh
  see_result:  {en: "See my result", es: "Ver mi resultado", ar: "Ø§Ø¹Ø±Ø¶ Ù†ØªÙŠØ¬ØªÙŠ", "zh-CN": "æŸ¥çœ‹æˆ‘çš„ç»“æžœ", "zh-TW": "æŸ¥çœ‹æˆ‘çš„çµæžœ"}, // TODO-REVIEW es+ar+zh
  load_evaluate:{en: "Checking the hospital's policy...", es: "Revisando la polÃ­tica del hospital...", ar: "Ø¬Ø§Ø±Ù ÙØ­Øµ Ø³ÙŠØ§Ø³Ø© Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰...", "zh-CN": "æ­£åœ¨æ ¸å¯¹åŒ»é™¢çš„æ”¿ç­–...", "zh-TW": "æ­£åœ¨æ ¸å°é†«é™¢çš„æ”¿ç­–..."}, // TODO-REVIEW es+ar+zh
  load_explain:{en: "Writing your explanation...", es: "Escribiendo su explicaciÃ³n...", ar: "Ø¬Ø§Ø±Ù ÙƒØªØ§Ø¨Ø© Ø§Ù„Ø´Ø±Ø­ Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ...", "zh-CN": "æ­£åœ¨æ’°å†™æ‚¨çš„è¯´æ˜Ž...", "zh-TW": "æ­£åœ¨æ’°å¯«æ‚¨çš„èªªæ˜Ž..."}, // TODO-REVIEW es+ar+zh
  load_packet: {en: "Building your packet...", es: "Creando su paquete...", ar: "Ø¬Ø§Ø±Ù Ø¥Ù†Ø´Ø§Ø¡ Ø­Ø²Ù…ØªÙƒ...", "zh-CN": "æ­£åœ¨ç”Ÿæˆæ‚¨çš„ææ–™åŒ…...", "zh-TW": "æ­£åœ¨å»ºç«‹æ‚¨çš„è³‡æ–™åŒ…..."}, // TODO-REVIEW es+ar+zh
  step_1:      {en: "Start", es: "Inicio", ar: "Ø§Ù„Ø¨Ø¯Ø§ÙŠØ©", "zh-CN": "å¼€å§‹", "zh-TW": "é–‹å§‹"}, // TODO-REVIEW es+ar+zh
  step_2:      {en: "Bill", es: "Factura", ar: "Ø§Ù„ÙØ§ØªÙˆØ±Ø©", "zh-CN": "è´¦å•", "zh-TW": "å¸³å–®"}, // TODO-REVIEW es+ar+zh
  step_3:      {en: "Questions", es: "Preguntas", ar: "Ø§Ù„Ø£Ø³Ø¦Ù„Ø©", "zh-CN": "é—®é¢˜", "zh-TW": "å•é¡Œ"}, // TODO-REVIEW es+ar+zh
  step_4:      {en: "Result", es: "Resultado", ar: "Ø§Ù„Ù†ØªÙŠØ¬Ø©", "zh-CN": "ç»“æžœ", "zh-TW": "çµæžœ"}, // TODO-REVIEW es+ar+zh
  step_5:      {en: "Packet", es: "Paquete", ar: "Ø§Ù„Ø­Ø²Ù…Ø©", "zh-CN": "ææ–™åŒ…", "zh-TW": "è³‡æ–™åŒ…"}, // TODO-REVIEW es+ar+zh
  step_of:     {en: "Step {n} of {total}", es: "Paso {n} de {total}", ar: "Ø§Ù„Ø®Ø·ÙˆØ© {n} Ù…Ù† {total}", "zh-CN": "ç¬¬ {n} æ­¥ï¼Œå…± {total} æ­¥", "zh-TW": "ç¬¬ {n} æ­¥ï¼Œå…± {total} æ­¥"}, // TODO-REVIEW es+ar+zh
  tbl_income:  {en: "Household income (percent of the poverty guideline)", es: "Ingreso del hogar (porcentaje de la guÃ­a de pobreza)", ar: "Ø¯Ø®Ù„ Ø§Ù„Ø£Ø³Ø±Ø© (Ù†Ø³Ø¨Ø© Ù…Ù† Ø§Ù„Ø­Ø¯ Ø§Ù„ÙÙŠØ¯Ø±Ø§Ù„ÙŠ Ù„Ù„ÙÙ‚Ø±)", "zh-CN": "å®¶åº­æ”¶å…¥ï¼ˆå è´«å›°çº¿çš„ç™¾åˆ†æ¯”ï¼‰", "zh-TW": "å®¶åº­æ”¶å…¥ï¼ˆå è²§å›°ç·šçš„ç™¾åˆ†æ¯”ï¼‰"}, // TODO-REVIEW es+ar+zh
  tbl_result:  {en: "Result", es: "Resultado", ar: "Ø§Ù„Ù†ØªÙŠØ¬Ø©", "zh-CN": "ç»“æžœ", "zh-TW": "çµæžœ"}, // TODO-REVIEW es+ar+zh
  band_upto:   {en: "Up to {max}%", es: "Hasta {max}%", ar: "Ø­ØªÙ‰ {max}%", "zh-CN": "ä¸è¶…è¿‡ {max}%", "zh-TW": "ä¸è¶…éŽ {max}%"}, // TODO-REVIEW es+ar+zh
  band_between:{en: "Above {min}% up to {max}%", es: "MÃ¡s de {min}% hasta {max}%", ar: "Ø£ÙƒØ«Ø± Ù…Ù† {min}% Ø­ØªÙ‰ {max}%", "zh-CN": "è¶…è¿‡ {min}% è‡³ {max}%", "zh-TW": "è¶…éŽ {min}% è‡³ {max}%"}, // TODO-REVIEW es+ar+zh
  band_above:  {en: "Above {min}%", es: "MÃ¡s de {min}%", ar: "Ø£ÙƒØ«Ø± Ù…Ù† {min}%", "zh-CN": "è¶…è¿‡ {min}%", "zh-TW": "è¶…éŽ {min}%"}, // TODO-REVIEW es+ar+zh
  you_tag:     {en: "You: {pct}%", es: "Usted: {pct}%", ar: "Ø£Ù†Øª: {pct}%", "zh-CN": "æ‚¨ï¼š{pct}%", "zh-TW": "æ‚¨ï¼š{pct}%"}, // TODO-REVIEW es+ar+zh
  not_affiliated:{en: "Independent tool. Not affiliated with any hospital.", es: "Herramienta independiente. No estÃ¡ afiliada a ningÃºn hospital.", ar: "Ø£Ø¯Ø§Ø© Ù…Ø³ØªÙ‚Ù„Ø©. Ù„Ø§ ØªØ±ØªØ¨Ø· Ø¨Ø£ÙŠ Ù…Ø³ØªØ´ÙÙ‰.", "zh-CN": "ç‹¬ç«‹å·¥å…·ï¼Œä¸Žä»»ä½•åŒ»é™¢å‡æ— å…³è”ã€‚", "zh-TW": "ç¨ç«‹å·¥å…·ï¼Œèˆ‡ä»»ä½•é†«é™¢å‡ç„¡é—œè¯ã€‚"}, // TODO-REVIEW es+ar+zh
  r_title:     {en: "Your result", es: "Su resultado", ar: "Ù†ØªÙŠØ¬ØªÙƒ", "zh-CN": "æ‚¨çš„ç»“æžœ", "zh-TW": "æ‚¨çš„çµæžœ"}, // TODO-REVIEW es+ar+zh
  r_decides:   {en: "This is an estimate. The hospital makes the final decision.", es: "Esto es una estimaciÃ³n. El hospital toma la decisiÃ³n final.", ar: "Ù‡Ø°Ø§ ØªÙ‚Ø¯ÙŠØ± ÙÙ‚Ø·. Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ù‡Ùˆ Ù…Ù† ÙŠØªØ®Ø° Ø§Ù„Ù‚Ø±Ø§Ø± Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠ.", "zh-CN": "è¿™åªæ˜¯ä¼°ç®—ã€‚æœ€ç»ˆå†³å®šç”±åŒ»é™¢åšå‡ºã€‚", "zh-TW": "é€™åªæ˜¯ä¼°ç®—ã€‚æœ€çµ‚æ±ºå®šç”±é†«é™¢åšå‡ºã€‚"}, // TODO-REVIEW es+ar+zh
  r_percent:   {en: "Your income is about {pct}% of the {year} federal poverty guideline", es: "Su ingreso es aproximadamente el {pct}% de la guÃ­a federal de pobreza de {year}", ar: "Ø¯Ø®Ù„Ùƒ ÙŠØ¹Ø§Ø¯Ù„ ØªÙ‚Ø±ÙŠØ¨Ù‹Ø§ {pct}% Ù…Ù† Ø§Ù„Ø­Ø¯ Ø§Ù„ÙÙŠØ¯Ø±Ø§Ù„ÙŠ Ù„Ù„ÙÙ‚Ø± Ù„Ø¹Ø§Ù… {year}", "zh-CN": "æ‚¨çš„æ”¶å…¥çº¦ä¸º {year} å¹´è”é‚¦è´«å›°çº¿çš„ {pct}%", "zh-TW": "æ‚¨çš„æ”¶å…¥ç´„ç‚º {year} å¹´è¯é‚¦è²§å›°ç·šçš„ {pct}%"}, // TODO-REVIEW es+ar+zh
  r_tier:      {en: "Under this hospital's policy", es: "SegÃºn la polÃ­tica de este hospital", ar: "Ø¨Ø­Ø³Ø¨ Ø³ÙŠØ§Ø³Ø© Ù‡Ø°Ø§ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰", "zh-CN": "æ ¹æ®æœ¬åŒ»é™¢çš„æ”¿ç­–", "zh-TW": "æ ¹æ“šæœ¬é†«é™¢çš„æ”¿ç­–"}, // TODO-REVIEW es+ar+zh
  r_deadline:  {en: "Deadline", es: "Fecha lÃ­mite", ar: "Ø§Ù„Ù…ÙˆØ¹Ø¯ Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠ", "zh-CN": "æˆªæ­¢æ—¥æœŸ", "zh-TW": "æˆªæ­¢æ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  r_about:     {en: "About this bill", es: "Sobre esta factura", ar: "Ø¹Ù† Ù‡Ø°Ù‡ Ø§Ù„ÙØ§ØªÙˆØ±Ø©", "zh-CN": "å…³äºŽè¿™ä»½è´¦å•", "zh-TW": "é—œæ–¼é€™ä»½å¸³å–®"}, // TODO-REVIEW es+ar+zh
  r_docs:      {en: "Documents the hospital asks for", es: "Documentos que pide el hospital", ar: "Ø§Ù„Ù…Ø³ØªÙ†Ø¯Ø§Øª Ø§Ù„ØªÙŠ ÙŠØ·Ù„Ø¨Ù‡Ø§ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰", "zh-CN": "åŒ»é™¢è¦æ±‚çš„æ–‡ä»¶", "zh-TW": "é†«é™¢è¦æ±‚çš„æ–‡ä»¶"}, // TODO-REVIEW es+ar+zh
  r_contact:   {en: "Where to send the application", es: "DÃ³nde enviar la solicitud", ar: "Ø£ÙŠÙ† ØªØ±Ø³Ù„ Ø§Ù„Ø·Ù„Ø¨", "zh-CN": "ç”³è¯·ææ–™å¯„é€å¤„", "zh-TW": "ç”³è«‹è³‡æ–™å¯„é€è™•"}, // TODO-REVIEW es+ar+zh
  r_payplan:   {en: "Payment plan contact", es: "Contacto para plan de pagos", ar: "Ø¬Ù‡Ø© Ø§Ù„Ø§ØªØµØ§Ù„ Ù„Ø®Ø·Ø© Ø§Ù„Ø³Ø¯Ø§Ø¯", "zh-CN": "ä»˜æ¬¾è®¡åˆ’è”ç³»æ–¹å¼", "zh-TW": "ä»˜æ¬¾è¨ˆç•«è¯çµ¡æ–¹å¼"}, // TODO-REVIEW es+ar+zh
  r_no_hospital: {en: "We could not read a hospital name on this bill, so we cannot tell which policy applies. Go back and type the hospital's name from the bill.", es: "No pudimos leer el nombre del hospital en esta factura, asÃ­ que no sabemos quÃ© polÃ­tica se aplica. Regrese y escriba el nombre del hospital que aparece en la factura.", ar: "Ù„Ù… Ù†ØªÙ…ÙƒÙ† Ù…Ù† Ù‚Ø±Ø§Ø¡Ø© Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ ÙÙŠ Ù‡Ø°Ù‡ Ø§Ù„ÙØ§ØªÙˆØ±Ø©ØŒ Ù„Ø°Ø§ Ù„Ø§ Ù†Ø¹Ø±Ù Ø£ÙŠ Ø³ÙŠØ§Ø³Ø© ØªÙ†Ø·Ø¨Ù‚. Ø§Ø±Ø¬Ø¹ ÙˆØ§ÙƒØªØ¨ Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ ÙƒÙ…Ø§ ÙŠØ¸Ù‡Ø± ÙÙŠ Ø§Ù„ÙØ§ØªÙˆØ±Ø©.", "zh-CN": "æˆ‘ä»¬æ— æ³•è¯»å–è¿™å¼ è´¦å•ä¸Šçš„åŒ»é™¢åç§°ï¼Œå› æ­¤æ— æ³•åˆ¤æ–­é€‚ç”¨å“ªé¡¹æ”¿ç­–ã€‚è¯·è¿”å›žå¹¶è¾“å…¥è´¦å•ä¸Šçš„åŒ»é™¢åç§°ã€‚", "zh-TW": "æˆ‘å€‘ç„¡æ³•è®€å–é€™å¼µå¸³å–®ä¸Šçš„é†«é™¢åç¨±ï¼Œå› æ­¤ç„¡æ³•åˆ¤æ–·é©ç”¨å“ªé …æ”¿ç­–ã€‚è«‹è¿”å›žä¸¦è¼¸å…¥å¸³å–®ä¸Šçš„é†«é™¢åç¨±ã€‚"}, // TODO-REVIEW es+ar+zh
  r_fa_office: {en: "Financial assistance office", es: "Oficina de asistencia financiera", ar: "Ù…ÙƒØªØ¨ Ø§Ù„Ù…Ø³Ø§Ø¹Ø¯Ø© Ø§Ù„Ù…Ø§Ù„ÙŠØ©", "zh-CN": "è´¢åŠ¡æ´åŠ©åŠžå…¬å®¤", "zh-TW": "è²¡å‹™æ´åŠ©è¾¦å…¬å®¤"}, // TODO-REVIEW es+ar+zh
  r_phone:     {en: "Phone", es: "TelÃ©fono", ar: "Ø§Ù„Ù‡Ø§ØªÙ", "zh-CN": "ç”µè¯", "zh-TW": "é›»è©±"}, // TODO-REVIEW es+ar+zh
  r_email:     {en: "Email", es: "Correo electrÃ³nico", ar: "Ø§Ù„Ø¨Ø±ÙŠØ¯ Ø§Ù„Ø¥Ù„ÙƒØªØ±ÙˆÙ†ÙŠ", "zh-CN": "ç”µå­é‚®ä»¶", "zh-TW": "é›»å­éƒµä»¶"}, // TODO-REVIEW es+ar+zh
  r_fallback:  {en: "Shown in English: the translated text did not pass the number check.", es: "Se muestra en inglÃ©s: el texto traducido no pasÃ³ la verificaciÃ³n de nÃºmeros.", ar: "Ù…Ø¹Ø±ÙˆØ¶ Ø¨Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©: Ø§Ù„Ù†Øµ Ø§Ù„Ù…ØªØ±Ø¬Ù… Ù„Ù… ÙŠØ¬ØªØ² ÙØ­Øµ Ø§Ù„Ø£Ø±Ù‚Ø§Ù….", "zh-CN": "ä»¥è‹±æ–‡æ˜¾ç¤ºï¼šç¿»è¯‘åŽçš„æ–‡å­—æœªé€šè¿‡æ•°å­—æ£€æŸ¥ã€‚", "zh-TW": "ä»¥è‹±æ–‡é¡¯ç¤ºï¼šç¿»è­¯å¾Œçš„æ–‡å­—æœªé€šéŽæ•¸å­—æª¢æŸ¥ã€‚"}, // TODO-REVIEW es+ar+zh
  r_policy_en: {en: "Policy text is shown in English, as the hospital wrote it.", es: "El texto de la polÃ­tica se muestra en inglÃ©s, como lo escribiÃ³ el hospital.", ar: "Ù†Øµ Ø§Ù„Ø³ÙŠØ§Ø³Ø© Ù…Ø¹Ø±ÙˆØ¶ Ø¨Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ© ÙƒÙ…Ø§ ÙƒØªØ¨Ù‡ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰.", "zh-CN": "æ”¿ç­–æ–‡æœ¬æŒ‰åŒ»é™¢åŽŸæ–‡ä»¥è‹±æ–‡æ˜¾ç¤ºã€‚", "zh-TW": "æ”¿ç­–æ–‡æœ¬ä¾é†«é™¢åŽŸæ–‡ä»¥è‹±æ–‡é¡¯ç¤ºã€‚"}, // TODO-REVIEW es+ar+zh
  r_see_en:    {en: "Show in English", es: "Ver en inglÃ©s", ar: "Ø¹Ø±Ø¶ Ø¨Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©", "zh-CN": "æ˜¾ç¤ºè‹±æ–‡", "zh-TW": "é¡¯ç¤ºè‹±æ–‡"}, // TODO-REVIEW es+ar+zh
  r_see_native:{en: "Show in my language", es: "Ver en mi idioma", ar: "Ø¹Ø±Ø¶ Ø¨Ù„ØºØªÙŠ", "zh-CN": "æ˜¾ç¤ºæˆ‘çš„è¯­è¨€", "zh-TW": "é¡¯ç¤ºæˆ‘çš„èªžè¨€"}, // TODO-REVIEW es+ar+zh
  r_packet:    {en: "Create my application packet", es: "Crear mi paquete de solicitud", ar: "Ø£Ù†Ø´Ø¦ Ø­Ø²Ù…Ø© Ø·Ù„Ø¨ÙŠ", "zh-CN": "åˆ›å»ºæˆ‘çš„ç”³è¯·ææ–™åŒ…", "zh-TW": "å»ºç«‹æˆ‘çš„ç”³è«‹è³‡æ–™åŒ…"}, // TODO-REVIEW es+ar+zh
  r_no_packet: {en: "Not eligible under this policy. No application packet is made. Ask about the payment plan.", es: "No califica segÃºn esta polÃ­tica. No se crea un paquete de solicitud. Pregunte por el plan de pagos.", ar: "ØºÙŠØ± Ù…Ø¤Ù‡Ù„ Ø¨Ø­Ø³Ø¨ Ù‡Ø°Ù‡ Ø§Ù„Ø³ÙŠØ§Ø³Ø©. Ù„Ø§ ØªÙÙ†Ø´Ø£ Ø­Ø²Ù…Ø© Ø·Ù„Ø¨. Ø§Ø³Ø£Ù„ Ø¹Ù† Ø®Ø·Ø© Ø§Ù„Ø³Ø¯Ø§Ø¯.", "zh-CN": "æ ¹æ®æœ¬æ”¿ç­–ä¸ç¬¦åˆèµ„æ ¼ï¼Œä¸ä¼šç”Ÿæˆç”³è¯·ææ–™åŒ…ã€‚è¯·å’¨è¯¢ä»˜æ¬¾è®¡åˆ’ã€‚", "zh-TW": "æ ¹æ“šæœ¬æ”¿ç­–ä¸ç¬¦åˆè³‡æ ¼ï¼Œä¸æœƒç”¢ç”Ÿç”³è«‹è³‡æ–™åŒ…ã€‚è«‹æ´½è©¢ä»˜æ¬¾è¨ˆç•«ã€‚"}, // TODO-REVIEW es+ar+zh
  restart:     {en: "Start over", es: "Empezar de nuevo", ar: "Ø§Ø¨Ø¯Ø£ Ù…Ù† Ø¬Ø¯ÙŠØ¯", "zh-CN": "é‡æ–°å¼€å§‹", "zh-TW": "é‡æ–°é–‹å§‹"}, // TODO-REVIEW es+ar+zh
  p_title:     {en: "Your application packet", es: "Su paquete de solicitud", ar: "Ø­Ø²Ù…Ø© Ø·Ù„Ø¨Ùƒ", "zh-CN": "æ‚¨çš„ç”³è¯·ææ–™åŒ…", "zh-TW": "æ‚¨çš„ç”³è«‹è³‡æ–™åŒ…"}, // TODO-REVIEW es+ar+zh
  p_print:     {en: "Print", es: "Imprimir", ar: "Ø·Ø¨Ø§Ø¹Ø©", "zh-CN": "æ‰“å°", "zh-TW": "åˆ—å°"}, // TODO-REVIEW es+ar+zh
  p_sub:       {en: "You send this yourself. The hospital makes the final decision.", es: "Usted lo envÃ­a por su cuenta. El hospital toma la decisiÃ³n final.", ar: "Ø£Ù†Øª Ù…Ù† ÙŠØ±Ø³Ù„Ù‡ Ø¨Ù†ÙØ³Ùƒ. Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ù‡Ùˆ Ù…Ù† ÙŠØªØ®Ø° Ø§Ù„Ù‚Ø±Ø§Ø± Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠ.", "zh-CN": "ç”±æ‚¨è‡ªè¡Œå¯„å‡ºã€‚æœ€ç»ˆå†³å®šç”±åŒ»é™¢åšå‡ºã€‚", "zh-TW": "ç”±æ‚¨è‡ªè¡Œå¯„å‡ºã€‚æœ€çµ‚æ±ºå®šç”±é†«é™¢åšå‡ºã€‚"}, // TODO-REVIEW es+ar+zh
  src:         {en: "Source", es: "Fuente", ar: "Ø§Ù„Ù…ØµØ¯Ø±", "zh-CN": "æ¥æº", "zh-TW": "ä¾†æº"}, // TODO-REVIEW es+ar+zh
  page:        {en: "page", es: "pÃ¡gina", ar: "ØµÙØ­Ø©", "zh-CN": "é¡µ", "zh-TW": "é "}, // TODO-REVIEW es+ar+zh
  effective:   {en: "effective", es: "vigente desde", ar: "Ø³Ø§Ø±ÙŠ Ù…Ù†", "zh-CN": "ç”Ÿæ•ˆæ—¥æœŸ", "zh-TW": "ç”Ÿæ•ˆæ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  err_generic: {en: "Something went wrong. Please try again.", es: "Algo saliÃ³ mal. IntÃ©ntelo de nuevo.", ar: "Ø­Ø¯Ø« Ø®Ø·Ø£ Ù…Ø§. Ø­Ø§ÙˆÙ„ Ù…Ø±Ø© Ø£Ø®Ø±Ù‰.", "zh-CN": "å‡ºäº†ç‚¹é—®é¢˜ã€‚è¯·é‡è¯•ã€‚", "zh-TW": "å‡ºäº†é»žå•é¡Œã€‚è«‹é‡è©¦ã€‚"}, // TODO-REVIEW es+ar+zh
  ai_note:     {en: "Written by AI from the English facts above; every number was checked automatically. The English is what counts.", "zh-CN": "æ­¤æ–‡æœ¬ç”± AI æ ¹æ®ä¸Šæ–¹çš„è‹±æ–‡äº‹å®žæ’°å†™ï¼›æ¯ä¸ªæ•°å­—éƒ½å·²è‡ªåŠ¨æ ¸å¯¹ã€‚ä»¥è‹±æ–‡ä¸ºå‡†ã€‚", "zh-TW": "æ­¤æ–‡å­—ç”± AI æ ¹æ“šä¸Šæ–¹çš„è‹±æ–‡äº‹å¯¦æ’°å¯«ï¼›æ¯å€‹æ•¸å­—éƒ½å·²è‡ªå‹•æ ¸å°ã€‚ä»¥è‹±æ–‡ç‚ºæº–ã€‚", es: "Texto escrito por IA a partir de los datos en inglÃ©s; cada nÃºmero se verificÃ³ automÃ¡ticamente. El texto en inglÃ©s es el que vale.", ar: "ÙƒØªØ¨ Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ Ù‡Ø°Ø§ Ø§Ù„Ù†Øµ Ù…Ù† Ø§Ù„Ø­Ù‚Ø§Ø¦Ù‚ Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©Ø› ÙˆØªÙ… Ø§Ù„ØªØ­Ù‚Ù‚ Ù…Ù† ÙƒÙ„ Ø±Ù‚Ù… ØªÙ„Ù‚Ø§Ø¦ÙŠÙ‹Ø§. Ø§Ù„Ù†Øµ Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠ Ù‡Ùˆ Ø§Ù„Ù…Ø¹ØªÙ…Ø¯."}, // TODO-REVIEW es+ar+zh
  err_invalid: {en: "Check the values: they are missing or not valid.", es: "Revise los valores: faltan o no son vÃ¡lidos.", ar: "ØªØ­Ù‚Ù‚ Ù…Ù† Ø§Ù„Ù‚ÙŠÙ…: ÙÙ‡ÙŠ Ù†Ø§Ù‚ØµØ© Ø£Ùˆ ØºÙŠØ± ØµØ§Ù„Ø­Ø©.", "zh-CN": "è¯·æ£€æŸ¥è¾“å…¥çš„å€¼ï¼šç¼ºå¤±æˆ–æ— æ•ˆã€‚", "zh-TW": "è«‹æª¢æŸ¥è¼¸å…¥çš„å€¼ï¼šç¼ºæ¼æˆ–ç„¡æ•ˆã€‚"}, // TODO-REVIEW es+ar+zh
  err_too_big: {en: "This photo is larger than 8 MB. Take a smaller photo, or type the fields in by hand.", es: "Esta foto pesa mÃ¡s de 8 MB. Tome una foto mÃ¡s pequeÃ±a o escriba los campos a mano.", ar: "Ø­Ø¬Ù… Ù‡Ø°Ù‡ Ø§Ù„ØµÙˆØ±Ø© Ø£ÙƒØ¨Ø± Ù…Ù† 8 Ù…ÙŠØºØ§Ø¨Ø§ÙŠØª. Ø§Ù„ØªÙ‚Ø· ØµÙˆØ±Ø© Ø£ØµØºØ± Ø£Ùˆ Ø§ÙƒØªØ¨ Ø§Ù„Ø­Ù‚ÙˆÙ„ ÙŠØ¯ÙˆÙŠÙ‹Ø§.", "zh-CN": "è¿™å¼ ç…§ç‰‡è¶…è¿‡ 8 MBã€‚è¯·æ‹ä¸€å¼ è¾ƒå°çš„ç…§ç‰‡ï¼Œæˆ–æ‰‹åŠ¨å¡«å†™å„å­—æ®µã€‚", "zh-TW": "é€™å¼µç…§ç‰‡è¶…éŽ 8 MBã€‚è«‹æ‹ä¸€å¼µè¼ƒå°çš„ç…§ç‰‡ï¼Œæˆ–æ‰‹å‹•å¡«å¯«å„æ¬„ä½ã€‚"}, // TODO-REVIEW es+ar+zh
  err_type:    {en: "Upload a PNG or JPEG photo, or type the fields in by hand.", es: "Suba una foto PNG o JPEG, o escriba los campos a mano.", ar: "Ø§Ø±ÙØ¹ ØµÙˆØ±Ø© Ø¨ØµÙŠØºØ© PNG Ø£Ùˆ JPEGØŒ Ø£Ùˆ Ø§ÙƒØªØ¨ Ø§Ù„Ø­Ù‚ÙˆÙ„ ÙŠØ¯ÙˆÙŠÙ‹Ø§.", "zh-CN": "è¯·ä¸Šä¼  PNG æˆ– JPEG ç…§ç‰‡ï¼Œæˆ–æ‰‹åŠ¨å¡«å†™å„å­—æ®µã€‚", "zh-TW": "è«‹ä¸Šå‚³ PNG æˆ– JPEG ç…§ç‰‡ï¼Œæˆ–æ‰‹å‹•å¡«å¯«å„æ¬„ä½ã€‚"}, // TODO-REVIEW es+ar+zh
  err_busy:    {en: "Too many requests right now. Wait a minute and try again.", es: "Hay demasiadas solicitudes en este momento. Espere un minuto e intÃ©ntelo de nuevo.", ar: "Ù‡Ù†Ø§Ùƒ Ø·Ù„Ø¨Ø§Øª ÙƒØ«ÙŠØ±Ø© Ø§Ù„Ø¢Ù†. Ø§Ù†ØªØ¸Ø± Ø¯Ù‚ÙŠÙ‚Ø© Ø«Ù… Ø­Ø§ÙˆÙ„ Ù…Ø±Ø© Ø£Ø®Ø±Ù‰.", "zh-CN": "ç›®å‰è¯·æ±‚è¿‡å¤šã€‚è¯·ç­‰ä¸€åˆ†é’ŸåŽå†è¯•ã€‚", "zh-TW": "ç›®å‰è«‹æ±‚éŽå¤šã€‚è«‹ç­‰ä¸€åˆ†é˜å¾Œå†è©¦ã€‚"}, // TODO-REVIEW es+ar+zh
  r_policy_used:{en: "This estimate uses the policy of {name}.", es: "Esta estimaciÃ³n usa la polÃ­tica de {name}.", ar: "ÙŠØ³ØªØ®Ø¯Ù… Ù‡Ø°Ø§ Ø§Ù„ØªÙ‚Ø¯ÙŠØ± Ø³ÙŠØ§Ø³Ø© {name}.", "zh-CN": "æ­¤ä¼°ç®—ä½¿ç”¨ {name} çš„æ”¿ç­–ã€‚", "zh-TW": "æ­¤ä¼°ç®—ä½¿ç”¨ {name} çš„æ”¿ç­–ã€‚"}, // TODO-REVIEW es+ar+zh
  r_mismatch_title:{en: "Different hospital", es: "Hospital distinto", ar: "Ù…Ø³ØªØ´ÙÙ‰ Ù…Ø®ØªÙ„Ù", "zh-CN": "ä¸åŒçš„åŒ»é™¢", "zh-TW": "ä¸åŒçš„é†«é™¢"}, // TODO-REVIEW es+ar+zh
  r_mismatch_real:{en: "Your bills name a different hospital. This estimate uses Vanderbilt University Medical Center's published policy, so it is not about your hospital.", es: "Sus facturas mencionan otro hospital. Este cÃ¡lculo usa la polÃ­tica publicada de Vanderbilt University Medical Center, asÃ­ que no se refiere a su hospital.", ar: "ØªØ°ÙƒØ± ÙÙˆØ§ØªÙŠØ±Ùƒ Ù…Ø³ØªØ´ÙÙ‰ Ù…Ø®ØªÙ„ÙÙ‹Ø§. ÙŠØ³ØªØ®Ø¯Ù… Ù‡Ø°Ø§ Ø§Ù„ØªÙ‚Ø¯ÙŠØ± Ø§Ù„Ø³ÙŠØ§Ø³Ø© Ø§Ù„Ù…Ù†Ø´ÙˆØ±Ø© Ù„Ù…Ø±ÙƒØ² Vanderbilt University Medical CenterØŒ Ù„Ø°Ø§ ÙÙ‡Ùˆ Ù„Ø§ ÙŠØ®Øµ Ù…Ø³ØªØ´ÙØ§Ùƒ.", "zh-CN": "æ‚¨çš„è´¦å•ä¸Šæ˜¯å¦ä¸€å®¶åŒ»é™¢ã€‚æ­¤ä¼°ç®—ä½¿ç”¨ Vanderbilt University Medical Center å…¬å¸ƒçš„æ”¿ç­–ï¼Œå› æ­¤ä¸é€‚ç”¨äºŽæ‚¨çš„åŒ»é™¢ã€‚", "zh-TW": "æ‚¨çš„å¸³å–®ä¸Šæ˜¯å¦ä¸€å®¶é†«é™¢ã€‚æ­¤ä¼°ç®—ä½¿ç”¨ Vanderbilt University Medical Center å…¬å¸ƒçš„æ”¿ç­–ï¼Œå› æ­¤ä¸é©ç”¨æ–¼æ‚¨çš„é†«é™¢ã€‚"}, // TODO-REVIEW es+ar+zh; audit 5: replaces r_mismatch, which wrongly called the policy synthetic
  r_conditions:{en: "What the hospital also checks (not in this estimate)", es: "Lo que el hospital tambiÃ©n revisa (no incluido en esta estimaciÃ³n)", ar: "Ù…Ø§ ÙŠØªØ­Ù‚Ù‚ Ù…Ù†Ù‡ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ø£ÙŠØ¶Ù‹Ø§ (ØºÙŠØ± Ù…Ø´Ù…ÙˆÙ„ ÙÙŠ Ù‡Ø°Ø§ Ø§Ù„ØªÙ‚Ø¯ÙŠØ±)", "zh-CN": "åŒ»é™¢è¿˜ä¼šæ ¸æŸ¥çš„å†…å®¹ï¼ˆä¸åœ¨æ­¤ä¼°ç®—ä¸­ï¼‰", "zh-TW": "é†«é™¢é‚„æœƒæ ¸æŸ¥çš„å…§å®¹ï¼ˆä¸åœ¨æ­¤ä¼°ç®—ä¸­ï¼‰"}, // TODO-REVIEW es+ar+zh
  r_mismatch_any:{en: "Your bill names a hospital this demo has no policy for, so we cannot estimate it. The demo has the published policies of Vanderbilt University Medical Center and Ascension Saint Thomas. Ask your hospital for its own financial assistance policy.", es: "Su factura menciona un hospital cuya polÃ­tica no estÃ¡ en esta demostraciÃ³n, asÃ­ que no podemos hacer una estimaciÃ³n. La demostraciÃ³n tiene las polÃ­ticas publicadas de Vanderbilt University Medical Center y Ascension Saint Thomas. Pida a su hospital su propia polÃ­tica de asistencia financiera.", ar: "ØªØ°ÙƒØ± ÙØ§ØªÙˆØ±ØªÙƒ Ù…Ø³ØªØ´ÙÙ‰ Ù„Ø§ ØªØªÙˆÙØ± Ø³ÙŠØ§Ø³ØªÙ‡ ÙÙŠ Ù‡Ø°Ø§ Ø§Ù„Ø¹Ø±Ø¶ Ø§Ù„ØªØ¬Ø±ÙŠØ¨ÙŠØŒ Ù„Ø°Ø§ Ù„Ø§ ÙŠÙ…ÙƒÙ†Ù†Ø§ ØªÙ‚Ø¯ÙŠÙ… ØªÙ‚Ø¯ÙŠØ±. ÙŠØªØ¶Ù…Ù† Ø§Ù„Ø¹Ø±Ø¶ Ø§Ù„Ø³ÙŠØ§Ø³Ø§Øª Ø§Ù„Ù…Ù†Ø´ÙˆØ±Ø© Ù„Ù€ Vanderbilt University Medical Center Ùˆ Ascension Saint Thomas. Ø§Ø·Ù„Ø¨ Ù…Ù† Ù…Ø³ØªØ´ÙØ§Ùƒ Ø³ÙŠØ§Ø³Ø© Ø§Ù„Ù…Ø³Ø§Ø¹Ø¯Ø© Ø§Ù„Ù…Ø§Ù„ÙŠØ© Ø§Ù„Ø®Ø§ØµØ© Ø¨Ù‡.", "zh-CN": "æ‚¨è´¦å•ä¸Šçš„åŒ»é™¢ä¸åœ¨æœ¬æ¼”ç¤ºçš„æ”¿ç­–èŒƒå›´å†…ï¼Œå› æ­¤æˆ‘ä»¬æ— æ³•ä¼°ç®—ã€‚æœ¬æ¼”ç¤ºåŒ…å« Vanderbilt University Medical Center å’Œ Ascension Saint Thomas å…¬å¸ƒçš„æ”¿ç­–ã€‚è¯·å‘æ‚¨çš„åŒ»é™¢ç´¢å–å…¶è´¢åŠ¡æ´åŠ©æ”¿ç­–ã€‚", "zh-TW": "æ‚¨å¸³å–®ä¸Šçš„é†«é™¢ä¸åœ¨æœ¬ç¤ºç¯„çš„æ”¿ç­–ç¯„åœå…§ï¼Œå› æ­¤æˆ‘å€‘ç„¡æ³•ä¼°ç®—ã€‚æœ¬ç¤ºç¯„åŒ…å« Vanderbilt University Medical Center å’Œ Ascension Saint Thomas å…¬å¸ƒçš„æ”¿ç­–ã€‚è«‹å‘æ‚¨çš„é†«é™¢ç´¢å–å…¶è²¡å‹™æ´åŠ©æ”¿ç­–ã€‚"}, // TODO-REVIEW es+ar+zh
  r_other_route:{en: "Your income is above this hospital's income tiers. The hospital may still help another way - see what it also checks below. Ask the hospital; this app does not make a packet for that.", es: "Su ingreso estÃ¡ por encima de los niveles de ingreso de este hospital. El hospital aÃºn podrÃ­a ayudarle de otra forma: vea abajo lo que tambiÃ©n revisa. Pregunte al hospital; esta aplicaciÃ³n no crea un paquete para eso.", ar: "Ø¯Ø®Ù„Ùƒ Ø£Ø¹Ù„Ù‰ Ù…Ù† Ø´Ø±Ø§Ø¦Ø­ Ø§Ù„Ø¯Ø®Ù„ ÙÙŠ Ù‡Ø°Ø§ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰. Ù‚Ø¯ ÙŠØ³Ø§Ø¹Ø¯Ùƒ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ø¨Ø·Ø±ÙŠÙ‚Ø© Ø£Ø®Ø±Ù‰ØŒ Ø§Ù†Ø¸Ø± Ø£Ø¯Ù†Ø§Ù‡ Ù…Ø§ ÙŠØªØ­Ù‚Ù‚ Ù…Ù†Ù‡ Ø£ÙŠØ¶Ù‹Ø§. Ø§Ø³Ø£Ù„ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰Ø› Ù‡Ø°Ø§ Ø§Ù„ØªØ·Ø¨ÙŠÙ‚ Ù„Ø§ ÙŠÙ†Ø´Ø¦ Ø­Ø²Ù…Ø© Ù„Ø°Ù„Ùƒ.", "zh-CN": "æ‚¨çš„æ”¶å…¥é«˜äºŽè¯¥åŒ»é™¢çš„æ”¶å…¥æ¡£æ¬¡ã€‚åŒ»é™¢ä»å¯èƒ½ä»¥å…¶ä»–æ–¹å¼æä¾›å¸®åŠ©ï¼Œè¯·çœ‹ä¸‹æ–¹åŒ»é™¢è¿˜ä¼šæ ¸æŸ¥çš„å†…å®¹ã€‚è¯·å’¨è¯¢åŒ»é™¢ï¼›æœ¬åº”ç”¨ä¸ä¼šä¸ºæ­¤ç”Ÿæˆç”³è¯·ææ–™ã€‚", "zh-TW": "æ‚¨çš„æ”¶å…¥é«˜æ–¼è©²é†«é™¢çš„æ”¶å…¥ç´šè·ã€‚é†«é™¢ä»å¯èƒ½ä»¥å…¶ä»–æ–¹å¼æä¾›å”åŠ©ï¼Œè«‹çœ‹ä¸‹æ–¹é†«é™¢é‚„æœƒæ ¸æŸ¥çš„å…§å®¹ã€‚è«‹æ´½è©¢é†«é™¢ï¼›æœ¬æ‡‰ç”¨ç¨‹å¼ä¸æœƒç‚ºæ­¤ç”¢ç”Ÿç”³è«‹è³‡æ–™ã€‚"}, // TODO-REVIEW es+ar+zh
  help_title: {en: "Want a person to help?", es: "Â¿Quiere que una persona le ayude?", ar: "Ù‡Ù„ ØªØ±ÙŠØ¯ Ø£Ù† ÙŠØ³Ø§Ø¹Ø¯Ùƒ Ø´Ø®ØµØŸ", "zh-CN": "æƒ³æ‰¾äººå¸®å¿™å—ï¼Ÿ", "zh-TW": "æƒ³æ‰¾äººå¹«å¿™å—Žï¼Ÿ"}, // TODO-REVIEW es+ar+zh
  help_note:  {en: "These offices and groups help for free. Billo does not send them anything.", es: "Estas oficinas y grupos ayudan gratis. Billo no les envÃ­a nada.", ar: "ØªØ³Ø§Ø¹Ø¯ Ù‡Ø°Ù‡ Ø§Ù„Ù…ÙƒØ§ØªØ¨ ÙˆØ§Ù„Ø¬Ù‡Ø§Øª Ù…Ø¬Ø§Ù†Ù‹Ø§. Ù„Ø§ ÙŠØ±Ø³Ù„ Billo Ø¥Ù„ÙŠÙ‡Ø§ Ø£ÙŠ Ø´ÙŠØ¡.", "zh-CN": "è¿™äº›åŠžå…¬å®¤å’Œæœºæž„å…è´¹æä¾›å¸®åŠ©ã€‚Billo ä¸ä¼šå‘å®ƒä»¬å‘é€ä»»ä½•ä¿¡æ¯ã€‚", "zh-TW": "é€™äº›è¾¦å…¬å®¤å’Œæ©Ÿæ§‹å…è²»æä¾›å”åŠ©ã€‚Billo ä¸æœƒå‘å®ƒå€‘å‚³é€ä»»ä½•è³‡è¨Šã€‚"}, // TODO-REVIEW es+ar+zh
  r_deadline_passed:{en: "This date has passed. Ask the hospital whether it will still accept your application.", es: "Esta fecha ya pasÃ³. Pregunte al hospital si todavÃ­a aceptarÃ¡ su solicitud.", ar: "Ù„Ù‚Ø¯ Ù…Ø¶Ù‰ Ù‡Ø°Ø§ Ø§Ù„ØªØ§Ø±ÙŠØ®. Ø§Ø³Ø£Ù„ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ù‡Ù„ Ø³ÙŠÙ‚Ø¨Ù„ Ø·Ù„Ø¨Ùƒ Ø±ØºÙ… Ø°Ù„Ùƒ.", "zh-CN": "è¿™ä¸ªæ—¥æœŸå·²ç»è¿‡äº†ã€‚è¯·è¯¢é—®åŒ»é™¢æ˜¯å¦ä»ä¼šæŽ¥å—æ‚¨çš„ç”³è¯·ã€‚", "zh-TW": "é€™å€‹æ—¥æœŸå·²ç¶“éŽäº†ã€‚è«‹è©¢å•é†«é™¢æ˜¯å¦ä»æœƒæŽ¥å—æ‚¨çš„ç”³è«‹ã€‚"}, // TODO-REVIEW es+ar+zh
  income_hint: {en: "Type the amount in US dollars, like 38000 or 38,000.50.", es: "Escriba el monto en dÃ³lares de EE. UU., como 38000 o 38,000.50.", ar: "Ø§ÙƒØªØ¨ Ø§Ù„Ù…Ø¨Ù„Øº Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø± Ø§Ù„Ø£Ù…Ø±ÙŠÙƒÙŠØŒ Ù…Ø«Ù„ 38000 Ø£Ùˆ 38,000.50.", "zh-CN": "è¯·ç”¨ç¾Žå…ƒå¡«å†™é‡‘é¢ï¼Œä¾‹å¦‚ 38000 æˆ– 38,000.50ã€‚", "zh-TW": "è«‹ç”¨ç¾Žå…ƒå¡«å¯«é‡‘é¡ï¼Œä¾‹å¦‚ 38000 æˆ– 38,000.50ã€‚"}, // TODO-REVIEW es+ar+zh
  home_open:   {en: "All bills from this visit", es: "Todas las facturas de esta visita", ar: "Ø¬Ù…ÙŠØ¹ ÙÙˆØ§ØªÙŠØ± Ù‡Ø°Ù‡ Ø§Ù„Ø²ÙŠØ§Ø±Ø©", "zh-CN": "æœ¬æ¬¡å°±è¯Šçš„æ‰€æœ‰è´¦å•", "zh-TW": "æœ¬æ¬¡å°±è¨ºçš„æ‰€æœ‰å¸³å–®"}, // TODO-REVIEW es+ar+zh
  load_home:   {en: "Adding up all the bills...", es: "Sumando todas las facturas...", ar: "Ø¬Ø§Ø±Ù Ø¬Ù…Ø¹ ÙƒÙ„ Ø§Ù„ÙÙˆØ§ØªÙŠØ±...", "zh-CN": "æ­£åœ¨æ±‡æ€»æ‰€æœ‰è´¦å•...", "zh-TW": "æ­£åœ¨å½™ç¸½æ‰€æœ‰å¸³å–®..."}, // TODO-REVIEW es+ar+zh
  home_title:  {en: "All bills from this visit", es: "Todas las facturas de esta visita", ar: "Ø¬Ù…ÙŠØ¹ ÙÙˆØ§ØªÙŠØ± Ù‡Ø°Ù‡ Ø§Ù„Ø²ÙŠØ§Ø±Ø©", "zh-CN": "æœ¬æ¬¡å°±è¯Šçš„æ‰€æœ‰è´¦å•", "zh-TW": "æœ¬æ¬¡å°±è¨ºçš„æ‰€æœ‰å¸³å–®"}, // TODO-REVIEW es+ar+zh
  home_estimate:{en: "Up to {amt} could be reduced if the hospital approves.", es: "Hasta {amt} podrÃ­an reducirse si el hospital lo aprueba.", ar: "Ù‚Ø¯ ÙŠØµÙ„ Ø§Ù„ØªØ®ÙÙŠØ¶ Ø¥Ù„Ù‰ {amt} Ø¥Ø°Ø§ ÙˆØ§ÙÙ‚ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰.", "zh-CN": "å¦‚æžœåŒ»é™¢æ‰¹å‡†ï¼Œæœ€å¤šå¯å‡å… {amt}ã€‚", "zh-TW": "å¦‚æžœé†«é™¢æ ¸å‡†ï¼Œæœ€å¤šå¯æ¸›å… {amt}ã€‚"}, // TODO-REVIEW es+ar+zh
  home_estimate_note:{en: "Estimate. Synthetic bills. The hospital decides.", es: "EstimaciÃ³n. Facturas sintÃ©ticas. El hospital decide.", ar: "ØªÙ‚Ø¯ÙŠØ±. ÙÙˆØ§ØªÙŠØ± Ø§ØµØ·Ù†Ø§Ø¹ÙŠØ©. Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ù‡Ùˆ Ù…Ù† ÙŠÙ‚Ø±Ø±.", "zh-CN": "ä¼°ç®—ã€‚åˆæˆè´¦å•ã€‚ç”±åŒ»é™¢å†³å®šã€‚", "zh-TW": "ä¼°ç®—ã€‚åˆæˆå¸³å–®ã€‚ç”±é†«é™¢æ±ºå®šã€‚"}, // TODO-REVIEW es+ar+zh
  home_not_eligible:{en: "Not eligible under this policy. Ask the hospital about a payment plan.", es: "No califica segÃºn esta polÃ­tica. Pregunte al hospital por un plan de pagos.", ar: "ØºÙŠØ± Ù…Ø¤Ù‡Ù„ Ø¨Ø­Ø³Ø¨ Ù‡Ø°Ù‡ Ø§Ù„Ø³ÙŠØ§Ø³Ø©. Ø§Ø³Ø£Ù„ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ø¹Ù† Ø®Ø·Ø© Ø³Ø¯Ø§Ø¯.", "zh-CN": "æ ¹æ®æœ¬æ”¿ç­–ä¸ç¬¦åˆèµ„æ ¼ã€‚è¯·å‘åŒ»é™¢å’¨è¯¢ä»˜æ¬¾è®¡åˆ’ã€‚", "zh-TW": "æ ¹æ“šæœ¬æ”¿ç­–ä¸ç¬¦åˆè³‡æ ¼ã€‚è«‹å‘é†«é™¢æ´½è©¢ä»˜æ¬¾è¨ˆç•«ã€‚"}, // TODO-REVIEW es+ar+zh
  home_one_approval:{en: "One approval may cover all {n} bills.", es: "Una sola aprobaciÃ³n puede cubrir las {n} facturas.", ar: "Ù‚Ø¯ ØªØºØ·ÙŠ Ù…ÙˆØ§ÙÙ‚Ø© ÙˆØ§Ø­Ø¯Ø© Ø¬Ù…ÙŠØ¹ Ø§Ù„ÙÙˆØ§ØªÙŠØ± Ø§Ù„Ù€ {n}.", "zh-CN": "ä¸€æ¬¡æ‰¹å‡†å¯èƒ½æ¶µç›–å…¨éƒ¨ {n} ä»½è´¦å•ã€‚", "zh-TW": "ä¸€æ¬¡æ ¸å‡†å¯èƒ½æ¶µè“‹å…¨éƒ¨ {n} ä»½å¸³å–®ã€‚"}, // TODO-REVIEW es+ar+zh
  home_yours:  {en: "(your bill)", es: "(su factura)", ar: "(ÙØ§ØªÙˆØ±ØªÙƒ)", "zh-CN": "ï¼ˆæ‚¨çš„è´¦å•ï¼‰", "zh-TW": "ï¼ˆæ‚¨çš„å¸³å–®ï¼‰"}, // TODO-REVIEW es+ar+zh
  home_bill_line:{en: "{amount}, statement date {date}", es: "{amount}, fecha del estado de cuenta {date}", ar: "{amount}ØŒ ØªØ§Ø±ÙŠØ® Ø§Ù„ÙƒØ´Ù {date}", "zh-CN": "{amount}ï¼Œè´¦å•æ—¥æœŸ {date}", "zh-TW": "{amount}ï¼Œå¸³å–®æ—¥æœŸ {date}"}, // TODO-REVIEW es+ar+zh
  home_bill_deadline:{en: "Apply by {date}", es: "Presente la solicitud antes del {date}", ar: "Ù‚Ø¯Ù‘Ù… Ø§Ù„Ø·Ù„Ø¨ Ù‚Ø¨Ù„ {date}", "zh-CN": "è¯·åœ¨ {date} å‰ç”³è¯·", "zh-TW": "è«‹åœ¨ {date} å‰ç”³è«‹"}, // TODO-REVIEW es+ar+zh
  home_bill_reduction:{en: "Could be reduced by up to {amount}", es: "PodrÃ­a reducirse hasta {amount}", ar: "Ù‚Ø¯ ÙŠÙ†Ø®ÙØ¶ Ø¨Ù…Ø§ ÙŠØµÙ„ Ø¥Ù„Ù‰ {amount}", "zh-CN": "æœ€å¤šå¯å‡å… {amount}", "zh-TW": "æœ€å¤šå¯æ¸›å… {amount}"}, // TODO-REVIEW es+ar+zh
  rem_title:   {en: "Reminders", es: "Recordatorios", ar: "ØªØ°ÙƒÙŠØ±Ø§Øª", "zh-CN": "æé†’", "zh-TW": "æé†’"}, // TODO-REVIEW es+ar+zh
  rem_apply:   {en: "Apply by {date}.", es: "Presente la solicitud antes del {date}.", ar: "Ù‚Ø¯Ù‘Ù… Ø§Ù„Ø·Ù„Ø¨ Ù‚Ø¨Ù„ {date}.", "zh-CN": "è¯·åœ¨ {date} å‰ç”³è¯·ã€‚", "zh-TW": "è«‹åœ¨ {date} å‰ç”³è«‹ã€‚"}, // TODO-REVIEW es+ar+zh
  rem_follow:  {en: "30 days after you apply: if you have no decision yet, call {phone}.", es: "30 dÃ­as despuÃ©s de presentarla: si aÃºn no tiene una decisiÃ³n, llame al {phone}.", ar: "Ø¨Ø¹Ø¯ 30 ÙŠÙˆÙ…Ù‹Ø§ Ù…Ù† Ø§Ù„ØªÙ‚Ø¯ÙŠÙ…: Ø¥Ù† Ù„Ù… ÙŠØµÙ„Ùƒ Ù‚Ø±Ø§Ø±ØŒ Ø§ØªØµÙ„ Ø¹Ù„Ù‰ {phone}.", "zh-CN": "ç”³è¯· 30 å¤©åŽï¼šå¦‚æžœè¿˜æ²¡æœ‰å†³å®šï¼Œè¯·è‡´ç”µ {phone}ã€‚", "zh-TW": "ç”³è«‹ 30 å¤©å¾Œï¼šå¦‚æžœé‚„æ²’æœ‰æ±ºå®šï¼Œè«‹è‡´é›» {phone}ã€‚"}, // TODO-REVIEW es+ar+zh
  rem_reuse:   {en: "Another bill from this hospital? Your answers are reused while this page is open.", es: "Â¿Otra factura de este hospital? Sus respuestas se reutilizan mientras esta pÃ¡gina estÃ© abierta.", ar: "ÙØ§ØªÙˆØ±Ø© Ø£Ø®Ø±Ù‰ Ù…Ù† Ù‡Ø°Ø§ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ØŸ ÙŠÙØ¹Ø§Ø¯ Ø§Ø³ØªØ®Ø¯Ø§Ù… Ø¥Ø¬Ø§Ø¨Ø§ØªÙƒ Ù…Ø§ Ø¯Ø§Ù…Øª Ù‡Ø°Ù‡ Ø§Ù„ØµÙØ­Ø© Ù…ÙØªÙˆØ­Ø©.", "zh-CN": "è¿™å®¶åŒ»é™¢è¿˜æœ‰å…¶ä»–è´¦å•ï¼Ÿæœ¬é¡µé¢æ‰“å¼€æœŸé—´ï¼Œæ‚¨çš„å›žç­”ä¼šè¢«é‡å¤ä½¿ç”¨ã€‚", "zh-TW": "é€™å®¶é†«é™¢é‚„æœ‰å…¶ä»–å¸³å–®ï¼Ÿæœ¬é é¢é–‹å•ŸæœŸé–“ï¼Œæ‚¨çš„å›žç­”æœƒè¢«é‡è¤‡ä½¿ç”¨ã€‚"}, // TODO-REVIEW es+ar+zh
  rem_ics:     {en: "Add to my calendar", es: "Agregar a mi calendario", ar: "Ø£Ø¶Ù Ø¥Ù„Ù‰ ØªÙ‚ÙˆÙŠÙ…ÙŠ", "zh-CN": "æ·»åŠ åˆ°æˆ‘çš„æ—¥åŽ†", "zh-TW": "åŠ å…¥æˆ‘çš„è¡Œäº‹æ›†"}, // TODO-REVIEW es+ar+zh
  ics_deadline:{en: "Billo: apply for financial assistance by today", es: "Billo: presente hoy, a mÃ¡s tardar, la solicitud de asistencia financiera", ar: "Billo: Ù‚Ø¯Ù‘Ù… Ø·Ù„Ø¨ Ø§Ù„Ù…Ø³Ø§Ø¹Ø¯Ø© Ø§Ù„Ù…Ø§Ù„ÙŠØ© Ø§Ù„ÙŠÙˆÙ… ÙƒØ­Ø¯ Ø£Ù‚ØµÙ‰", "zh-CN": "Billoï¼šä»Šå¤©æ˜¯ç”³è¯·ç»æµŽæ´åŠ©çš„æœ€åŽæœŸé™", "zh-TW": "Billoï¼šä»Šå¤©æ˜¯ç”³è«‹è²¡å‹™æ´åŠ©çš„æœ€å¾ŒæœŸé™"}, // TODO-REVIEW es+ar+zh
  ics_follow:  {en: "Billo: follow up on your financial assistance application", es: "Billo: dÃ© seguimiento a su solicitud de asistencia financiera", ar: "Billo: ØªØ§Ø¨Ø¹ Ø·Ù„Ø¨ Ø§Ù„Ù…Ø³Ø§Ø¹Ø¯Ø© Ø§Ù„Ù…Ø§Ù„ÙŠØ©", "zh-CN": "Billoï¼šè·Ÿè¿›æ‚¨çš„ç»æµŽæ´åŠ©ç”³è¯·", "zh-TW": "Billoï¼šè¿½è¹¤æ‚¨çš„è²¡å‹™æ´åŠ©ç”³è«‹"}, // TODO-REVIEW es+ar+zh
  chip_selected:{en: "{name} selected", es: "{name} seleccionado", ar: "ØªÙ… Ø§Ø®ØªÙŠØ§Ø± {name}", "zh-CN": "å·²é€‰æ‹© {name}", "zh-TW": "å·²é¸æ“‡ {name}"}, // TODO-REVIEW es+ar+zh
  qr_alt:      {en: "QR code that opens Billo on a phone", es: "CÃ³digo QR que abre Billo en un telÃ©fono", ar: "Ø±Ù…Ø² QR ÙŠÙØªØ­ Billo Ø¹Ù„Ù‰ Ø§Ù„Ù‡Ø§ØªÙ", "zh-CN": "å¯åœ¨æ‰‹æœºä¸Šæ‰“å¼€ Billo çš„äºŒç»´ç ", "zh-TW": "å¯åœ¨æ‰‹æ©Ÿä¸Šé–‹å•Ÿ Billo çš„ QR ç¢¼"}, // TODO-REVIEW es+ar+zh
  qr2_alt:     {en: "QR code that opens the page of synthetic test bills", es: "CÃ³digo QR que abre la pÃ¡gina de facturas de prueba sintÃ©ticas", ar: "Ø±Ù…Ø² QR ÙŠÙØªØ­ ØµÙØ­Ø© ÙÙˆØ§ØªÙŠØ± Ø§Ù„Ø§Ø®ØªØ¨Ø§Ø± Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠØ©", "zh-CN": "æ‰“å¼€åˆæˆæµ‹è¯•è´¦å•é¡µé¢çš„äºŒç»´ç ", "zh-TW": "é–‹å•Ÿåˆæˆæ¸¬è©¦å¸³å–®é é¢çš„ QR ç¢¼"}, // TODO-REVIEW es+ar+zh
  qr2_caption: {en: "Scan for test bills to try (synthetic)", es: "Escanee para obtener facturas de prueba (sintÃ©ticas)", ar: "Ø§Ù…Ø³Ø­ Ø§Ù„Ø±Ù…Ø² Ù„Ù„Ø­ØµÙˆÙ„ Ø¹Ù„Ù‰ ÙÙˆØ§ØªÙŠØ± Ø§Ø®ØªØ¨Ø§Ø± (Ø§ØµØ·Ù†Ø§Ø¹ÙŠØ©)", "zh-CN": "æ‰«ç èŽ·å–æµ‹è¯•è´¦å•ï¼ˆåˆæˆï¼‰", "zh-TW": "æŽƒæå–å¾—æ¸¬è©¦å¸³å–®ï¼ˆåˆæˆï¼‰"}, // TODO-REVIEW es+ar+zh
  qr_caption:  {en: "Scan to open on a phone", es: "Escanee para abrir en un telÃ©fono", ar: "Ø§Ù…Ø³Ø­ Ø§Ù„Ø±Ù…Ø² Ù„Ù„ÙØªØ­ Ø¹Ù„Ù‰ Ø§Ù„Ù‡Ø§ØªÙ", "zh-CN": "æ‰«ç å³å¯åœ¨æ‰‹æœºä¸Šæ‰“å¼€", "zh-TW": "æŽƒæå³å¯åœ¨æ‰‹æ©Ÿä¸Šé–‹å•Ÿ"}, // TODO-REVIEW es+ar+zh
  theme_auto:  {en: "Theme: auto", es: "Tema: automÃ¡tico", ar: "Ø§Ù„Ø³Ù…Ø©: ØªÙ„Ù‚Ø§Ø¦ÙŠ", "zh-CN": "ä¸»é¢˜ï¼šè‡ªåŠ¨", "zh-TW": "ä¸»é¡Œï¼šè‡ªå‹•"}, // TODO-REVIEW es+ar+zh
  theme_light: {en: "Theme: light", es: "Tema: claro", ar: "Ø§Ù„Ø³Ù…Ø©: ÙØ§ØªØ­", "zh-CN": "ä¸»é¢˜ï¼šæµ…è‰²", "zh-TW": "ä¸»é¡Œï¼šæ·ºè‰²"}, // TODO-REVIEW es+ar+zh
  theme_dark:  {en: "Theme: dark", es: "Tema: oscuro", ar: "Ø§Ù„Ø³Ù…Ø©: Ø¯Ø§ÙƒÙ†", "zh-CN": "ä¸»é¢˜ï¼šæ·±è‰²", "zh-TW": "ä¸»é¡Œï¼šæ·±è‰²"}, // TODO-REVIEW es+ar+zh
  q_minus:     {en: "One fewer person", es: "Una persona menos", ar: "Ø´Ø®Øµ ÙˆØ§Ø­Ø¯ Ø£Ù‚Ù„", "zh-CN": "å‡å°‘ä¸€äºº", "zh-TW": "æ¸›å°‘ä¸€äºº"}, // TODO-REVIEW es+ar+zh
  q_plus:      {en: "One more person", es: "Una persona mÃ¡s", ar: "Ø´Ø®Øµ ÙˆØ§Ø­Ø¯ Ø¥Ø¶Ø§ÙÙŠ", "zh-CN": "å¢žåŠ ä¸€äºº", "zh-TW": "å¢žåŠ ä¸€äºº"}, // TODO-REVIEW es+ar+zh
  why_bill:    {en: "Confirm {n} more field(s) to continue", es: "Confirme {n} campo(s) mÃ¡s para continuar", ar: "Ø£ÙƒÙ‘Ø¯ {n} Ø­Ù‚Ù„ (Ø­Ù‚ÙˆÙ„) Ø¥Ø¶Ø§ÙÙŠØ© Ù„Ù„Ù…ØªØ§Ø¨Ø¹Ø©", "zh-CN": "è¿˜éœ€ç¡®è®¤ {n} ä¸ªå­—æ®µæ‰èƒ½ç»§ç»­", "zh-TW": "é‚„éœ€ç¢ºèª {n} å€‹æ¬„ä½æ‰èƒ½ç¹¼çºŒ"}, // TODO-REVIEW es+ar+zh
  why_q:       {en: "Answer all three questions to continue", es: "Responda las tres preguntas para continuar", ar: "Ø£Ø¬Ø¨ Ø¹Ù† Ø§Ù„Ø£Ø³Ø¦Ù„Ø© Ø§Ù„Ø«Ù„Ø§Ø«Ø© Ù„Ù„Ù…ØªØ§Ø¨Ø¹Ø©", "zh-CN": "è¯·å›žç­”å…¨éƒ¨ä¸‰ä¸ªé—®é¢˜åŽç»§ç»­", "zh-TW": "è«‹å›žç­”å…¨éƒ¨ä¸‰å€‹å•é¡Œå¾Œç¹¼çºŒ"}, // TODO-REVIEW es+ar+zh
  restart_q:   {en: "Start over? Your answers on this page will be cleared.", es: "Â¿Empezar de nuevo? Se borrarÃ¡n sus respuestas en esta pÃ¡gina.", ar: "Ù‡Ù„ ØªØ±ÙŠØ¯ Ø§Ù„Ø¨Ø¯Ø¡ Ù…Ù† Ø¬Ø¯ÙŠØ¯ØŸ Ø³ÙŠØªÙ… Ù…Ø³Ø­ Ø¥Ø¬Ø§Ø¨Ø§ØªÙƒ ÙÙŠ Ù‡Ø°Ù‡ Ø§Ù„ØµÙØ­Ø©.", "zh-CN": "é‡æ–°å¼€å§‹ï¼Ÿæ­¤é¡µé¢ä¸Šçš„å›žç­”å°†è¢«æ¸…é™¤ã€‚", "zh-TW": "é‡æ–°é–‹å§‹ï¼Ÿæ­¤é é¢ä¸Šçš„å›žç­”å°‡è¢«æ¸…é™¤ã€‚"}, // TODO-REVIEW es+ar+zh
  retry:       {en: "Try again", es: "Intentar de nuevo", ar: "Ø­Ø§ÙˆÙ„ Ù…Ø±Ø© Ø£Ø®Ø±Ù‰", "zh-CN": "é‡è¯•", "zh-TW": "é‡è©¦"}, // TODO-REVIEW es+ar+zh
  confirmed_word:{en: "Confirmed", es: "Confirmado", ar: "ØªÙ… Ø§Ù„ØªØ£ÙƒÙŠØ¯", "zh-CN": "å·²ç¡®è®¤", "zh-TW": "å·²ç¢ºèª"}, // TODO-REVIEW es+ar+zh
  machine_note:{en: "Machine translated by Oracle AI. The English line under important text is what counts.", es: "Traducido automÃ¡ticamente por Oracle AI. Lo que cuenta es la lÃ­nea en inglÃ©s bajo los textos importantes.", ar: "ØªÙ…Øª Ø§Ù„ØªØ±Ø¬Ù…Ø© Ø¢Ù„ÙŠÙ‹Ø§ Ø¨ÙˆØ§Ø³Ø·Ø© Oracle AI. Ø§Ù„Ù…Ø¹ØªÙ…Ø¯ Ù‡Ùˆ Ø§Ù„Ø³Ø·Ø± Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠ Ø£Ø³ÙÙ„ Ø§Ù„Ù†ØµÙˆØµ Ø§Ù„Ù…Ù‡Ù…Ø©.", "zh-CN": "ç”± Oracle AI æœºå™¨ç¿»è¯‘ã€‚ä»¥é‡è¦æ–‡å­—ä¸‹æ–¹çš„è‹±æ–‡ä¸ºå‡†ã€‚", "zh-TW": "ç”± Oracle AI æ©Ÿå™¨ç¿»è­¯ã€‚ä»¥é‡è¦æ–‡å­—ä¸‹æ–¹çš„è‹±æ–‡ç‚ºæº–ã€‚"}, // TODO-REVIEW es+ar+zh
  steps_label: {en: "Progress", es: "Progreso", ar: "Ø§Ù„ØªÙ‚Ø¯Ù‘Ù…", "zh-CN": "è¿›åº¦", "zh-TW": "é€²åº¦"}, // TODO-REVIEW es+ar+zh
  ins_medicaid:{en: "TennCare / Medicaid", es: "TennCare / Medicaid", ar: "TennCare / Medicaid", "zh-CN": "TennCare / Medicaid", "zh-TW": "TennCare / Medicaid"}, // TODO-REVIEW es+ar+zh
  lines_title: {en: "Charges on your bill", es: "Cargos en su factura", ar: "Ø§Ù„Ø±Ø³ÙˆÙ… ÙÙŠ ÙØ§ØªÙˆØ±ØªÙƒ", "zh-CN": "è´¦å•ä¸Šçš„æ”¶è´¹é¡¹ç›®", "zh-TW": "å¸³å–®ä¸Šçš„æ”¶è²»é …ç›®"}, // TODO-REVIEW es+ar+zh
  lines_hint:  {en: "Check each charge against your bill. Fix mistakes, remove lines that are not on the bill, and add any that are missing.", es: "Compare cada cargo con su factura. Corrija los errores, elimine las lÃ­neas que no estÃ©n en la factura y agregue las que falten.", ar: "Ù‚Ø§Ø±Ù† ÙƒÙ„ Ø±Ø³Ù… Ø¨ÙØ§ØªÙˆØ±ØªÙƒ. ØµØ­Ù‘Ø­ Ø§Ù„Ø£Ø®Ø·Ø§Ø¡ØŒ ÙˆØ§Ø­Ø°Ù Ø§Ù„Ø£Ø³Ø·Ø± ØºÙŠØ± Ø§Ù„Ù…ÙˆØ¬ÙˆØ¯Ø© ÙÙŠ Ø§Ù„ÙØ§ØªÙˆØ±Ø©ØŒ ÙˆØ£Ø¶Ù Ø£ÙŠ Ø³Ø·Ø± Ù†Ø§Ù‚Øµ.", "zh-CN": "è¯·å¯¹ç…§è´¦å•æ£€æŸ¥æ¯ä¸€é¡¹æ”¶è´¹ã€‚ä¿®æ­£é”™è¯¯ï¼Œåˆ é™¤è´¦å•ä¸Šæ²¡æœ‰çš„è¡Œï¼Œå¹¶è¡¥ä¸Šé—æ¼çš„è¡Œã€‚", "zh-TW": "è«‹å°ç…§å¸³å–®æª¢æŸ¥æ¯ä¸€é …æ”¶è²»ã€‚ä¿®æ­£éŒ¯èª¤ï¼Œåˆªé™¤å¸³å–®ä¸Šæ²’æœ‰çš„åˆ—ï¼Œä¸¦è£œä¸Šéºæ¼çš„åˆ—ã€‚"}, // TODO-REVIEW es+ar+zh
  line_desc:   {en: "Description", es: "DescripciÃ³n", ar: "Ø§Ù„ÙˆØµÙ", "zh-CN": "è¯´æ˜Ž", "zh-TW": "èªªæ˜Ž"}, // TODO-REVIEW es+ar+zh
  line_amt:    {en: "Amount (US dollars)", es: "Monto (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "é‡‘é¢ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "é‡‘é¡ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  line_remove: {en: "Remove", es: "Quitar", ar: "Ø¥Ø²Ø§Ù„Ø©", "zh-CN": "åˆ é™¤", "zh-TW": "åˆªé™¤"}, // TODO-REVIEW es+ar+zh
  line_add:    {en: "Add a line", es: "Agregar una lÃ­nea", ar: "Ø£Ø¶Ù Ø³Ø·Ø±Ù‹Ø§", "zh-CN": "æ·»åŠ ä¸€è¡Œ", "zh-TW": "æ–°å¢žä¸€åˆ—"}, // TODO-REVIEW es+ar+zh
  lines_total: {en: "Total charges (US dollars)", es: "Cargos totales (dÃ³lares)", ar: "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø±Ø³ÙˆÙ… (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "æ€»è´¹ç”¨ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "ç¸½è²»ç”¨ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  lines_paid:  {en: "Payments and adjustments (US dollars)", es: "Pagos y ajustes (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¯ÙÙˆØ¹Ø§Øª ÙˆØ§Ù„ØªØ³ÙˆÙŠØ§Øª (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "ä»˜æ¬¾å’Œè°ƒæ•´ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "ä»˜æ¬¾å’Œèª¿æ•´ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  lines_ok:    {en: "These charges match my bill", es: "Estos cargos coinciden con mi factura", ar: "Ù‡Ø°Ù‡ Ø§Ù„Ø±Ø³ÙˆÙ… ØªØ·Ø§Ø¨Ù‚ ÙØ§ØªÙˆØ±ØªÙŠ", "zh-CN": "è¿™äº›æ”¶è´¹ä¸Žæˆ‘çš„è´¦å•ä¸€è‡´", "zh-TW": "é€™äº›æ”¶è²»èˆ‡æˆ‘çš„å¸³å–®ä¸€è‡´"}, // TODO-REVIEW es+ar+zh
  why_lines:   {en: "Confirm the charges to continue", es: "Confirme los cargos para continuar", ar: "Ø£ÙƒÙ‘Ø¯ Ø§Ù„Ø±Ø³ÙˆÙ… Ù„Ù„Ù…ØªØ§Ø¨Ø¹Ø©", "zh-CN": "è¯·ç¡®è®¤æ”¶è´¹é¡¹ç›®åŽç»§ç»­", "zh-TW": "è«‹ç¢ºèªæ”¶è²»é …ç›®å¾Œç¹¼çºŒ"}, // TODO-REVIEW es+ar+zh
  chk_title:   {en: "Things to ask the hospital about", es: "Cosas para preguntar al hospital", ar: "Ø£Ù…ÙˆØ± Ø§Ø³Ø£Ù„ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ø¹Ù†Ù‡Ø§", "zh-CN": "å¯å‘åŒ»é™¢è¯¢é—®çš„äº‹é¡¹", "zh-TW": "å¯å‘é†«é™¢è©¢å•çš„äº‹é …"}, // TODO-REVIEW es+ar+zh
  chk_total:   {en: "Up to {amount} to ask the hospital about", es: "Hasta {amount} para preguntar al hospital", ar: "Ù…Ø§ ÙŠØµÙ„ Ø¥Ù„Ù‰ {amount} Ù„Ù„Ø§Ø³ØªÙØ³Ø§Ø± Ø¹Ù†Ù‡ Ù…Ù† Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰", "zh-CN": "æœ€å¤š {amount} å¯å‘åŒ»é™¢è¯¢é—®", "zh-TW": "æœ€å¤š {amount} å¯å‘é†«é™¢è©¢å•"}, // TODO-REVIEW es+ar+zh
  chk_none:    {en: "Our checks found no repeated charges, and the math adds up. Simple checks can't prove a bill is right.", es: "Nuestras revisiones no encontraron cargos repetidos y las sumas cuadran. Las revisiones simples no pueden demostrar que una factura sea correcta.", ar: "Ù„Ù… ØªØ¬Ø¯ ÙØ­ÙˆØµØ§ØªÙ†Ø§ Ø±Ø³ÙˆÙ…Ù‹Ø§ Ù…ÙƒØ±Ø±Ø©ØŒ ÙˆØ§Ù„Ø­Ø³Ø§Ø¨Ø§Øª Ù…ØªØ·Ø§Ø¨Ù‚Ø©. Ø§Ù„ÙØ­ÙˆØµ Ø§Ù„Ø¨Ø³ÙŠØ·Ø© Ù„Ø§ ØªØ«Ø¨Øª Ø£Ù† Ø§Ù„ÙØ§ØªÙˆØ±Ø© ØµØ­ÙŠØ­Ø©.", "zh-CN": "æˆ‘ä»¬çš„æ£€æŸ¥æ²¡æœ‰å‘çŽ°é‡å¤æ”¶è´¹ï¼Œé‡‘é¢ä¹Ÿèƒ½å¯¹å¾—ä¸Šã€‚ç®€å•çš„æ£€æŸ¥ä¸èƒ½è¯æ˜Žè´¦å•ä¸€å®šæ­£ç¡®ã€‚", "zh-TW": "æˆ‘å€‘çš„æª¢æŸ¥æ²’æœ‰ç™¼ç¾é‡è¤‡æ”¶è²»ï¼Œé‡‘é¡ä¹Ÿå°å¾—ä¸Šã€‚ç°¡å–®çš„æª¢æŸ¥ç„¡æ³•è­‰æ˜Žå¸³å–®ä¸€å®šæ­£ç¢ºã€‚"}, // TODO-REVIEW es+ar+zh
  chk_safety:  {en: "Found by fixed rules on the charges you confirmed, not by AI. Only the hospital can confirm an error.", es: "Encontrado con reglas fijas sobre los cargos que usted confirmÃ³, no por IA. Solo el hospital puede confirmar un error.", ar: "ØªÙ… Ø§Ù„Ø¹Ø«ÙˆØ± Ø¹Ù„ÙŠÙ‡ Ø¨Ù‚ÙˆØ§Ø¹Ø¯ Ø«Ø§Ø¨ØªØ© Ø¹Ù„Ù‰ Ø§Ù„Ø±Ø³ÙˆÙ… Ø§Ù„ØªÙŠ Ø£ÙƒØ¯ØªÙ‡Ø§ØŒ ÙˆÙ„ÙŠØ³ Ø¨Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ. Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ ÙˆØ­Ø¯Ù‡ ÙŠØ³ØªØ·ÙŠØ¹ ØªØ£ÙƒÙŠØ¯ ÙˆØ¬ÙˆØ¯ Ø®Ø·Ø£.", "zh-CN": "ç”±å›ºå®šè§„åˆ™æ ¹æ®æ‚¨ç¡®è®¤çš„æ”¶è´¹é¡¹ç›®å¾—å‡ºï¼Œå¹¶éž AI åˆ¤æ–­ã€‚åªæœ‰åŒ»é™¢æ‰èƒ½ç¡®è®¤æ˜¯å¦æœ‰é”™è¯¯ã€‚", "zh-TW": "ç”±å›ºå®šè¦å‰‡æ ¹æ“šæ‚¨ç¢ºèªçš„æ”¶è²»é …ç›®å¾—å‡ºï¼Œä¸¦éž AI åˆ¤æ–·ã€‚åªæœ‰é†«é™¢æ‰èƒ½ç¢ºèªæ˜¯å¦æœ‰éŒ¯èª¤ã€‚"}, // TODO-REVIEW es+ar+zh
  chk_letter:  {en: "Create a letter asking the hospital to check this bill", es: "Crear una carta que pida al hospital revisar esta factura", ar: "Ø£Ù†Ø´Ø¦ Ø±Ø³Ø§Ù„Ø© ØªØ·Ù„Ø¨ Ù…Ù† Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰ Ù…Ø±Ø§Ø¬Ø¹Ø© Ù‡Ø°Ù‡ Ø§Ù„ÙØ§ØªÙˆØ±Ø©", "zh-CN": "åˆ›å»ºä¸€å°è¯·åŒ»é™¢æ ¸æŸ¥è¿™ä»½è´¦å•çš„ä¿¡", "zh-TW": "å»ºç«‹ä¸€å°è«‹é†«é™¢æ ¸æŸ¥é€™ä»½å¸³å–®çš„ä¿¡"}, // TODO-REVIEW es+ar+zh
  load_dispute:{en: "Writing your letter...", es: "Escribiendo su carta...", ar: "Ø¬Ø§Ø±Ù ÙƒØªØ§Ø¨Ø© Ø±Ø³Ø§Ù„ØªÙƒ...", "zh-CN": "æ­£åœ¨æ’°å†™æ‚¨çš„ä¿¡å‡½...", "zh-TW": "æ­£åœ¨æ’°å¯«æ‚¨çš„ä¿¡å‡½..."}, // TODO-REVIEW es+ar+zh
  d_title:     {en: "Your letter to the hospital", es: "Su carta al hospital", ar: "Ø±Ø³Ø§Ù„ØªÙƒ Ø¥Ù„Ù‰ Ø§Ù„Ù…Ø³ØªØ´ÙÙ‰", "zh-CN": "æ‚¨ç»™åŒ»é™¢çš„ä¿¡", "zh-TW": "æ‚¨çµ¦é†«é™¢çš„ä¿¡"}, // TODO-REVIEW es+ar+zh
  eob_title:   {en: "Your insurance summary", es: "Su resumen del seguro", ar: "Ù…Ù„Ø®Øµ Ø§Ù„ØªØ£Ù…ÙŠÙ† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ", "zh-CN": "æ‚¨çš„ä¿é™©æ‘˜è¦", "zh-TW": "æ‚¨çš„ä¿éšªæ‘˜è¦"}, // TODO-REVIEW es+ar+zh
  eob_ask:     {en: "Do you have your insurer's summary for this visit? It usually says 'This is not a bill.'", es: "Â¿Tiene el resumen de su aseguradora para esta visita? Suele decir 'Esto no es una factura'.", ar: "Ù‡Ù„ Ù„Ø¯ÙŠÙƒ Ù…Ù„Ø®Øµ Ø´Ø±ÙƒØ© Ø§Ù„ØªØ£Ù…ÙŠÙ† Ù„Ù‡Ø°Ù‡ Ø§Ù„Ø²ÙŠØ§Ø±Ø©ØŸ ÙŠÙƒØªØ¨ Ø¹Ø§Ø¯Ø©Ù‹ Â«Ù‡Ø°Ù‡ Ù„ÙŠØ³Øª ÙØ§ØªÙˆØ±Ø©Â».", "zh-CN": "æ‚¨æœ‰ä¿é™©å…¬å¸é’ˆå¯¹è¿™æ¬¡å°±è¯Šå‘å‡ºçš„è¯´æ˜Žå—ï¼Ÿä¸Šé¢é€šå¸¸å†™ç€â€œè¿™ä¸æ˜¯è´¦å•â€ã€‚", "zh-TW": "æ‚¨æœ‰ä¿éšªå…¬å¸é‡å°é€™æ¬¡å°±è¨ºç™¼å‡ºçš„èªªæ˜Žå—Žï¼Ÿä¸Šé¢é€šå¸¸å¯«è‘—ã€Œé€™ä¸æ˜¯å¸³å–®ã€ã€‚"}, // TODO-REVIEW es+ar+zh
  eob_add:     {en: "Add a photo", es: "Agregar una foto", ar: "Ø£Ø¶Ù ØµÙˆØ±Ø©", "zh-CN": "æ·»åŠ ç…§ç‰‡", "zh-TW": "æ–°å¢žç…§ç‰‡"}, // TODO-REVIEW es+ar+zh
  eob_not_yet: {en: "No Explanation of Benefits Available", es: "ExplicaciÃ³n de beneficios no disponible", ar: "Ù„Ø§ ÙŠØªÙˆÙØ± Ø¨ÙŠØ§Ù† Ø§Ù„Ù…Ø²Ø§ÙŠØ§", "zh-CN": "æ— å¯ç”¨çš„ç¦åˆ©è¯´æ˜Ž", "zh-TW": "ç„¡å¯ç”¨çš„ç¦åˆ©èªªæ˜Ž"}, // TODO-REVIEW es+ar+zh
  eob_reading: {en: "Reading the insurance summary...", es: "Leyendo el resumen del seguro...", ar: "Ø¬Ø§Ø±Ù Ù‚Ø±Ø§Ø¡Ø© Ù…Ù„Ø®Øµ Ø§Ù„ØªØ£Ù…ÙŠÙ†...", "zh-CN": "æ­£åœ¨è¯»å–ä¿é™©æ‘˜è¦...", "zh-TW": "æ­£åœ¨è®€å–ä¿éšªæ‘˜è¦..."}, // TODO-REVIEW es+ar+zh
  eob_not_eob: {en: "This doesn't look like an insurance summary. Try another photo, or tap No Explanation of Benefits Available.", es: "Esto no parece un resumen del seguro. Pruebe con otra foto o toque Â«ExplicaciÃ³n de beneficios no disponibleÂ».", ar: "Ù„Ø§ ÙŠØ¨Ø¯Ùˆ Ù‡Ø°Ø§ Ù…Ù„Ø®Øµ ØªØ£Ù…ÙŠÙ†. Ø¬Ø±Ù‘Ø¨ ØµÙˆØ±Ø© Ø£Ø®Ø±Ù‰ Ø£Ùˆ Ø§Ø¶ØºØ· Â«Ù„Ø§ ÙŠØªÙˆÙØ± Ø¨ÙŠØ§Ù† Ø§Ù„Ù…Ø²Ø§ÙŠØ§Â».", "zh-CN": "è¿™çœ‹èµ·æ¥ä¸æ˜¯ä¿é™©æ‘˜è¦ã€‚è¯·æ¢ä¸€å¼ ç…§ç‰‡ï¼Œæˆ–ç‚¹â€œæ— å¯ç”¨çš„ç¦åˆ©è¯´æ˜Žâ€ã€‚", "zh-TW": "é€™çœ‹èµ·ä¾†ä¸æ˜¯ä¿éšªæ‘˜è¦ã€‚è«‹æ›ä¸€å¼µç…§ç‰‡ï¼Œæˆ–é»žã€Œç„¡å¯ç”¨çš„ç¦åˆ©èªªæ˜Žã€ã€‚"}, // TODO-REVIEW es+ar+zh
  eob_hint:    {en: "Check each field against your insurance summary, fix mistakes, then confirm each one.", es: "Compare cada campo con su resumen del seguro, corrija los errores y confirme cada uno.", ar: "Ù‚Ø§Ø±Ù† ÙƒÙ„ Ø­Ù‚Ù„ Ø¨Ù…Ù„Ø®Øµ Ø§Ù„ØªØ£Ù…ÙŠÙ† ÙˆØµØ­Ø­ Ø§Ù„Ø£Ø®Ø·Ø§Ø¡ Ø«Ù… Ø£ÙƒÙ‘Ø¯ ÙƒÙ„ Ø­Ù‚Ù„.", "zh-CN": "è¯·å¯¹ç…§ä¿é™©æ‘˜è¦æ£€æŸ¥æ¯ä¸ªå­—æ®µï¼Œæ›´æ­£é”™è¯¯ï¼Œç„¶åŽé€é¡¹ç¡®è®¤ã€‚", "zh-TW": "è«‹å°ç…§ä¿éšªæ‘˜è¦æª¢æŸ¥æ¯å€‹æ¬„ä½ï¼Œæ›´æ­£éŒ¯èª¤ï¼Œç„¶å¾Œé€é …ç¢ºèªã€‚"}, // TODO-REVIEW es+ar+zh
  eob_blank:   {en: "Not on the summary, or we could not read it. Leave it blank if it is not there.", es: "No aparece en el resumen o no pudimos leerlo. DÃ©jelo en blanco si no estÃ¡.", ar: "ØºÙŠØ± Ù…ÙˆØ¬ÙˆØ¯ ÙÙŠ Ø§Ù„Ù…Ù„Ø®Øµ Ø£Ùˆ ØªØ¹Ø°Ù‘Ø±Øª Ù‚Ø±Ø§Ø¡ØªÙ‡. Ø§ØªØ±ÙƒÙ‡ ÙØ§Ø±ØºÙ‹Ø§ Ø¥Ù† Ù„Ù… ÙŠÙƒÙ† Ù…ÙˆØ¬ÙˆØ¯Ù‹Ø§.", "zh-CN": "æ‘˜è¦ä¸Šæ²¡æœ‰ï¼Œæˆ–æˆ‘ä»¬æ— æ³•è¯»å–ã€‚å¦‚æžœæ‘˜è¦ä¸Šæ²¡æœ‰ï¼Œè¯·ç•™ç©ºã€‚", "zh-TW": "æ‘˜è¦ä¸Šæ²’æœ‰ï¼Œæˆ–æˆ‘å€‘ç„¡æ³•è®€å–ã€‚å¦‚æžœæ‘˜è¦ä¸Šæ²’æœ‰ï¼Œè«‹ç•™ç©ºã€‚"}, // TODO-REVIEW es+ar+zh
  eob_retake:  {en: "Use a different photo", es: "Usar otra foto", ar: "Ø§Ø³ØªØ®Ø¯Ù… ØµÙˆØ±Ø© Ø£Ø®Ø±Ù‰", "zh-CN": "æ¢ä¸€å¼ ç…§ç‰‡", "zh-TW": "æ›ä¸€å¼µç…§ç‰‡"}, // TODO-REVIEW es+ar+zh
  eob_lines_title:{en: "Services on your insurance summary", es: "Servicios en su resumen del seguro", ar: "Ø§Ù„Ø®Ø¯Ù…Ø§Øª ÙÙŠ Ù…Ù„Ø®Øµ Ø§Ù„ØªØ£Ù…ÙŠÙ†", "zh-CN": "ä¿é™©æ‘˜è¦ä¸Šçš„æœåŠ¡é¡¹ç›®", "zh-TW": "ä¿éšªæ‘˜è¦ä¸Šçš„æœå‹™é …ç›®"}, // TODO-REVIEW es+ar+zh
  eob_l_date:  {en: "Date", es: "Fecha", ar: "Ø§Ù„ØªØ§Ø±ÙŠØ®", "zh-CN": "æ—¥æœŸ", "zh-TW": "æ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  eob_billed:  {en: "Amount billed (US dollars)", es: "Monto facturado (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…ÙÙˆØªØ± (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "è´¦å•é‡‘é¢ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "å¸³å–®é‡‘é¡ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  eob_owes:    {en: "You owe (US dollars)", es: "Usted debe (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ø³ØªØ­Ù‚ Ø¹Ù„ÙŠÙƒ (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "æ‚¨åº”ä»˜ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "æ‚¨æ‡‰ä»˜ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  eob_lines_ok:{en: "These match my insurance summary.", es: "Esto coincide con mi resumen del seguro.", ar: "Ù‡Ø°Ù‡ ØªØ·Ø§Ø¨Ù‚ Ù…Ù„Ø®Øµ Ø§Ù„ØªØ£Ù…ÙŠÙ† Ø§Ù„Ø®Ø§Øµ Ø¨ÙŠ.", "zh-CN": "è¿™äº›ä¸Žæˆ‘çš„ä¿é™©æ‘˜è¦ä¸€è‡´ã€‚", "zh-TW": "é€™äº›èˆ‡æˆ‘çš„ä¿éšªæ‘˜è¦ä¸€è‡´ã€‚"}, // TODO-REVIEW es+ar+zh
  eob_st_paid: {en: "Paid", es: "Pagado", ar: "Ù…Ø¯ÙÙˆØ¹", "zh-CN": "å·²æ”¯ä»˜", "zh-TW": "å·²æ”¯ä»˜"}, // TODO-REVIEW es+ar+zh
  eob_st_partially_paid:{en: "Partly paid", es: "Pagado en parte", ar: "Ù…Ø¯ÙÙˆØ¹ Ø¬Ø²Ø¦ÙŠÙ‹Ø§", "zh-CN": "éƒ¨åˆ†æ”¯ä»˜", "zh-TW": "éƒ¨åˆ†æ”¯ä»˜"}, // TODO-REVIEW es+ar+zh
  eob_st_denied:{en: "Denied", es: "Denegado", ar: "Ù…Ø±ÙÙˆØ¶", "zh-CN": "å·²æ‹’ä»˜", "zh-TW": "å·²æ‹’ä»˜"}, // TODO-REVIEW es+ar+zh
  eob_st_pending:{en: "Pending", es: "Pendiente", ar: "Ù‚ÙŠØ¯ Ø§Ù„Ø§Ù†ØªØ¸Ø§Ø±", "zh-CN": "å¾…å¤„ç†", "zh-TW": "å¾…è™•ç†"}, // TODO-REVIEW es+ar+zh
  eob_f_insurer_name:{en: "Insurance company", es: "Aseguradora", ar: "Ø´Ø±ÙƒØ© Ø§Ù„ØªØ£Ù…ÙŠÙ†", "zh-CN": "ä¿é™©å…¬å¸", "zh-TW": "ä¿éšªå…¬å¸"}, // TODO-REVIEW es+ar+zh
  eob_f_provider_name:{en: "Provider", es: "Proveedor", ar: "Ù…Ù‚Ø¯Ù‘Ù… Ø§Ù„Ø®Ø¯Ù…Ø©", "zh-CN": "åŒ»ç–—æœåŠ¡æä¾›æ–¹", "zh-TW": "é†«ç™‚æœå‹™æä¾›è€…"}, // TODO-REVIEW es+ar+zh
  eob_f_date_of_service:{en: "Date of service", es: "Fecha del servicio", ar: "ØªØ§Ø±ÙŠØ® Ø§Ù„Ø®Ø¯Ù…Ø©", "zh-CN": "æœåŠ¡æ—¥æœŸ", "zh-TW": "æœå‹™æ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  eob_f_claim_number:{en: "Claim number", es: "NÃºmero de reclamo", ar: "Ø±Ù‚Ù… Ø§Ù„Ù…Ø·Ø§Ù„Ø¨Ø©", "zh-CN": "ç†èµ”ç¼–å·", "zh-TW": "ç†è³ ç·¨è™Ÿ"}, // TODO-REVIEW es+ar+zh
  eob_f_claim_status:{en: "Claim status", es: "Estado del reclamo", ar: "Ø­Ø§Ù„Ø© Ø§Ù„Ù…Ø·Ø§Ù„Ø¨Ø©", "zh-CN": "ç†èµ”çŠ¶æ€", "zh-TW": "ç†è³ ç‹€æ…‹"}, // TODO-REVIEW es+ar+zh
  eob_f_amount_billed_cents:{en: "Amount billed (US dollars)", es: "Monto facturado (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…ÙÙˆØªØ± (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "è´¦å•é‡‘é¢ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "å¸³å–®é‡‘é¡ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  eob_f_plan_discount_cents:{en: "Plan discount (US dollars)", es: "Descuento del plan (dÃ³lares)", ar: "Ø®ØµÙ… Ø§Ù„Ø®Ø·Ø© (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "ä¿é™©è®¡åˆ’æŠ˜æ‰£ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "ä¿éšªè¨ˆåŠƒæŠ˜æ‰£ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  eob_f_plan_paid_cents:{en: "Plan paid (US dollars)", es: "Pagado por el plan (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ø°ÙŠ Ø¯ÙØ¹ØªÙ‡ Ø§Ù„Ø®Ø·Ø© (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "ä¿é™©è®¡åˆ’æ”¯ä»˜ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "ä¿éšªè¨ˆåŠƒæ”¯ä»˜ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  eob_f_patient_owes_cents:{en: "You owe (US dollars)", es: "Usted debe (dÃ³lares)", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ø³ØªØ­Ù‚ Ø¹Ù„ÙŠÙƒ (Ø¨Ø§Ù„Ø¯ÙˆÙ„Ø§Ø±)", "zh-CN": "æ‚¨åº”ä»˜ï¼ˆç¾Žå…ƒï¼‰", "zh-TW": "æ‚¨æ‡‰ä»˜ï¼ˆç¾Žå…ƒï¼‰"}, // TODO-REVIEW es+ar+zh
  eob_f_denial_reason:{en: "Denial reason", es: "Motivo de la denegaciÃ³n", ar: "Ø³Ø¨Ø¨ Ø§Ù„Ø±ÙØ¶", "zh-CN": "æ‹’ä»˜åŽŸå› ", "zh-TW": "æ‹’ä»˜åŽŸå› "}, // TODO-REVIEW es+ar+zh
  eob_f_appeal_deadline:{en: "Appeal deadline", es: "Fecha lÃ­mite para apelar", ar: "Ø§Ù„Ù…ÙˆØ¹Ø¯ Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠ Ù„Ù„Ø§Ø³ØªØ¦Ù†Ø§Ù", "zh-CN": "ç”³è¯‰æˆªæ­¢æ—¥æœŸ", "zh-TW": "ç”³è¨´æˆªæ­¢æ—¥æœŸ"}, // TODO-REVIEW es+ar+zh
  eob_f_insurer_phone:{en: "Insurer phone", es: "TelÃ©fono de la aseguradora", ar: "Ù‡Ø§ØªÙ Ø´Ø±ÙƒØ© Ø§Ù„ØªØ£Ù…ÙŠÙ†", "zh-CN": "ä¿é™©å…¬å¸ç”µè¯", "zh-TW": "ä¿éšªå…¬å¸é›»è©±"}, // TODO-REVIEW es+ar+zh
  eob_f_allowed_cents:{en: "Allowed amount", es: "Monto permitido", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ø³Ù…ÙˆØ­ Ø¨Ù‡", "zh-CN": "å…è®¸é‡‘é¢", "zh-TW": "å…è¨±é‡‘é¡"}, // TODO-REVIEW es+ar+zh
  eob_f_deductible_cents:{en: "Deductible", es: "Deducible", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ù…Ù‚ØªØ·Ø¹ (Ø§Ù„Ø®ØµÙ… Ø§Ù„Ø³Ù†ÙˆÙŠ)", "zh-CN": "å…èµ”é¢", "zh-TW": "è‡ªä»˜é¡"}, // TODO-REVIEW es+ar+zh
  eob_f_copay_cents:{en: "Copay", es: "Copago", ar: "Ø§Ù„Ù…Ø¨Ù„Øº Ø§Ù„Ø«Ø§Ø¨Øª Ø§Ù„Ù…Ø´ØªØ±Ùƒ", "zh-CN": "å›ºå®šè‡ªä»˜è´¹", "zh-TW": "å®šé¡è‡ªä»˜é¡"}, // TODO-REVIEW es+ar+zh
  eob_f_coinsurance_cents:{en: "Coinsurance", es: "Coseguro", ar: "Ø§Ù„ØªØ£Ù…ÙŠÙ† Ø§Ù„Ù…Ø´ØªØ±Ùƒ", "zh-CN": "å…±åŒä¿é™©è´¹", "zh-TW": "å…±åŒä¿éšªè²»"}, // TODO-REVIEW es+ar+zh
  eob_f_not_covered_cents:{en: "Not covered", es: "No cubierto", ar: "ØºÙŠØ± Ù…ØºØ·Ù‰", "zh-CN": "ä¸äºˆæ‰¿ä¿", "zh-TW": "ä¸äºˆæ‰¿ä¿"}, // TODO-REVIEW es+ar+zh
  pay_parts:   {en: "Insurance {ins} + adjustments {adj} + your payments {pat}", es: "Seguro {ins} + ajustes {adj} + sus pagos {pat}", ar: "Ø§Ù„ØªØ£Ù…ÙŠÙ† {ins} + Ø§Ù„ØªØ³ÙˆÙŠØ§Øª {adj} + Ù…Ø¯ÙÙˆØ¹Ø§ØªÙƒ {pat}", "zh-CN": "ä¿é™© {ins} + è°ƒæ•´ {adj} + æ‚¨çš„ä»˜æ¬¾ {pat}", "zh-TW": "ä¿éšª {ins} + èª¿æ•´ {adj} + æ‚¨çš„ä»˜æ¬¾ {pat}"}, // TODO-REVIEW es+ar+zh
  srcs:        {en: "Sources", es: "Fuentes", ar: "Ø§Ù„Ù…ØµØ§Ø¯Ø±", "zh-CN": "æ¥æº", "zh-TW": "ä¾†æº"}, // TODO-REVIEW es+ar+zh
  eob_read_failed:{en: "Reading the photo is not available right now. Try another photo, or tap No Explanation of Benefits Available.", es: "La lectura de fotos no estÃ¡ disponible ahora. Pruebe con otra foto o toque Â«ExplicaciÃ³n de beneficios no disponibleÂ».", ar: "Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„ØµÙˆØ±Ø© ØºÙŠØ± Ù…ØªØ§Ø­Ø© Ø§Ù„Ø¢Ù†. Ø¬Ø±Ù‘Ø¨ ØµÙˆØ±Ø© Ø£Ø®Ø±Ù‰ Ø£Ùˆ Ø§Ø¶ØºØ· Â«Ù„Ø§ ÙŠØªÙˆÙØ± Ø¨ÙŠØ§Ù† Ø§Ù„Ù…Ø²Ø§ÙŠØ§Â».", "zh-CN": "ç›®å‰æ— æ³•è¯»å–ç…§ç‰‡ã€‚è¯·æ¢ä¸€å¼ ç…§ç‰‡ï¼Œæˆ–ç‚¹â€œæ— å¯ç”¨çš„ç¦åˆ©è¯´æ˜Žâ€ã€‚", "zh-TW": "ç›®å‰ç„¡æ³•è®€å–ç…§ç‰‡ã€‚è«‹æ›ä¸€å¼µç…§ç‰‡ï¼Œæˆ–é»žã€Œç„¡å¯ç”¨çš„ç¦åˆ©èªªæ˜Žã€ã€‚"}, // TODO-REVIEW es+ar+zh
  why_all:     {en: "Check each detail, then tick \"This is correct\" to continue.", es: "Revise cada dato y marque Â«Esto es correctoÂ» para continuar.", ar: "Ø±Ø§Ø¬Ø¹ ÙƒÙ„ Ù…Ø¹Ù„ÙˆÙ…Ø©ØŒ Ø«Ù… Ø¶Ø¹ Ø¹Ù„Ø§Ù…Ø© Ø¹Ù„Ù‰ Â«Ù‡Ø°Ø§ ØµØ­ÙŠØ­Â» Ù„Ù„Ù…ØªØ§Ø¨Ø¹Ø©.", "zh-CN": "è¯·æ ¸å¯¹æ¯ä¸€é¡¹ï¼Œç„¶åŽå‹¾é€‰â€œæ­¤é¡¹æ­£ç¡®â€ç»§ç»­ã€‚", "zh-TW": "è«‹æ ¸å°æ¯ä¸€é …ï¼Œç„¶å¾Œå‹¾é¸ã€Œæ­¤é …æ­£ç¢ºã€ç¹¼çºŒã€‚"}, // TODO-REVIEW es+ar+zh
  photo_remove:{en: "Remove photo", es: "Quitar la foto", ar: "Ø¥Ø²Ø§Ù„Ø© Ø§Ù„ØµÙˆØ±Ø©", "zh-CN": "åˆ é™¤ç…§ç‰‡", "zh-TW": "åˆªé™¤ç…§ç‰‡"}, // TODO-REVIEW es+ar+zh
};
const LANG_NAMES = Object.fromEntries(LANGS.map(l => [l.code, l.native]));
const I18N = {}; // other languages' interface strings, fetched on demand from i18n/<code>.json
const FIELD_ORDER = [
  ["hospital_name", "f_hospital"], ["statement_date", "f_statement"], ["account_number", "f_account"],
  ["amount_due_cents", "f_amount"], ["date_of_service", "f_service"], ["insurance_status", "f_insurance"],
];
const REQUIRED = new Set(["statement_date", "amount_due_cents"]); // the engine needs these two

const S = {lang: "en", view: "en", forWhom: "self", bill: null, imageUrl: null, answers: null,
          result: null, explain: null, size: "", income: "", tax: null, busy: false, extractSeq: 0, submitSeq: 0,
          home: null, homeSeq: 0, fromQr: null,
          extracting: false, packetSeq: 0, check: null, doc: "packet", theme: "auto",
          eob: null, eobDraft: null, eobNotYet: false, eobExtracting: false, eobSeq: 0}; // theme is in page memory only and survives restart()
let firstShow = true, curScreen = 0;

// ---------- helpers
// Fetch one language's interface strings. The five inline languages need no fetch. Returns false on any failure.
// Run work(signal) and abort its fetch after ms (the timer covers reading the body too). Aborting rejects like any network failure.
async function withTimeout(ms, work) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try { return await work(ctl.signal); } finally { clearTimeout(timer); }
}
async function loadLang(code) {
  if (T.app_title[code] !== undefined || I18N[code]) return true;
  try {
    return await withTimeout(20000, async signal => {
      const r = await fetch("i18n/" + code + ".json", {signal});
      if (!r.ok) return false;
      I18N[code] = await r.json();
      return true;
    });
  } catch (e) {
    return false;
  }
}
// The language the interface is drawn in: the picked one when its strings are available (inline or fetched), else English.
function viewFor(lang) { return (I18N[lang] || T.app_title[lang] !== undefined) ? lang : "en"; }
// True when the interface is drawn in a machine-translated language (strings fetched from i18n/<code>.json, not inline).
function isMachineView() { return !!I18N[S.view] && T.app_title[S.view] === undefined; }
function t(key, vars) {
  const row = T[key];
  let s = (row && row[S.view]) || (I18N[S.view] && I18N[S.view][key]) || (row && row.en) || key;
  for (const k in (vars || {})) s = s.replace("{" + k + "}", vars[k]);
  return s;
}
function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in (attrs || {})) {
    if (k === "class") e.className = attrs[k];
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
  }
  for (const kid of kids) if (kid != null) e.append(kid);
  return e;
}
// replaceChildren() renders a null argument as the text "null"; skip nulls like el() does.
function fill(node, ...kids) { node.replaceChildren(...kids.filter(k => k != null)); }
function englishOnly(tag, attrs, text) { // policy text is English: keep it left-to-right
  return el(tag, Object.assign({lang: "en", dir: "ltr"}, attrs || {}), text);
}
function spinner() { return el("span", {class: "spin", "aria-hidden": "true"}); }
function applyTheme() { // auto follows the phone; light and dark force a theme. In memory only.
  if (S.theme === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", S.theme);
  const b = document.getElementById("theme-btn");
  b.textContent = t("theme_" + S.theme);
  b.setAttribute("aria-label", t("theme_" + S.theme));
}
function applyDir() {
  document.documentElement.lang = S.view;
  document.documentElement.dir = dirOf(S.view);
  document.getElementById("app-title").textContent = t("app_title");
  document.getElementById("stepper").setAttribute("aria-label", t("steps_label"));
  applyTheme();
}
// Errors go to #alert (role=alert); progress and info go to #status (polite). Each call clears the other.
function showMsg(text, info) {
  const st = document.getElementById("status"), al = document.getElementById("alert");
  fill(st); fill(al); // fill() is the only place replaceChildren() is called
  st.hidden = true; al.hidden = true;
  if (!text) return;
  const box = info ? st : al;
  box.textContent = text;
  box.hidden = false;
}
function showBusy(text) { // a named loading step: spinner plus words in #status
  showMsg("");
  const st = document.getElementById("status");
  fill(st, spinner(), text);
  st.hidden = false;
}
// A heading block: h2 (focus target on screen change) plus an optional sub line.
function screenTitle(text, sub) { // sub: a string or an array of nodes
  return el("div", {class: "stack-3"}, el("h2", {tabindex: "-1"}, text), sub ? el("p", {class: "sub"}, ...[].concat(sub)) : null);
}
function panel(cls, ...kids) { // cls: "" or "warn" | "ok" | "hero"
  return el("section", {class: ("panel " + (cls || "")).trim()}, ...kids);
}
function optionButton(label, pressed, onclick, attrs) { // a toggle choice: dot + words, state also in aria-pressed
  return el("button", Object.assign({type: "button", class: "opt", "aria-pressed": String(!!pressed), onclick}, attrs || {}),
    el("span", {class: "dot", "aria-hidden": "true"}), el("span", null, label));
}
function actions(secondary, primary) { // secondary: array of nodes; primary may be null
  return el("div", {class: "actions"}, el("div", {class: "act-sec"}, ...secondary), primary);
}
function setBusy(btn, on) { // spinner before the label, button disabled while its request runs
  if (!btn) return;
  btn.classList.toggle("busy", on);
  btn.disabled = on;
  if (on) btn.setAttribute("aria-busy", "true"); else btn.removeAttribute("aria-busy");
  const sp = btn.querySelector(":scope > .spin");
  if (on && !sp) btn.prepend(spinner());
  else if (!on && sp) sp.remove();
}
function restartAsk() { // every Start over button: confirm first, then clear everything
  if (!confirm(t("restart_q"))) return;
  restart();
}
function ghostRestart() { return el("button", {type: "button", class: "ghost", onclick: restartAsk}, t("restart")); }
// Re-render and put focus back on the control that had it (matched by id), so a re-render does not drop the keyboard user.
function keepFocus(render) {
  const a = document.activeElement, id = a && a.id;
  render();
  const e = id ? document.getElementById(id) : null;
  if (e && !e.disabled) e.focus({preventScroll: true});
}
function show(n) {
  if (n !== 4) { // leaving the questions cancels an in-flight submit
    S.submitSeq = (S.submitSeq || 0) + 1;
    if (S.busy) showMsg("");
    S.busy = false;
  }
  const changed = n !== curScreen;
  const keepId = !changed && document.activeElement ? document.activeElement.id : ""; // same-screen re-render keeps focus
  curScreen = n;
  if (changed) showMsg(""); // a message belongs to the screen that raised it; the new screen shows what it needs
  document.getElementById("main").className = (n === 1 || n === 3) ? "w-narrow" : "w-wide";
  for (let i = 1; i <= 7; i++) document.getElementById("s" + i).hidden = i !== n;
  applyDir();
  const chrome = n !== 6; // the Home screen is not one of the five steps
  document.getElementById("stepper").hidden = !chrome;
  document.getElementById("steps").hidden = !chrome;
  document.getElementById("step-cap").hidden = !chrome;
  if (chrome) renderSteps(n === 7 ? 2 : n); // the insurance summary is part of the Bill step
  document.getElementById("foot").textContent = t("not_affiliated");
  [null, renderStart, renderBill, renderQuestions, renderResult, renderPacketShell, renderHome, renderEob][n]();
  if (!firstShow && changed) { // move focus to the new screen's heading so keyboard and screen-reader users land on it
    const h = document.querySelector("#s" + n + " h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  } else if (keepId) {
    const e = document.getElementById(keepId);
    if (e && !e.disabled) e.focus({preventScroll: true});
  }
  firstShow = false;
}
// ms: give up after this long (default 20 s); a timeout lands on the same err_generic line as any network failure.
async function post(path, body, ms, asText) {
  return withTimeout(ms || 20000, async signal => {
    let r;
    try {
      r = await fetch(path, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body), signal});
    } catch (e) { throw new Error(t("err_generic")); }
    if (!r.ok) {
      if (r.status === 429) throw new Error(t("err_busy"));
      let detail = "";
      try {
        const j = await r.json();
        // a 422 detail is English server text: outside English show the translated generic line instead
        detail = (typeof j.detail === "string" && !(r.status === 422 && S.view !== "en")) ? j.detail : t("err_invalid");
      } catch (e) { /* ignore */ }
      throw new Error(detail || t("err_generic"));
    }
    try { return await (asText ? r.text() : r.json()); } // a 200 that is not JSON (captive portal page) must not show a parser error
    catch (e) { throw new Error(t("err_generic")); }
  });
}
// "4812.40" or "$4,812.4" -> 481240 ; invalid -> null. String math, no floats.
function dollarsToCents(s) {
  const norm = (s || "")
    .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)) // Arabic-Indic digits
    .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0)) // Eastern Arabic-Indic digits
    .replace(/[\uFF10-\uFF19]/g, d => String(d.charCodeAt(0) - 0xFF10)) // fullwidth digits
    .replace(/\u066C/g, ",").replace(/\u066B/g, "."); // Arabic thousands and decimal separators
  const m = /^\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/.exec(norm.trim());
  if (!m) return null;
  const cents = parseInt(m[1].replace(/,/g, ""), 10) * 100 + parseInt((m[2] || "0").padEnd(2, "0"), 10);
  return cents > Number.MAX_SAFE_INTEGER ? null : cents;
}
function centsToDollars(c) {
  return Math.floor(c / 100) + "." + String(c % 100).padStart(2, "0");
}
function bdiEn(text) { return el("bdi", {lang: "en", dir: "ltr"}, String(text)); } // English run, isolated from the page direction
function hasPage(c) { return c.page !== null && c.page !== undefined && c.page !== ""; }
// The pieces of one citation. Translated words (Source, page, effective) sit OUTSIDE every <bdi>; only the English parts are inside.
function citeParts(c) {
  const parts = [t("src") + ": ", bdiEn(c.source)];
  if (hasPage(c)) parts.push(", " + t("page") + " ", bdiEn(c.page));
  if (c.effective_date) parts.push(", " + t("effective") + " ", bdiEn(c.effective_date));
  return parts;
}
function icon(name) { // decorative Phosphor icon, served locally
  return el("img", {src: "icons/" + name + ".svg", alt: "", width: "24", height: "24", class: "icon"});
}
// Translated template -> nodes. Each {var} (and a % right after it) goes in <bdi dir="ltr"> so numbers do not flip in Arabic.
function tNodes(key, vars) { return tplNodes(t(key), vars); }
// Safety lines (estimate, the hospital decides, nothing saved, no ID asked) in a machine-translated
// language also show the English line under the translation: Oracle's translation changed their
// meaning in some languages (back-translation check 2026-10-17), and the English is what counts.
const SAFETY_KEYS = ["notice", "no_id", "r_decides", "p_sub", "ai_note", "r_mismatch_real", "home_estimate",
                     "home_estimate_note", "home_one_approval", "home_bill_reduction",
                     "r_packet", "r_no_packet", "home_not_eligible", "rem_follow",
                     "rem_apply", "home_bill_deadline", "r_deadline_passed", "r_mismatch_any", "r_no_hospital", "r_other_route", "chk_safety"];
function machineTranslated(key) {
  return S.view !== "en" && !(T[key] && T[key][S.view]) && !!(I18N[S.view] && I18N[S.view][key]);
}
function tSafe(key, vars) {
  const nodes = tNodes(key, vars);
  if (!SAFETY_KEYS.includes(key) || !machineTranslated(key)) return nodes;
  return [...nodes, el("span", {class: "en-gloss", lang: "en", dir: "ltr"}, ...tplNodes(T[key].en, vars))];
}
function tplNodes(tpl, vars) {
  const out = [];
  const re = /\{(\w+)\}(%?)/g;
  let last = 0, m;
  while ((m = re.exec(tpl)) !== null) {
    if (m.index > last) out.push(tpl.slice(last, m.index));
    out.push(el("bdi", {dir: "ltr"}, String((vars || {})[m[1]]) + m[2]));
    last = re.lastIndex;
  }
  if (last < tpl.length) out.push(tpl.slice(last));
  return out;
}
// Free translated text -> nodes, with emails, money, dates, phones, account numbers and percents isolated in <bdi dir="ltr">.
const ISOLATE_RE = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\$\s?\d[\d,]*(?:\.\d+)?|\b\d{4}-\d{2}-\d{2}\b|\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}|\b[A-Z]{2,}-\d+\b|\d+(?:[.,]\d+)*%/g;
function isolate(text) {
  const out = [];
  let last = 0, m;
  ISOLATE_RE.lastIndex = 0;
  while ((m = ISOLATE_RE.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(el("bdi", {dir: "ltr"}, m[0]));
    last = ISOLATE_RE.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
// Numbered footnotes for one screen: mark(c) returns the [n] marker, list() returns the ONE ordered list. Same citation = same number.
function makeNotes(prefix) { // prefix keeps the anchor ids unique: the Result and Home screens both stay in the DOM
  const items = [], index = new Map(), pre = prefix || "fn";
  let box = null; // the Sources dropdown: closed by default, opened by a tap on any footnote mark
  return {
    mark(c) {
      if (!c || !c.source) return null;
      const key = [c.source, c.page, c.effective_date].join("|");
      if (!index.has(key)) { items.push(c); index.set(key, items.length); }
      const n = index.get(key);
      return el("sup", {class: "fn-mark"}, el("a", {href: "#" + pre + "-" + n, onclick: () => { if (box) box.open = true; }}, el("bdi", {dir: "ltr"}, "[" + n + "]")));
    },
    list() {
      if (!items.length) return null;
      const ol = el("ol", {class: "notes", role: "list", "aria-label": t("src")}, ...items.map((c, i) => {
        const row = [el("span", {class: "fn-num", dir: "ltr"}, "[" + (i + 1) + "]"), el("span", {class: "fn-text"}, ...citeParts(c))];
        return el("li", {id: pre + "-" + (i + 1)}, c.url && /^https?:\/\//i.test(c.url) // only web links, never javascript:
          ? el("a", {class: "note", href: c.url, target: "_blank", rel: "noopener"}, ...row)
          : el("span", {class: "note"}, ...row));
      }));
      box = el("details", {class: "notes-box"}, el("summary", null, t("srcs") + " (" + items.length + ")"), ol);
      return box;
    },
  };
}
function renderSteps(n) { // segmented step bar; the current step carries aria-current="step"
  fill(document.getElementById("steps"), ...[1, 2, 3, 4, 5].map(i => {
    const cur = i === n;
    return el("li", {class: cur ? "now" : i < n ? "done" : "", "aria-current": cur ? "step" : false},
      el("span", {class: "bar"}),
      el("span", {class: "lbl", "aria-hidden": "true"}, i + ". " + t("step_" + i)),
      el("span", {class: "sr-only"}, t("step_of", {n: i, total: 5}) + ": " + t("step_" + i)));
  }));
  document.getElementById("step-cap").textContent = t("step_of", {n, total: 5}) + ": " + t("step_" + n);
}
function blankBill() {
  const f = {};
  for (const [name] of FIELD_ORDER) f[name] = {value: null, confidence: 0.0, confirmed: false};
  return {contract_version: 1, fields: f};
}

// ---------- screen 1: start
let langPick = 0;
function langSelect() { // one native dropdown with all languages, each named in its own language
  const sel = el("select", {id: "lang-select"}, ...LANGS.map(l =>
    el("option", {value: l.code, lang: l.code, dir: l.dir, selected: l.code === S.lang}, LANG_NAMES[l.code])));
  sel.addEventListener("change", async () => {
    const code = sel.value, mine = ++langPick; // a newer pick cancels this one (focus stays on the select)
    const ok = await loadLang(code);
    if (mine !== langPick) return;
    S.lang = code; S.view = ok ? code : "en";
    if (curScreen !== 1) { applyDir(); return; } // a slow load finished after the user moved on: switch the language, not the screen
    if (!ok) showMsg(t("err_generic"));
    show(1);
  });
  return sel;
}
// Desktop only: a QR code that opens this page on a phone with the hospital preselected. Any failure draws nothing.
function qrFigure() {
  try {
    if (typeof qrcode !== "function" || !window.matchMedia("(min-width: 900px)").matches) return null;
    const q = qrcode(0, "M");
    const origin = location.hostname === "YOUR_SERVER_IP" ? "https://your-domain.example" : location.origin; // the live site by name (Evan 2026-10-18)
    q.addData(origin + "/?hospital=vumc");
    q.make();
    const q2 = qrcode(0, "M"); // second code: the page of downloadable synthetic test bills (Evan 2026-10-18)
    q2.addData(origin + "/test-bills/");
    q2.make();
    return el("div", {class: "qr-pair"},
      el("figure", {class: "qr"},
        el("img", {src: q.createDataURL(4, 2), alt: t("qr_alt"), width: "164", height: "164"}),
        el("figcaption", null, t("qr_caption"))),
      el("figure", {class: "qr"},
        el("img", {src: q2.createDataURL(4, 2), alt: t("qr2_alt"), width: "164", height: "164"}),
        el("figcaption", null, el("a", {href: "/test-bills/"}, t("qr2_caption")))));
  } catch (e) {
    return null;
  }
}
function renderStart() {
  const root = document.getElementById("s1");
  const title = screenTitle(t("pick_lang"), tSafe("no_id"));
  title.querySelector("h2").id = "pick-lang-label";
  const qr = qrFigure();
  fill(root, el("div", {class: "stack-8"},
    title,
    S.fromQr ? el("p", {class: "chip"}, ...tNodes("chip_selected", {name: HOSPITALS[S.fromQr]})) : null,
    el("p", {class: "notice"}, ...tSafe("notice")),
    el("div", {class: "stack-3"},
      el("label", {for: "lang-select", class: "sr-only"}, t("pick_lang")),
      langSelect(),
      isMachineView() ? el("p", {class: "muted"}, t("machine_note")) : null),
    el("div", {class: "stack-3"},
      el("h3", {id: "for-whom-label"}, t("for_whom")),
      el("div", {class: "grid-2", role: "group", "aria-labelledby": "for-whom-label"}, ...[["self", "me", "who-me"], ["family", "family", "who-family"]].map(([v, k, id]) =>
        optionButton(t(k), S.forWhom === v, () => { S.forWhom = v; show(1); }, {id})))),
    actions([], el("button", {type: "button", class: "primary", id: "start-btn", onclick: () => { showMsg(""); show(2); }}, t("start"))),
    qr ? panel("", qr) : null,
  ));
}

// ---------- screen 2: bill
function renderBill() {
  const root = document.getElementById("s2");
  const file = el("input", {type: "file", accept: "image/png,image/jpeg", id: "bill-file", class: "sr-only", disabled: S.extracting});
  file.addEventListener("change", onFile);
  const drop = el("label", {class: "drop", "aria-disabled": S.extracting ? "true" : false},
    icon("camera"), el("span", null, t("upload")), el("small", {lang: "en", dir: "ltr"}, "PNG / JPEG"), file);
  const left = el("div", {class: "stack-3"}, drop, S.imageUrl ? el("img", {class: "preview", src: S.imageUrl, alt: ""}) : null,
    S.imageUrl ? el("button", {type: "button", class: "ghost", id: "photo-remove", onclick: removePhoto}, t("photo_remove")) : null);
  const right = el("div", {id: "fields", class: "stack-3"});
  fill(root, el("div", {class: "stack-8"},
    screenTitle(t("bill_title"), t("bill_hint")),
    el("div", {class: "bill-grid"}, left, right),
    el("div", {class: "stack-3"},
      actions([el("button", {type: "button", onclick: () => show(1)}, t("back"))],
        el("button", {type: "button", class: "primary", id: "bill-next", disabled: true, "aria-describedby": "bill-why", onclick: () => show(billInsured() ? 7 : 3)}, t("continue_"))),
      el("p", {class: "why", id: "bill-why", role: "status", hidden: true}))));
  if (S.extracting) showBusy(t("reading")); // a re-render while the photo is still being read keeps the spinner
  if (S.bill) renderFields();
  updateBillNext();
}
// Continue is enabled only when a bill exists, every field is confirmed and any charge lines are confirmed; p.why says what is missing.
function updateBillNext() {
  const next = document.getElementById("bill-next"), why = document.getElementById("bill-why");
  if (!next || !why) return;
  const left = S.bill ? FIELD_ORDER.filter(([n]) => !S.bill.fields[n].confirmed).length : FIELD_ORDER.length;
  const linesOpen = !!(S.bill && S.bill.lines && !S.bill.lines.confirmed); // charge lines exist but "These charges match my bill" is not ticked
  next.disabled = S.extracting || !S.bill || left > 0 || linesOpen;
  why.hidden = !next.disabled || S.extracting;
  if (why.hidden) fill(why);
  else fill(why, ...(S.bill ? (left > 0 ? [t("why_all")] : [t("why_lines")]) : [t("upload")]));
}
// Downscale big photos in the browser (long side 2000 px, JPEG 0.85) so phone photos fit the upload cap.
// Any failure returns the original file; the server then accepts or refuses it as before.
async function shrinkImage(file) {
  const small = (file.type === "image/png" || file.type === "image/jpeg") && file.size <= 2 * 1024 * 1024;
  try {
    const bmp = await createImageBitmap(file, {imageOrientation: "from-image"});
    const long = Math.max(bmp.width, bmp.height);
    if (small && long <= 2000) { bmp.close(); return file; }
    const scale = Math.min(1, 2000 / long);
    const cw = Math.round(bmp.width * scale), ch = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = cw; canvas.height = ch;
    canvas.getContext("2d").drawImage(bmp, 0, 0, cw, ch);
    bmp.close();
    const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob) return file;
    return new File([blob], "bill.jpg", {type: "image/jpeg"});
  } catch (e) {
    return file;
  }
}
function removePhoto() { // the person takes the photo back: it, and every field read from it, are dropped
  S.extractSeq = (S.extractSeq || 0) + 1; // a read still in flight becomes stale and is ignored
  if (S.imageUrl) URL.revokeObjectURL(S.imageUrl);
  S.imageUrl = null; S.bill = null; S.home = null; S.extracting = false;
  clearEob();
  showMsg("");
  renderBill();
  const up = document.getElementById("bill-file"); if (up) up.focus(); // focus was on the removed button
}
async function onFile(ev) {
  const f = ev.target.files[0];
  if (!f) return;
  const seq = (S.extractSeq = (S.extractSeq || 0) + 1); // a newer upload makes this one stale
  if (S.imageUrl) URL.revokeObjectURL(S.imageUrl);
  S.imageUrl = URL.createObjectURL(f);
  S.bill = null; S.home = null; // a new photo makes the all-bills totals stale
  clearEob(); // and the insurance summary belonged to the old bill
  S.extracting = true; // the file input and Continue stay disabled until the latest read finishes
  renderBill(); // shows the "Reading the bill..." status while S.extracting
  const upload = await shrinkImage(f);
  if (seq !== S.extractSeq) return;
  const fd = new FormData();
  fd.append("file", upload);
  let failMsg = t("read_failed");
  try {
    const bill = await withTimeout(60000, async signal => {
      const r = await fetch("/extract", {method: "POST", body: fd, signal});
      if (seq !== S.extractSeq) return null;
      if (!r.ok) {
        if (r.status === 413) failMsg = t("err_too_big");
        else if (r.status === 415) failMsg = t("err_type");
        else if (r.status === 429) failMsg = t("err_busy");
        throw new Error("extract");
      }
      return await r.json();
    });
    if (seq !== S.extractSeq) return;
    S.bill = bill;
    if (curScreen === 2) showMsg(""); // the message box belongs to the screen the user is on
  } catch (e) {
    if (seq !== S.extractSeq) return;
    S.bill = blankBill();
    if (curScreen === 2) showMsg(failMsg);
  }
  S.extracting = false;
  renderBill();
}
function readInput(name, node) {
  const v = node.value.trim();
  if (v === "") return null;
  if (name === "amount_due_cents") return dollarsToCents(v);
  return v;
}
function renderFields() {
  const box = document.getElementById("fields");
  const rows = FIELD_ORDER.map(([name, labelKey]) => {
    const f = S.bill.fields[name];
    const id = "f-" + name;
    let input;
    if (name === "insurance_status") {
      input = el("select", {id}, ...[["", "ins_blank"], ["self_pay", "ins_self_pay"], ["insured", "ins_insured"], ["medicaid", "ins_medicaid"], ["unknown", "ins_unknown"]]
        .map(([v, k]) => el("option", {value: v, selected: (f.value || "") === v}, t(k))));
    } else if (name.endsWith("date") || name === "date_of_service") {
      input = el("input", {type: "date", id, dir: "auto", value: f.value || ""});
    } else if (name === "amount_due_cents") {
      input = el("input", {type: "text", id, dir: "auto", inputmode: "decimal", value: f.value === null ? "" : centsToDollars(f.value)});
    } else {
      input = el("input", {type: "text", id, dir: "auto", value: f.value || "", autocomplete: "off"});
    }
    const hint = el("p", {class: "hint", id: id + "-hint"});
    const ok = el("span", {class: "state-ok", "aria-hidden": "true"});
    input.setAttribute("aria-describedby", id + "-hint");
    const wrap = el("div", {class: "field panel"},
      el("label", {for: id}, t(labelKey) + (REQUIRED.has(name) ? " *" : "")), input, hint, ok);
    const sync = () => {
      const blank = f.value === null || f.value === "";
      hint.textContent = blank ? t("unreadable") + (REQUIRED.has(name) ? " (" + t("required") + ")" : "") : "";
      hint.hidden = !hint.textContent;
      ok.textContent = f.confirmed ? t("confirmed_word") : "";
      ok.hidden = !f.confirmed;
      wrap.className = "field panel" + (f.confirmed ? " confirmed" : blank ? " blank" : "");
    };
    const onEdit = () => {
      f.value = readInput(name, input); f.confidence = null;
      FIELD_ORDER.forEach(([n]) => { S.bill.fields[n].confirmed = false; }); // any edit unticks the one "This is correct" box
      if (name === "insurance_status" && f.value !== "insured") clearEob(); // no insurance summary without insurance
      syncAll();
    };
    input.addEventListener(name === "insurance_status" ? "change" : "input", onEdit);
    wrap.sync = sync;
    return wrap;
  });
  // One "This is correct" box for all six fields (Evan 2026-10-18); disabled while a required field is blank.
  const allCb = el("input", {type: "checkbox", id: "f-all-ok"});
  const allBox = el("div", {class: "panel confirm-all"}, el("label", {class: "check", for: "f-all-ok"}, allCb, el("span", null, t("confirm"))));
  const syncAll = () => {
    const F = S.bill.fields;
    allCb.disabled = FIELD_ORDER.some(([n]) => REQUIRED.has(n) && (F[n].value === null || F[n].value === ""));
    allCb.checked = FIELD_ORDER.every(([n]) => F[n].confirmed);
    rows.forEach(r => r.sync());
    updateBillNext();
  };
  allCb.addEventListener("change", () => {
    if (!allCb.disabled) FIELD_ORDER.forEach(([n]) => { S.bill.fields[n].confirmed = allCb.checked; });
    syncAll();
  });
  fill(box, ...rows, allBox, el("section", {class: "panel lines", id: "lines-panel"}));
  renderLines();
  syncAll();
}

// ---------- charge lines (Bill screen, under the 6 fields): the charge rows the model read, or lines typed by hand
const MAX_LINES = 40, MAX_CENTS = 1000000000; // the server's limits (contract D3)
function centsText(c) { return typeof c === "number" ? centsToDollars(c) : ""; }
// "" -> {ok: true, cents: null}; "38.5" -> {ok: true, cents: 3850}; text that is not an amount, or is over the cap -> {ok: false, cents: null}
function parseMoney(v) {
  const s = (v || "").trim();
  if (s === "") return {ok: true, cents: null};
  const c = dollarsToCents(s);
  return c === null || c > MAX_CENTS ? {ok: false, cents: null} : {ok: true, cents: c};
}
function paintLines() { // green when confirmed, like a confirmed field
  const p = document.getElementById("lines-panel"), L = S.bill && S.bill.lines;
  if (p) p.className = "panel lines" + (L && L.confirmed ? " confirmed" : "");
}
function linesEdited() { // any edit to the charges unticks "These charges match my bill"
  const L = S.bill.lines;
  L.confirmed = false;
  const cb = document.getElementById("lines-ok");
  if (cb) cb.checked = false;
  paintLines();
  updateBillNext();
}
function moneyField(id, labelKey, cents, onValue, after) { // a US-dollars text input; onValue gets integer cents or null; after runs on every edit (default: linesEdited)
  const hint = el("p", {class: "hint", id: id + "-hint", hidden: true}, t("income_hint"));
  const input = el("input", {type: "text", id, dir: "ltr", inputmode: "decimal", autocomplete: "off", "aria-describedby": id + "-hint", value: centsText(cents)});
  input.addEventListener("input", () => {
    const m = parseMoney(input.value);
    hint.hidden = m.ok;
    if (m.ok) input.removeAttribute("aria-invalid"); else input.setAttribute("aria-invalid", "true");
    onValue(m.cents);
    (after || linesEdited)();
  });
  return el("div", {class: "line-money"}, el("label", {for: id}, t(labelKey)), input, hint);
}
function lineRow(item, i) {
  const base = "line-" + i;
  const desc = el("input", {type: "text", id: base + "-desc", dir: "auto", maxlength: "120", autocomplete: "off", value: item.description || ""});
  desc.addEventListener("input", () => { item.description = desc.value; linesEdited(); });
  return el("div", {class: "line-row"},
    el("div", {class: "line-desc"}, el("label", {for: base + "-desc"}, t("line_desc")), desc,
      typeof item.code === "string" && item.code.trim() ? el("small", {class: "muted", lang: "en", dir: "ltr"}, " " + item.code) : null), // display only: the code stays on the item for /check
    moneyField(base + "-amt", "line_amt", item.amount_cents, c => { item.amount_cents = c; }),
    el("button", {type: "button", class: "line-rm", id: base + "-rm", "aria-label": t("line_remove") + ": " + (i + 1), onclick: () => removeLine(i)}, t("line_remove")));
}
function removeLine(i) {
  S.bill.lines.items.splice(i, 1);
  linesEdited();
  renderLines();
  const add = document.getElementById("line-add");
  if (add && !add.disabled) add.focus({preventScroll: true});
}
function addLine() {
  if (!S.bill.lines) S.bill.lines = {items: [], total_charges_cents: null, payments_cents: null, confirmed: false, read: false}; // typed by hand
  const L = S.bill.lines;
  if (!Array.isArray(L.items)) L.items = [];
  if (L.items.length >= MAX_LINES) return;
  L.items.push({date: null, description: "", quantity: null, amount_cents: null});
  linesEdited();
  renderLines();
  const d = document.getElementById("line-" + (L.items.length - 1) + "-desc");
  if (d) d.focus({preventScroll: true});
}
function payPartsNote(p) { // display only: how the payments total splits into insurance, adjustments and the person's own payments
  if (!p || typeof p !== "object") return null;
  const part = c => typeof c === "number" ? money(c) : "-";
  if (![p.insurance_cents, p.adjustments_cents, p.patient_cents].some(c => typeof c === "number")) return null;
  return el("p", {class: "muted", id: "lines-paid-parts"},
    ...tNodes("pay_parts", {ins: part(p.insurance_cents), adj: part(p.adjustments_cents), pat: part(p.patient_cents)}));
}
function renderLines() {
  const box = document.getElementById("lines-panel"), L = S.bill.lines || null;
  if (!box) return;
  if (L && !Array.isArray(L.items)) L.items = [];
  const parts = [el("h3", null, t("lines_title"))];
  if (L) {
    parts.push(el("p", {class: "muted"}, t("lines_hint")),
      el("div", {class: "stack-3", id: "lines-rows"}, ...L.items.map(lineRow)));
  }
  parts.push(el("div", null, el("button", {type: "button", id: "line-add", disabled: !!L && L.items.length >= MAX_LINES, onclick: addLine}, t("line_add"))));
  if (L) {
    const cb = el("input", {type: "checkbox", id: "lines-ok"});
    cb.checked = !!L.confirmed;
    cb.addEventListener("change", () => { L.confirmed = cb.checked; paintLines(); updateBillNext(); });
    parts.push(
      moneyField("lines-total", "lines_total", L.total_charges_cents, c => { L.total_charges_cents = c; }),
      moneyField("lines-paid", "lines_paid", L.payments_cents, c => { L.payments_cents = c; }),
      payPartsNote(L.payment_parts),
      el("label", {class: "check", for: "lines-ok"}, cb, el("span", null, t("lines_ok"))));
  }
  fill(box, ...parts);
  paintLines();
}

// ---------- screen 7: insurance summary (EOB), between Bill and Questions when the bill says "insured"
const EOB_FIELDS = ["insurer_name", "provider_name", "date_of_service", "claim_number", "claim_status", "amount_billed_cents",
  "plan_discount_cents", "plan_paid_cents", "patient_owes_cents", "allowed_cents", "deductible_cents", "copay_cents", "coinsurance_cents",
  "not_covered_cents", "denial_reason", "appeal_deadline", "insurer_phone"];
const EOB_MONEY = new Set(["amount_billed_cents", "plan_discount_cents", "plan_paid_cents", "patient_owes_cents", "allowed_cents",
  "deductible_cents", "copay_cents", "coinsurance_cents", "not_covered_cents"]);
const EOB_DATES = new Set(["date_of_service", "appeal_deadline"]);
const EOB_STATUS = ["paid", "partially_paid", "denied", "pending"];
// S.eobDraft is the summary being checked; S.eob is that same object only while everything is confirmed (else null).
function clearEob() { // a new bill photo, a restart, "Not yet", or a bill that is no longer "insured" drops the insurance summary
  Object.assign(S, {eob: null, eobDraft: null, eobNotYet: false, eobExtracting: false, eobSeq: S.eobSeq + 1});
}
function eobBody() { // the extra /check and /dispute keys: the confirmed summary, or the person's "Not yet"
  const b = {};
  if (S.eob) b.eob = S.eob;
  if (S.eobNotYet) b.eob_not_yet = true;
  return b;
}
function billInsured() {
  const f = S.bill && S.bill.fields.insurance_status;
  return !!f && f.value === "insured";
}
function eobBack() {
  Object.assign(S, {eobExtracting: false, eobSeq: S.eobSeq + 1}); // an unfinished read is dropped; a read summary is kept
  show(2);
}
function eobNotYet() {
  clearEob();
  S.eobNotYet = true;
  show(3);
}
async function onEobFile(ev) {
  const f = ev.target.files[0];
  if (!f) return;
  const seq = (S.eobSeq += 1); // Back, Not yet, a restart or a newer upload makes this one stale
  Object.assign(S, {eob: null, eobDraft: null, eobNotYet: false, eobExtracting: true});
  renderEob(); // shows the "Reading the insurance summary..." status while S.eobExtracting
  const upload = await shrinkImage(f);
  if (seq !== S.eobSeq) return;
  const fd = new FormData();
  fd.append("file", upload);
  fd.append("kind", "eob");
  const dos = S.bill && S.bill.fields.date_of_service && S.bill.fields.date_of_service.value;
  if (dos) fd.append("date_of_service", dos);
  let failMsg = t("eob_read_failed"); // the insurance step has no hand-entry path: offer another photo or Not yet
  let draft = null;
  try {
    draft = await withTimeout(60000, async signal => {
      const r = await fetch("/extract", {method: "POST", body: fd, signal});
      if (seq !== S.eobSeq) return null;
      if (!r.ok) {
        if (r.status === 422) failMsg = t("eob_not_eob");
        else if (r.status === 413) failMsg = t("err_too_big");
        else if (r.status === 415) failMsg = t("err_type");
        else if (r.status === 429) failMsg = t("err_busy");
        throw new Error("extract");
      }
      const j = await r.json();
      if (!j || typeof j.fields !== "object" || !j.fields) throw new Error("extract");
      return j;
    });
  } catch (e) {
    draft = null;
  }
  if (seq !== S.eobSeq) return;
  if (draft && draft.lines && (!Array.isArray(draft.lines.items) || !draft.lines.items.length)) draft.lines = null; // no rows to check
  if (draft && draft.lines) draft.lines.confirmed = false;
  S.eobDraft = draft;
  S.eobExtracting = false;
  if (curScreen === 7) showMsg(draft ? "" : failMsg);
  renderEob();
}
function renderEob() {
  const root = document.getElementById("s7");
  if (S.eobDraft) { renderEobConfirm(root); return; }
  const file = el("input", {type: "file", accept: "image/png,image/jpeg", id: "eob-file", class: "sr-only", disabled: S.eobExtracting});
  file.addEventListener("change", onEobFile);
  const drop = el("label", {class: "drop", "aria-disabled": S.eobExtracting ? "true" : false},
    icon("camera"), el("span", null, t("eob_add")), el("small", {lang: "en", dir: "ltr"}, "PNG / JPEG"), file);
  fill(root, el("div", {class: "stack-8"},
    screenTitle(t("eob_title"), t("eob_ask")),
    drop,
    actions([el("button", {type: "button", id: "eob-back", onclick: eobBack}, t("back"))],
      el("button", {type: "button", id: "eob-notyet", onclick: eobNotYet}, t("eob_not_yet")) /* always clickable (Evan 2026-10-18); a read in flight goes stale via clearEob */)));
  if (S.eobExtracting) showBusy(t("eob_reading")); // a re-render while the photo is still being read keeps the spinner
}
// Continue is enabled only when every field is confirmed and any service lines are confirmed; p.why says what is missing.
function eobSync() {
  const E = S.eobDraft, next = document.getElementById("eob-next"), why = document.getElementById("eob-why");
  if (!E || !next || !why) return;
  const left = EOB_FIELDS.filter(n => !(E.fields[n] && E.fields[n].confirmed)).length;
  const linesOpen = !!(E.lines && !E.lines.confirmed);
  next.disabled = left > 0 || linesOpen;
  S.eob = next.disabled ? null : E;
  if (S.eob) S.eobNotYet = false;
  why.hidden = !next.disabled;
  if (why.hidden) fill(why);
  else fill(why, ...(left > 0 ? [t("why_all")] : [t("why_lines")]));
}
function eobPaintLines() {
  const p = document.getElementById("eob-lines-panel"), L = S.eobDraft && S.eobDraft.lines;
  if (p) p.className = "panel lines" + (L && L.confirmed ? " confirmed" : "");
}
function eobLinesEdited() { // any edit to the service lines unticks "These match my insurance summary."
  const L = S.eobDraft.lines;
  if (L) L.confirmed = false;
  const cb = document.getElementById("eob-lines-ok");
  if (cb) cb.checked = false;
  eobPaintLines();
  eobSync();
}
function eobLineRow(item, i) {
  const base = "eline-" + i;
  const date = el("input", {type: "date", id: base + "-date", dir: "auto", value: item.date || ""});
  date.addEventListener("input", () => { item.date = date.value.trim() || null; eobLinesEdited(); });
  const desc = el("input", {type: "text", id: base + "-desc", dir: "auto", maxlength: "120", autocomplete: "off", value: item.description || ""});
  desc.addEventListener("input", () => { item.description = desc.value; eobLinesEdited(); });
  return el("div", {class: "line-row eob-row"},
    el("div", {class: "line-money"}, el("label", {for: base + "-date"}, t("eob_l_date")), date),
    el("div", {class: "line-desc"}, el("label", {for: base + "-desc"}, t("line_desc")), desc),
    moneyField(base + "-billed", "eob_billed", item.amount_billed_cents, c => { item.amount_billed_cents = c; }, eobLinesEdited),
    moneyField(base + "-owes", "eob_owes", item.patient_owes_cents, c => { item.patient_owes_cents = c; }, eobLinesEdited),
    el("button", {type: "button", class: "line-rm", id: base + "-rm", "aria-label": t("line_remove") + ": " + (i + 1), onclick: () => eobRemoveLine(i)}, t("line_remove")));
}
function eobRemoveLine(i) {
  const E = S.eobDraft;
  E.lines.items.splice(i, 1);
  if (!E.lines.items.length) E.lines = null; // no rows left: nothing to confirm
  eobLinesEdited();
  renderEobLines();
}
function renderEobLines() {
  const box = document.getElementById("eob-lines-panel"), L = S.eobDraft && S.eobDraft.lines;
  if (!box) return;
  if (!L) { fill(box); box.hidden = true; eobSync(); return; }
  box.hidden = false;
  const cb = el("input", {type: "checkbox", id: "eob-lines-ok"});
  cb.checked = !!L.confirmed;
  cb.addEventListener("change", () => { L.confirmed = cb.checked; eobPaintLines(); eobSync(); });
  fill(box, el("h3", null, t("eob_lines_title")),
    el("div", {class: "stack-3", id: "eob-lines-rows"}, ...L.items.map(eobLineRow)),
    el("label", {class: "check", for: "eob-lines-ok"}, cb, el("span", null, t("eob_lines_ok"))));
  eobPaintLines();
  eobSync();
}
function renderEobConfirm(root) {
  const E = S.eobDraft;
  const rows = EOB_FIELDS.map(name => {
    const f = E.fields[name] || (E.fields[name] = {value: null, confidence: 0.0, confirmed: false});
    const id = "e-" + name;
    let input;
    if (name === "claim_status") {
      input = el("select", {id}, ...[["", t("ins_blank")]].concat(EOB_STATUS.map(v => [v, t("eob_st_" + v)]))
        .map(([v, label]) => el("option", {value: v, selected: (f.value || "") === v}, label)));
    } else if (EOB_DATES.has(name)) {
      input = el("input", {type: "date", id, dir: "auto", value: f.value || ""});
    } else if (EOB_MONEY.has(name)) {
      input = el("input", {type: "text", id, dir: "auto", inputmode: "decimal", value: typeof f.value === "number" ? centsToDollars(f.value) : ""});
    } else {
      input = el("input", {type: "text", id, dir: "auto", value: f.value || "", autocomplete: "off"});
    }
    const hint = el("p", {class: "hint", id: id + "-hint"});
    const ok = el("span", {class: "state-ok", "aria-hidden": "true"});
    input.setAttribute("aria-describedby", id + "-hint");
    const wrap = el("div", {class: "field panel"},
      el("label", {for: id}, t("eob_f_" + name)), input, hint, ok);
    const sync = () => {
      const blank = f.value === null || f.value === undefined || f.value === "";
      hint.textContent = blank ? t("eob_blank") : "";
      hint.hidden = !hint.textContent;
      ok.textContent = f.confirmed ? t("confirmed_word") : "";
      ok.hidden = !f.confirmed;
      wrap.className = "field panel" + (f.confirmed ? " confirmed" : blank ? " blank" : "");
    };
    const onEdit = () => {
      const v = input.value.trim();
      f.value = v === "" ? null : EOB_MONEY.has(name) ? dollarsToCents(v) : v;
      f.confidence = null;
      EOB_FIELDS.forEach(n => { E.fields[n].confirmed = false; }); // any edit unticks the one box
      eobSyncAll();
    };
    input.addEventListener(name === "claim_status" ? "change" : "input", onEdit);
    wrap.sync = sync;
    return wrap;
  });
  const eobAllCb = el("input", {type: "checkbox", id: "eob-all-ok"});
  const eobAllBox = el("div", {class: "panel confirm-all"}, el("label", {class: "check", for: "eob-all-ok"}, eobAllCb, el("span", null, t("confirm"))));
  const eobSyncAll = () => {
    eobAllCb.checked = EOB_FIELDS.every(n => E.fields[n].confirmed);
    rows.forEach(r => r.sync());
    eobSync();
  };
  eobAllCb.addEventListener("change", () => { EOB_FIELDS.forEach(n => { E.fields[n].confirmed = eobAllCb.checked; }); eobSyncAll(); });
  const next = el("button", {type: "button", class: "primary", id: "eob-next", disabled: true, "aria-describedby": "eob-why", onclick: () => { if (S.eob) { S.eobNotYet = false; show(3); } }}, t("continue_"));
  fill(root, el("div", {class: "stack-8"},
    screenTitle(t("eob_title"), t("eob_hint")),
    el("div", {id: "eob-fields", class: "stack-3"}, ...rows, eobAllBox, el("section", {class: "panel lines", id: "eob-lines-panel"})),
    el("div", {class: "stack-3"},
      actions([el("button", {type: "button", id: "eob-back", onclick: eobBack}, t("back")),
               el("button", {type: "button", class: "ghost", id: "eob-retake", onclick: () => { clearEob(); renderEob(); }}, t("eob_retake"))], next),
      el("p", {class: "why", id: "eob-why", role: "status", hidden: true}))));
  renderEobLines();
  eobSyncAll();
}

// ---------- screen 3: three questions
function renderQuestions() {
  const root = document.getElementById("s3");
  const size = el("input", {type: "number", id: "q-size", min: "1", max: "12", step: "1", value: S.size});
  const minus = el("button", {type: "button", class: "sq", id: "q-minus", "aria-label": t("q_minus")}, "\u2212");
  const plus = el("button", {type: "button", class: "sq", id: "q-plus", "aria-label": t("q_plus")}, "+");
  const income = el("input", {type: "text", id: "q-income", inputmode: "decimal", value: S.income, autocomplete: "off", "aria-describedby": "q-income-hint"});
  const incomeHint = el("p", {class: "hint", id: "q-income-hint"});
  const go = el("button", {type: "button", class: "primary", id: "q-go", onclick: submitAnswers}, t("see_result"));
  const why = el("p", {class: "why", id: "q-why"}, t("why_q"));
  const sizeNow = () => { // the household size as typed: an integer, or 0 when empty or not a number
    const n = Number(size.value);
    return size.value.trim() !== "" && Number.isFinite(n) ? Math.trunc(n) : 0;
  };
  const check = () => {
    S.size = size.value; S.income = income.value;
    incomeHint.textContent = (S.income.trim() !== "" && dollarsToCents(S.income) === null) ? t("income_hint") : "";
    incomeHint.hidden = !incomeHint.textContent;
    const n = Number(S.size);
    const wasMinus = document.activeElement === minus, wasPlus = document.activeElement === plus;
    minus.disabled = !(sizeNow() > 1);
    plus.disabled = sizeNow() >= 12;
    if (wasMinus && minus.disabled && !plus.disabled) plus.focus({preventScroll: true}); // keep the keyboard user on a live button
    if (wasPlus && plus.disabled && !minus.disabled) minus.focus({preventScroll: true});
    go.disabled = S.busy || !(Number.isInteger(n) && n >= 1 && n <= 12) || dollarsToCents(S.income) === null || S.tax === null;
    why.hidden = !go.disabled || S.busy;
  };
  const step = d => { size.value = String(Math.min(12, Math.max(1, sizeNow() + d))); check(); };
  minus.addEventListener("click", () => step(-1));
  plus.addEventListener("click", () => step(1));
  size.addEventListener("input", check);
  income.addEventListener("input", check);
  const taxBtn = (val, key, id) => optionButton(t(key), S.tax === val, () => { S.tax = val; keepFocus(renderQuestions); }, {id});
  fill(root, el("div", {class: "stack-8"},
    screenTitle(t("q_title"), tSafe("no_id")),
    el("div", {class: "stack-3"}, el("label", {for: "q-size"}, t("q_size")), el("div", {class: "num-step", dir: "ltr"}, minus, size, plus)),
    el("div", {class: "stack-3"}, el("label", {for: "q-income"}, t("q_income")),
      el("div", {class: "money-in", dir: "ltr"}, el("span", {"aria-hidden": "true"}, "$"), income), incomeHint),
    el("div", {class: "stack-3"}, el("h3", {id: "q-tax-label"}, t("q_tax")),
      el("div", {class: "grid-2", role: "group", "aria-labelledby": "q-tax-label"}, taxBtn(true, "yes", "tax-yes"), taxBtn(false, "no", "tax-no"))),
    el("div", {class: "stack-3"}, actions([el("button", {type: "button", onclick: () => show(2)}, t("back"))], go), why)));
  check();
  if (S.busy) setBusy(go, true);
}
async function submitAnswers() {
  const seq = (S.submitSeq = (S.submitSeq || 0) + 1); // Back or restart bumps S.submitSeq and cancels this submit
  S.answers = {contract_version: 1, language: S.lang, for_whom: S.forWhom, household_size: Number(S.size),
               annual_income_cents: dollarsToCents(S.income), files_tax_return: S.tax};
  S.busy = true; showBusy(t("load_evaluate"));
  setBusy(document.getElementById("q-go"), true);
  document.getElementById("q-why").hidden = true;
  try {
    const result = await post("/evaluate", {bill: S.bill, answers: S.answers});
    if (seq !== S.submitSeq) return;
    const checkP = post("/check", Object.assign({bill: S.bill}, eobBody()), 20000).catch(() => null); // free fixed-rule check, runs beside /explain; a failure only hides the card
    let explain = null; // no policy for the hospital: no estimate to explain, so no /explain call
    if (result.hospital_matches_policy !== false) {
      showBusy(t("load_explain"));
      explain = await post("/explain", {bill: S.bill, answers: S.answers}, 45000); // no result: the server recomputes it (saves ~11 KB uplink)
    }
    const check = await checkP;
    if (seq !== S.submitSeq) return; // checked BEFORE the assignments: a cancelled submit must not overwrite a newer result
    S.result = result; S.explain = explain; S.check = check;
  } catch (e) {
    if (seq !== S.submitSeq) return;
    S.busy = false; showMsg(e.message); renderQuestions();
    return;
  }
  S.view = viewFor(S.lang); showMsg(""); S.home = null; // new answers: recompute the all-bills totals
  S.busy = false; show(4);
}

// ---------- screen 4: result
function bandText(tier) { // "Up to 200%", "Above 200% up to 300%", "Above 400%"
  const key = tier.min_percent_exclusive == null ? "band_upto" : tier.max_percent == null ? "band_above" : "band_between";
  return tNodes(key, {min: tier.min_percent_exclusive, max: tier.max_percent});
}
function tierTable(r) { // the hospital's own tier table; the row that matches the household is marked
  const rows = r.tiers.map(tr => el("tr", tr.current ? {class: "you", "aria-current": "true"} : null,
    el("th", {scope: "row"}, ...bandText(tr), tr.current ? el("span", {class: "you-tag"}, ...tNodes("you_tag", {pct: r.percent_of_fpl})) : null),
    el("td", null, englishOnly("span", null, tr.label_en))));
  return el("table", null,
    el("thead", null, el("tr", null, el("th", {scope: "col"}, t("tbl_income")), el("th", {scope: "col"}, t("tbl_result")))),
    el("tbody", null, ...rows));
}
function deadlineLine(d) { // the English sentence with its date highlighted
  const i = d.text_en.indexOf(d.date);
  if (i < 0) return englishOnly("mark", {class: "hl"}, d.text_en);
  return el("span", {lang: "en", dir: "ltr"}, d.text_en.slice(0, i), el("mark", {class: "hl"}, d.date), d.text_en.slice(i + d.date.length));
}
function phoneLink(p) { return el("bdi", {lang: "en", dir: "ltr"}, el("a", {href: "tel:" + String(p).replace(/[^\d+]/g, "")}, p)); }
// "Want a person to help?" card. phone: the hospital's financial-assistance phone, or null when there is no policy for the hospital.
function helpCard(phone) {
  const li = (...kids) => el("li", {lang: "en", dir: "ltr"}, ...kids);
  const ext = (href, text) => el("a", {href, target: "_blank", rel: "noopener"}, text);
  return panel("", el("h3", null, t("help_title")), el("p", {class: "muted"}, t("help_note")),
    el("ul", null,
      phone ? li("The hospital's financial assistance office: ", phoneLink(phone)) : null,
      li("Dollar For (free help applying, English and Spanish): ", ext("https://dollarfor.org", "dollarfor.org")),
      li("Tennessee Justice Center (TennCare help)", TJC_PHONE ? ": " : null, TJC_PHONE ? phoneLink(TJC_PHONE) : null),
      li(el("a", {href: "tel:211"}, "211"), ": dial 211 for local help")));
}
function docUrl(url) { // a policy document's own page, shown as a link after its label (http/https only)
  return typeof url === "string" && /^https?:\/\//i.test(url) ? [" ", el("a", {href: url, target: "_blank", rel: "noopener"}, url)] : [];
}
function resultActions(primary) {
  return actions([
    el("button", {type: "button", onclick: () => show(3)}, t("back")),
    el("button", {type: "button", onclick: () => show(6)}, t("home_open")),
    ghostRestart()], primary || null);
}
// "Things to ask the hospital about": the fixed-rule flags from POST /check. Nothing when /check failed (S.check is null).
// notes: the screen's footnotes, so a flag's citation lands in the same numbered list.
function checkCard(notes) {
  const c = S.check;
  if (!c || typeof c !== "object") return null;
  const flags = Array.isArray(c.flags) ? c.flags : [];
  if (!flags.length) return c.lines_checked === true ? panel("", el("p", null, t("chk_none"))) : null;
  const total = c.total_to_ask_cents;
  return panel("", el("h3", null, t("chk_title")),
    el("ul", {class: "flags"}, ...flags.map(f => el("li", null,
      englishOnly("span", null, f.text_en),
      typeof f.amount_cents === "number" ? el("span", {class: "flag-amt", dir: "ltr"}, money(f.amount_cents)) : null,
      notes.mark(f.citation)))),
    typeof total === "number" && total > 0 ? el("p", {class: "chk-total"}, ...tNodes("chk_total", {amount: money(total)})) : null,
    el("p", {class: "muted"}, ...tSafe("chk_safety")),
    flags.some(f => f.letter_en) // /dispute needs at least one letter line (a different-visit flag alone has none)
      ? el("div", null, el("button", {type: "button", id: "letter-btn", onclick: () => { S.doc = "dispute"; show(5); loadPacket(); }}, t("chk_letter")))
      : null);
}
function renderResult() {
  const r = S.result, root = document.getElementById("s4");
  if (r.hospital_matches_policy === false) { // no policy for this hospital: no estimate at all, only the warning and where to get help
    const notes = makeNotes();
    const none = panel("warn", el("h3", null, t("r_mismatch_title")), el("p", null, ...tSafe(r.hospital_name_missing === true ? "r_no_hospital" : "r_mismatch_any")));
    none.setAttribute("role", "note");
    fill(root, el("div", {class: "stack-8"}, screenTitle(t("r_title")), none, checkCard(notes), helpCard(null), notes.list(), resultActions()));
    return;
  }
  const english = S.view === "en";
  const fb = S.explain.fallback_used;
  // One view at a time: the translated text, or English (the toggle, or when the number check failed).
  const showEn = english || fb;
  const showNative = S.lang !== "en" && !fb && !english;
  const enLines = showEn ? S.explain.text_en.split("\n") : [];
  const nativeLines = showNative ? S.explain.text.split("\n") : [];
  const nativeDir = dirOf(S.lang);
  const eligible = r.tier.eligible;
  const otherRoute = !eligible && typeof r.tier.other_route_en === "string" && r.tier.other_route_en !== ""; // above the tiers, but the hospital has another way
  // Footnote markers are numbered in the order they are created, so build the page top to bottom.
  const notes = makeNotes();
  const hero = panel("hero",
    el("div", {class: "hero-row"},
      typeof r.percent_of_fpl === "number" ? el("span", {class: "pct", dir: "ltr"}, r.percent_of_fpl + "%") : null,
      el("p", {class: "lead"}, ...tNodes("r_percent", {pct: r.percent_of_fpl, year: r.fpl.year}), notes.mark(r.fpl.citation))),
    el("p", {class: "decides"}, ...tSafe("r_decides")));
  const checkBlock = checkCard(notes); // built here so its footnote marks come right after the hero's
  const policyUsed = typeof r.policy_hospital_name === "string" ? el("p", {class: "muted"}, ...tNodes("r_policy_used", {name: r.policy_hospital_name})) : null;
  const tierBlock = Array.isArray(r.tiers) && r.tiers.length
    ? [el("p", {class: "excerpt-head"}, t("r_tier")), el("div", {class: "tbl"}, tierTable(r))]
    : [panel("", el("h3", null, t("r_tier")), englishOnly("p", {class: "stat"}, r.tier.label_en))];
  const tierNote = el("p", {class: "muted tbl-note"}, t("r_policy_en"), notes.mark(r.tier.citation));
  const conds = Array.isArray(r.conditions) ? r.conditions : [];
  const condPanel = conds.length
    ? panel("", el("h3", null, t("r_conditions")),
        el("ul", null, ...conds.map(c => el("li", null, englishOnly("span", null, c.text_en), notes.mark(c.citation)))))
    : null;
  const now = new Date();
  const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  const deadline = panel("warn", el("h3", {class: "with-icon"}, icon("calendar"), t("r_deadline")),
    el("p", {lang: "en", dir: "ltr"}, deadlineLine(r.deadline), notes.mark(r.deadline.citation)),
    r.deadline.date < today ? el("p", {class: "warn-text"}, ...tSafe("r_deadline_passed")) : null);
  const explain = panel("explain", el("h3", null, t("r_about")),
    ...enLines.map(l => el("p", {dir: "ltr", lang: "en"}, l)),
    ...nativeLines.map(l => el("p", {dir: nativeDir, lang: S.lang}, ...isolate(l))));
  const docs = el("ol", {class: "docs"}, ...r.documents.map(d => el("li", null, el("span", {lang: "en", dir: "ltr"}, d.label_en, ...docUrl(d.url), notes.mark(d.citation)))));
  const docsPanel = eligible ? panel("", el("h3", {class: "with-icon"}, icon("file"), t("r_docs")), docs) : null;
  const c = r.contacts;
  const contactPanel = eligible
    ? panel("", el("h3", null, t("r_contact"), notes.mark(c.citation)),
        el("dl", {class: "kv"},
          c.email ? el("dt", null, t("r_email")) : null,
          c.email ? el("dd", null, el("bdi", {lang: "en", dir: "ltr"}, el("a", {href: "mailto:" + c.email}, c.email))) : null,
          el("dt", null, t("r_phone")), el("dd", null, phoneLink(c.phone))))
    : panel("", el("h3", null, t("r_fa_office"), notes.mark(c.citation)),
        el("dl", {class: "kv"}, el("dt", null, t("r_phone")), el("dd", null, phoneLink(c.payment_plan_phone || c.phone))));
  const toggle = S.lang === "en" ? null
    : el("button", {type: "button", id: "r-toggle", onclick: () => { S.view = english ? S.lang : "en"; show(4); }}, english ? t("r_see_native") : t("r_see_en"));
  fill(root, el("div", {class: "stack-8"},
    screenTitle(t("r_title")),
    toggle,
    hero,
    checkBlock,
    policyUsed,
    el("div", {class: "stack-3"}, ...tierBlock, tierNote),
    condPanel,
    eligible || otherRoute ? deadline : null,
    explain,
    showNative ? el("p", {class: "muted"}, ...tSafe("ai_note")) : null,
    fb && !english ? el("p", {class: "muted"}, t("r_fallback")) : null,
    el("div", {class: "grid-md-2"}, docsPanel, contactPanel),
    eligible ? null
      : otherRoute ? el("div", {class: "stack-3"}, el("p", null, ...tSafe("r_other_route")), englishOnly("p", null, r.tier.other_route_en))
      : el("p", null, ...tSafe("r_no_packet")),
    helpCard(c.phone),
    notes.list(),
    resultActions(eligible ? el("button", {type: "button", class: "primary", onclick: () => { S.doc = "packet"; show(5); loadPacket(); }}, el("span", null, ...tSafe("r_packet"))) : null)));
}

// ---------- screen 6: home (all bills from this visit)
function money(cents) { // 481240 -> "$4,812.40"; integer math only
  const dollars = Math.floor(cents / 100), rest = cents % 100;
  return "$" + String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + String(rest).padStart(2, "0");
}
function icsText(s) { // RFC 5545 TEXT escaping
  return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r\n|\r|\n/g, "\\n");
}
function utcStamp(d) { // YYYYMMDDTHHMMSSZ
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
}
// RFC 5545 line folding: at most 75 octets (UTF-8 bytes) per line, never inside a character; each continuation starts with one space.
function foldLine(line) {
  const out = [];
  let cur = "", n = 0, limit = 75;
  for (const ch of line) { // iterates code points, so a surrogate pair is never split
    const cp = ch.codePointAt(0);
    const bytes = cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
    if (n + bytes > limit) { out.push(cur); cur = ""; n = 0; limit = 74; } // the leading space counts toward 75
    cur += ch; n += bytes;
  }
  out.push(cur);
  return out.join("\r\n ");
}
// events: [{date: "YYYYMMDD", summary: text}] -> iCalendar text, CRLF line endings (pure: easy to test)
function buildIcs(events, now) {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Billo//Demo//EN"];
  events.forEach((ev, i) => {
    const uid = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + "-" + i;
    lines.push("BEGIN:VEVENT", "UID:" + uid + "@billo.demo", "DTSTAMP:" + utcStamp(now),
      "DTSTART;VALUE=DATE:" + ev.date, "SUMMARY:" + icsText(ev.summary), "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
function downloadIcs(h) {
  const now = new Date();
  const later = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30); // the user's local today + 30 days
  const ymd = later.getFullYear() + String(later.getMonth() + 1).padStart(2, "0") + String(later.getDate()).padStart(2, "0");
  const ics = buildIcs([
    {date: h.earliest_deadline.date.replace(/-/g, ""), summary: t("ics_deadline")},
    {date: ymd, summary: t("ics_follow")},
  ], now);
  const url = URL.createObjectURL(new Blob([ics], {type: "text/calendar"}));
  const a = el("a", {href: url, download: "billo-reminders.ics"});
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000); // a moment later, so the download has started
}
function homeActions(primary) { // Back to the result, Start over; primary is the Retry button on a load error, else none
  return actions([
    el("button", {type: "button", onclick: () => { showMsg(""); show(4); }}, t("back")),
    ghostRestart()], primary || null);
}
function renderHome() {
  const root = document.getElementById("s6");
  const h = S.home;
  if (!h) {
    fill(root, el("div", {class: "stack-8"}, screenTitle(t("home_title")), homeActions()));
    showBusy(t("load_home"));
    const seq = (S.homeSeq = (S.homeSeq || 0) + 1);
    post("/household", {answers: S.answers, bill: S.bill}).then(result => {
      if (seq !== S.homeSeq || curScreen !== 6) return;
      S.home = result; showMsg(""); renderHome();
    }, e => {
      if (seq !== S.homeSeq || curScreen !== 6) return;
      showMsg(e.message);
      fill(root, el("div", {class: "stack-8"}, screenTitle(t("home_title")),
        homeActions(el("button", {type: "button", class: "primary", id: "home-retry", onclick: renderHome}, t("retry")))));
    });
    return;
  }
  const notes = makeNotes("home-fn"); // own anchor ids: the Result screen's notes stay in the DOM too
  const eligible = h.eligible === true; // not eligible: no covers panel, no "Apply by", no reminders, no calendar file
  const noneCounted = h.bills.length > 0 && h.bills.every(b => b.hospital_matches_policy !== true); // false = another hospital, null = no name: not counted
  const headline = eligible && noneCounted
    ? panel("warn", el("h3", null, t("r_mismatch_title")), el("p", null, ...tSafe("r_mismatch_real")))
    : eligible
    ? panel("hero",
        el("p", {class: "big-money", dir: "ltr"}, money(h.estimate_cents)),
        el("p", {class: "lead"}, ...tSafe("home_estimate", {amt: money(h.estimate_cents)})),
        el("p", {class: "muted"}, ...tSafe("home_estimate_note")))
    : h.tier && h.tier.other_route_en
      ? panel("hero", el("p", {class: "lead"}, ...tSafe("r_other_route")), englishOnly("p", {class: "muted"}, h.tier.other_route_en))
      : panel("hero", el("p", {class: "lead"}, ...tSafe("home_not_eligible")));
  // The user's own bill is from a hospital with no policy here, or shows no hospital name: the one-approval line, reminders,
  // calendar and this policy's contact would not apply to it.
  const mine = h.bills.find(b => b.source === "yours");
  const userOk = !mine || mine.hospital_matches_policy === true;
  const covers = eligible && userOk && h.one_application_covers_all
    ? panel("ok",
        el("p", null, ...tSafe("home_one_approval", {n: h.bills.filter(b => b.hospital_matches_policy === true).length}), notes.mark(h.coverage.citation)),
        englishOnly("p", {class: "muted"}, h.coverage.text_en))
    : null;
  const bills = el("ul", {class: "plain bills"}, ...h.bills.map(b => {
    const other = b.hospital_matches_policy !== true; // false = another hospital, null = no hospital name: listed, not counted
    return el("li", {class: "panel"},
    el("div", {class: "bill-top"},
      el("div", null,
        el("p", null, englishOnly("strong", null, b.label_en), b.source === "yours" ? " " + t("home_yours") : null),
        el("p", {class: "muted"}, t("f_statement") + ": ", bdiEn(b.statement_date))),
      el("span", {class: "bill-amt", dir: "ltr"}, money(b.amount_due_cents))),
    other ? el("p", {class: "bill-warn", role: "note"}, ...(b.hospital_matches_policy === null ? tSafe("r_no_hospital") : [t("r_mismatch_title")])) : null,
    // another hospital's bill: this policy's deadline and reduction do not apply to it
    eligible && !other ? el("p", {class: "bill-meta"}, ...tSafe("home_bill_deadline", {date: b.deadline.date}),
      " ", ...tSafe("home_bill_reduction", {amount: money(b.reduction_cents)})) : null);
  }));
  const c = h.contacts;
  const payPlan = eligible || !userOk ? null : panel("",
    el("h3", null, t("r_fa_office"), notes.mark(c.citation)),
    el("dl", {class: "kv"}, el("dt", null, t("r_phone")), el("dd", null, phoneLink(c.payment_plan_phone || c.phone))));
  const reminders = !eligible || !userOk ? null : panel("",
    el("h3", null, t("rem_title")),
    el("p", null, ...tSafe("rem_apply", {date: h.earliest_deadline.date})),
    el("p", null, ...tSafe("rem_follow", {phone: h.contacts.phone})),
    el("p", null, t("rem_reuse")),
    el("div", null, el("button", {type: "button", onclick: () => downloadIcs(h)}, t("rem_ics"))));
  fill(root, el("div", {class: "stack-8"},
    screenTitle(t("home_title")),
    headline,
    covers,
    bills,
    reminders,
    payPlan,
    notes.list(),
    homeActions()));
}

// ---------- screen 5: packet
function packetSkeleton() { return el("div", {class: "skeleton", "aria-hidden": "true"}); }
function renderPacketShell() {
  fill(document.getElementById("s5"), el("div", {class: "stack-8"},
    screenTitle(t(S.doc === "dispute" ? "d_title" : "p_title"), tSafe("p_sub")),
    el("div", {class: "paper", id: "packet-paper"}, packetSkeleton()),
    actions([
      el("button", {type: "button", onclick: () => show(4)}, t("back")),
      ghostRestart()],
      el("button", {type: "button", class: "primary", id: "print-btn", disabled: true, onclick: () => document.getElementById("packet-frame").contentWindow.print()}, icon("printer"), t("p_print")))));
}
async function loadPacket() {
  const seq = (S.packetSeq = (S.packetSeq || 0) + 1); // leaving this screen or starting a new packet makes this reply stale
  const paper = document.getElementById("packet-paper"), print = document.getElementById("print-btn");
  const dispute = S.doc === "dispute"; // the letter and the packet share this screen, iframe and print button
  showBusy(t(dispute ? "load_dispute" : "load_packet"));
  setBusy(print, true);
  try {
    const body = {bill: S.bill, answers: S.answers};
    if (dispute) Object.assign(body, eobBody()); // the letter may cite the confirmed insurance summary
    const page = await post(dispute ? "/dispute" : "/packet", body, 45000, true); // the server recomputes the result
    if (seq !== S.packetSeq || curScreen !== 5) return;
    const frame = el("iframe", {id: "packet-frame", title: t(dispute ? "d_title" : "p_title"), sandbox: "allow-modals allow-same-origin"});
    fill(paper, frame);
    frame.srcdoc = page;
    setBusy(print, false);
    showMsg("");
  } catch (e) {
    if (seq !== S.packetSeq || curScreen !== 5) return;
    setBusy(print, false);
    print.disabled = true;
    showMsg(e.message);
    fill(paper, el("div", {class: "stack-3"},
      el("button", {type: "button", class: "primary", id: "packet-retry", onclick: () => { show(5); loadPacket(); }}, t("retry"))));
  }
}

function restart() {
  if (S.imageUrl) URL.revokeObjectURL(S.imageUrl);
  // theme is deliberately not reset; every request counter is bumped (never reset to 0) so any
  // in-flight reply is dropped and cannot match the next request's number
  Object.assign(S, {view: viewFor(S.lang), bill: null, imageUrl: null, answers: null, result: null, explain: null, check: null, doc: "packet", size: "", income: "", tax: null, busy: false,
                    extractSeq: S.extractSeq + 1, submitSeq: S.submitSeq + 1, home: null, homeSeq: S.homeSeq + 1, extracting: false, packetSeq: S.packetSeq + 1});
  clearEob();
  showMsg(""); show(1);
}

const qrKey = new URLSearchParams(location.search).get("hospital");
S.fromQr = Object.prototype.hasOwnProperty.call(HOSPITALS, qrKey) ? qrKey : null;
document.getElementById("theme-btn").addEventListener("click", () => {
  S.theme = {auto: "light", light: "dark", dark: "auto"}[S.theme];
  applyTheme();
});
show(1);
