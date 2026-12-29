/**
 * BACKEND 100% GRATUITO CON VERIFICACIÓN REAL DE YOUTUBE (Google Sheets + Apps Script)
 *
 * REQUISITO PARA VERIFICAR SUSCRIPCIONES, COMENTARIOS Y LIKES REALES:
 * 1. Obtén gratis una YouTube Data API v3 Key en Google Cloud Console (10,000 unidades/día gratis).
 * 2. Pégala abajo en YOUTUBE_API_KEY (o en Propiedades del Script como YOUTUBE_API_KEY).
 * 3. Opcional: para verificar Likes y suscripciones privadas, configura un OAuth Client ID web
 *    en creators.json ("googleClientId") con el scope youtube.readonly.
 */

const AUTO_APPROVE = true;
const FOUNDER_HANDLE = "@JeydedMusic";
// Pega aquí tu clave gratuita de YouTube Data API v3 (o configúrala en Propiedades del Proyecto -> YOUTUBE_API_KEY)
const YOUTUBE_API_KEY = "AIzaSyD9xOEisWn4cE3xSZBbSQaSgwL1SGcZMDI";
// Opcional: si ya sabes tu Channel ID (empieza por UC...), pégalo aquí para ahorrar consultas
const FOUNDER_CHANNEL_ID = "UC3XMJ61-6qThDqHWQ0zYrXw";
const ADMIN_EMAIL = "jeydedmusic@gmail.com";
const BEP20_RECEIVE_WALLET = "0xbec39de5065622d420b8f301dd3d9aa94035b46b";
const BEP20_USDT_CONTRACT = "0x55d398326f99059ff775485246999027b3197955";
const BSC_RPC_URLS = [
  "https://bsc-dataseed.binance.org/",
  "https://bsc-dataseed1.defibit.io/",
  "https://bsc-dataseed1.ninicoin.io/",
  "https://bsc.publicnode.com"
];
const HIGH_TRAFFIC_THRESHOLD = 10; // Activa límite de 30 min solo cuando hay >10 fichas regulares
const ORDER_MAX_MS = 30 * 60 * 1000; // 30 minutos máximo en alta demanda
const DAILY_USER_LIMIT = 10000; // Máximo estándar diario de Google Cloud Console (10,000 unidades/día)
const REFERRAL_BONUS_FIRST_POINTS = 50; // Bono de 50 pts válido SOLO la primera vez que un referido nuevo sube su primera ficha
const REFERRAL_BONUS_REPEAT_POINTS = 20; // Luego, ambos ganan 20 pts cuando el referido nuevo publique su primera ficha
const OWN_UNLOCK_TARGET = 20; // Puntos propios requeridos para publicar ficha
const WELCOME_BONUS_POINTS = 20; // Regalo de bienvenida único (+20 pts) al iniciar sesión por primera vez
const NEW_INVITE_BONUS_POINTS = 0; // Sin puntos solo por registro: el bono se acredita al publicar su primera ficha
const PUBLIC_CACHE_KEY = "IMPULSA_PUBLIC_FEED_V1";
const PUBLIC_CACHE_TTL_SEC = 25;
const ACTIVE_PRESENCE_CACHE_KEY = "IMPULSA_ACTIVE_PRESENCE_V1";
const ACTIVE_PRESENCE_WINDOW_MS = 5 * 60 * 1000; // 5 minutos para usuarios conectados en vivo

const PACKAGES_MAP = {
  "pack-20": { usdt: 20, minNet: 19.95, points: 500, vip: false },
  "pack-50": { usdt: 50, minNet: 49.95, points: 1250, vip: false },
  "pack-100": { usdt: 100, minNet: 99.95, points: 2500, vip: false },
  "pack-200": { usdt: 200, minNet: 199.95, points: 5000, vip: true }
};

const HEADERS = [
  "ID",
  "Timestamp",
  "Nombre",
  "Handle",
  "Categoria",
  "ChannelUrl",
  "VideoUrl",
  "Pitch",
  "Colab",
  "InvitedBy",
  "Estado",
  "Referrals",
  "Karma",
  "BoostPoints",
  "BoostQuota",
  "BoostGoal",
  "BoostedAt",
  "SupportsReceived",
  "FounderSubVerificado",
  "OrderCost",
  "OrderQuota",
  "OrderStartSupports",
  "IsVip200",
  "Platform"
];

const VERIFY_HEADERS = [
  "Timestamp",
  "Handle",
  "ChannelID",
  "Tipo",
  "TargetID",
  "Metodo",
  "Puntos"
];

const WALLET_HEADERS = [
  "Handle",
  "ChannelID",
  "Puntos",
  "TotalGanados",
  "TotalCanjeados",
  "UpdatedAt",
  "HasVip200",
  "OwnEarnedPoints",
  "LockedPoints",
  "ReferredBy",
  "BonusUnlocked",
  "HasPaidPackage"
];

const PAYMENT_HEADERS = [
  "Timestamp",
  "OrderID",
  "Handle",
  "PackID",
  "USDT",
  "Puntos",
  "Metodo",
  "TxHash",
  "ReferredBy",
  "Estado",
  "NetReceivedUSDT"
];

const AFFILIATE_HEADERS = [
  "Handle",
  "Nombre",
  "Bep20Wallet",
  "Reserved",
  "Estado",
  "Registros",
  "Pagos",
  "VolumenUSDT",
  "SaldoUSDT",
  "CreatedAt",
  "LastActivityAt",
  "PayoutRequestedAt",
  "InProcessCount",
  "CompletedCount",
  "PointsGenerated",
  "PaidTotalUsdt",
  "LastPaidAt",
  "LastPayoutStatus",
  "LastPayoutAmount",
  "LastPayoutTxHash",
  "LastPayoutNote"
];

const REFERRAL_HEADERS = [
  "InviterHandle",
  "InvitedHandle",
  "Estado",
  "Puntos",
  "GastadoUSDT",
  "ComisionUSDT",
  "CreatedAt",
  "UpdatedAt"
];

const PAYOUT_HEADERS = [
  "PayoutID",
  "Handle",
  "Nombre",
  "Bep20Wallet",
  "MontoUSDT",
  "Estado",
  "RequestedAt",
  "PaidAt",
  "TxHash",
  "AdminNote"
];

function ensureHeaders(sheet, expectedHeaders) {
  if (!sheet || !expectedHeaders || !expectedHeaders.length) return;
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(expectedHeaders);
    return;
  }
  const lastCol = sheet.getLastColumn();
  if (lastCol < expectedHeaders.length) {
    const missing = expectedHeaders.slice(lastCol);
    sheet.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
  }
}

function setupSheets() {
  getSheet();
  getVerifySheet();
  getWalletSheet();
  getPaymentsSheet();
  getAffiliatesSheet();
  getReferralsSheet();
  getPayoutsSheet();
  invalidatePublicCache();
  return "Hojas y columnas de ImpulsaCreadores listas.";
}

function invalidatePublicCache() {
  try {
    CacheService.getScriptCache().remove(PUBLIC_CACHE_KEY);
  } catch (e) {
    // Ignorar error de cache
  }
}

function getPresenceMapFromCache() {
  const now = Date.now();
  let map = {};
  try {
    const raw = CacheService.getScriptCache().get(ACTIVE_PRESENCE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      for (const k in parsed) {
        if (now - Number(parsed[k] || 0) <= ACTIVE_PRESENCE_WINDOW_MS) {
          map[k] = Number(parsed[k]);
        }
      }
    }
  } catch (e) {
    map = {};
  }
  return map;
}

function recordActivePresence(sessionId) {
  const sid = String(sessionId || "").trim().slice(0, 64);
  const map = getPresenceMapFromCache();
  if (sid) {
    map[sid] = Date.now();
  }
  const keys = Object.keys(map);
  if (keys.length > DAILY_USER_LIMIT) {
    keys.sort((a, b) => map[a] - map[b]);
    const excess = keys.length - DAILY_USER_LIMIT;
    for (let i = 0; i < excess; i++) {
      delete map[keys[i]];
    }
  }
  try {
    CacheService.getScriptCache().put(ACTIVE_PRESENCE_CACHE_KEY, JSON.stringify(map), 360);
  } catch (e) {
    // Ignorar error de cache
  }
  return Math.max(1, Object.keys(map).length);
}

function getActiveUsersServerCount() {
  const count = Object.keys(getPresenceMapFromCache()).length;
  return Math.max(1, count);
}

function getCurrentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

function getCurrentDayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getDailyStatsServer() {
  const dayKey = getCurrentDayKey();
  const countKey = "DAILY_COUNT_" + dayKey;
  let count = 0;
  try {
    count = Math.max(0, Number(PropertiesService.getScriptProperties().getProperty(countKey) || 0));
  } catch (e) {
    count = 0;
  }
  return {
    day: dayKey,
    count: count,
    limit: DAILY_USER_LIMIT,
    remaining: Math.max(0, DAILY_USER_LIMIT - count)
  };
}

function checkAndRecordDailyUser(handle) {
  const clean = normalizeHandle(handle || "");
  if (!clean || clean === normalizeHandle(FOUNDER_HANDLE)) {
    return { allowed: true, stats: getDailyStatsServer() };
  }
  // Usuarios ya registrados con billetera guardada siempre pueden entrar
  if (findWalletRow("@" + clean, "")) {
    return { allowed: true, stats: getDailyStatsServer() };
  }

  const dayKey = getCurrentDayKey();
  const countKey = "DAILY_COUNT_" + dayKey;
  const props = PropertiesService.getScriptProperties();

  // Limpia contadores de días anteriores
  try {
    const allProps = props.getProperties();
    for (const k in allProps) {
      if ((k.indexOf("DAILY_COUNT_") === 0 || k.indexOf("DAILY_USERS_") === 0) && k !== countKey) {
        props.deleteProperty(k);
      }
    }
  } catch (e) {
    // Ignorar
  }

  let count = 0;
  try {
    count = Math.max(0, Number(props.getProperty(countKey) || 0));
  } catch (e) {
    count = 0;
  }

  const seenCacheKey = "DUSR_" + dayKey + "_" + clean;
  try {
    if (CacheService.getScriptCache().get(seenCacheKey)) {
      return { allowed: true, stats: { day: dayKey, count: count, limit: DAILY_USER_LIMIT, remaining: Math.max(0, DAILY_USER_LIMIT - count) } };
    }
  } catch (e) {
    // Continuar
  }

  if (count >= DAILY_USER_LIMIT) {
    return {
      allowed: false,
      stats: { day: dayKey, count: count, limit: DAILY_USER_LIMIT, remaining: 0 }
    };
  }

  count += 1;
  try {
    props.setProperty(countKey, String(count));
    CacheService.getScriptCache().put(seenCacheKey, "1", 21600);
  } catch (e) {
    // Ignorar si supera cuota
  }
  return {
    allowed: true,
    stats: { day: dayKey, count: count, limit: DAILY_USER_LIMIT, remaining: Math.max(0, DAILY_USER_LIMIT - count) }
  };
}

function purgeRowsOlderThanMonthStart(sheet, dateColIdx, shouldPreserveRowFn) {
  if (!sheet || sheet.getLastRow() < 2) return 0;
  const monthStartMs = Date.parse(getCurrentMonthKey() + "-01T00:00:00.000Z");
  const rows = sheet.getDataRange().getValues();
  let deleted = 0;
  for (let i = rows.length - 1; i >= 1; i--) {
    if (shouldPreserveRowFn && shouldPreserveRowFn(rows[i])) continue;
    const rawDate = String(rows[i][dateColIdx] || "").trim();
    const rowMs = Date.parse(rawDate);
    if (!isNaN(rowMs) && rowMs < monthStartMs) {
      sheet.deleteRow(i + 1);
      deleted++;
    }
  }
  return deleted;
}

function runMonthlyCleanupServer(forceRun) {
  const props = PropertiesService.getScriptProperties();
  const curMonth = getCurrentMonthKey();
  const lastMonth = props.getProperty("LAST_CLEANUP_MONTH") || "";
  if (!forceRun && lastMonth === curMonth) {
    return { ran: false, month: curMonth, lastCleanupMonth: lastMonth };
  }

  // Asegura respaldo HasPaidPackage en Billeteras_YT antes de purgar Pagos_USDT del mes anterior
  const pSheet = getPaymentsSheet();
  const pRows = pSheet.getDataRange().getValues();
  for (let p = 1; p < pRows.length; p++) {
    if (String(pRows[p][9] || "") === "Pago aprobado") {
      grantPaidPackage(String(pRows[p][2] || ""), "");
    }
  }

  const deletedPayments = purgeRowsOlderThanMonthStart(pSheet, 0, null);
  const deletedPayouts = purgeRowsOlderThanMonthStart(getPayoutsSheet(), 7, function (r) {
    // Nunca borra solicitudes pendientes de pago
    return String(r[5] || "") !== "paid";
  });
  const deletedVerifies = purgeRowsOlderThanMonthStart(getVerifySheet(), 0, function (r) {
    const t = String(r[3] || "");
    return t === "FOUNDER_SUB" || t === "WELCOME_LOGIN" || t === "REF_NEW_REG" || t === "FIRST_50_REF_BONUS" || t === "FIRST_REF_REG" || t === "SHARE_REF_LINK";
  });
  const deletedRefs = purgeRowsOlderThanMonthStart(getReferralsSheet(), 7, null);
  const deletedFinishedCards = purgeRowsOlderThanMonthStart(getSheet(), 1, function (r) {
    const hClean = normalizeHandle(r[3]);
    if (hClean === normalizeHandle(FOUNDER_HANDLE)) return true;
    const goalStr = String(r[15] || "").trim();
    const quotaNum = Number(r[14] || 0);
    const supportsNum = Number(r[17] || 0);
    const isFinished =
      (quotaNum > 0 && supportsNum >= quotaNum) ||
      goalStr.indexOf("Orden cerrada") === 0 ||
      goalStr.indexOf("Tiempo 30m cumplido") === 0;
    return !isFinished;
  });

  // Limpia solo las tarjetas/esperas expiradas sin tocar a ningún socio activo ni usuarios guardados
  props.setProperty("LAST_CLEANUP_MONTH", curMonth);
  invalidatePublicCache();
  return {
    ran: true,
    month: curMonth,
    lastCleanupMonth: curMonth,
    deleted: {
      payments: deletedPayments,
      payouts: deletedPayouts,
      verifies: deletedVerifies,
      referrals: deletedRefs,
      finishedCards: deletedFinishedCards
    }
  };
}

function instalarLimpiezaMensual() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "ejecutarLimpiezaMensualTrigger") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("ejecutarLimpiezaMensualTrigger").timeBased().onMonthDay(1).atHour(3).create();
  return "Trigger mensual instalado correctamente.";
}

function ejecutarLimpiezaMensualTrigger() {
  runMonthlyCleanupServer(false);
}

function isProtectedOwnerRow(row, handleColIdx, channelIdColIdx) {
  const h = handleColIdx >= 0 ? normalizeHandle(row[handleColIdx]) : "";
  if (h && h === normalizeHandle(FOUNDER_HANDLE)) return true;
  if (channelIdColIdx >= 0 && FOUNDER_CHANNEL_ID) {
    const ch = String(row[channelIdColIdx] || "").trim();
    if (ch && ch === String(FOUNDER_CHANNEL_ID)) return true;
  }
  return false;
}

function clearSheetExceptOwnerServer(sheetObj, handleColIdx, channelIdColIdx) {
  if (!sheetObj) return 0;
  const lastRow = sheetObj.getLastRow();
  if (lastRow <= 1) return 0;
  const rows = sheetObj.getDataRange().getValues();
  const width = rows[0].length;
  const kept = [rows[0]];
  let deletedCount = 0;
  for (let i = 1; i < rows.length; i++) {
    if (isProtectedOwnerRow(rows[i], handleColIdx, channelIdColIdx)) {
      kept.push(rows[i]);
    } else {
      deletedCount++;
    }
  }
  if (deletedCount === 0) return 0;
  sheetObj.clearContents();
  sheetObj.getRange(1, 1, kept.length, width).setValues(kept);
  return deletedCount;
}

function resetAllUsersDataServer() {
  const deleted = {
    wallets: clearSheetExceptOwnerServer(getWalletSheet(), 0, 1),
    verifications: clearSheetExceptOwnerServer(getVerifySheet(), 1, 2),
    referrals: clearSheetExceptOwnerServer(getReferralsSheet(), 1, -1),
    payments: clearSheetExceptOwnerServer(getPaymentsSheet(), 2, -1),
    cards: clearSheetExceptOwnerServer(getSheet(), 3, -1)
  };

  // Reinicia métricas de referidos/compras en Socios_Marketing manteniendo los socios activos y el cupo
  try {
    const aSheet = getAffiliatesSheet();
    const aRows = aSheet.getDataRange().getValues();
    for (let i = 1; i < aRows.length; i++) {
      aSheet.getRange(i + 1, 6, 1, 4).setValues([[0, 0, 0, 0]]);
      aSheet.getRange(i + 1, 13, 1, 3).setValues([[0, 0, 0]]);
    }
  } catch (e) {
    // Ignorar si no existe
  }

  // Limpia contadores diarios y cachés
  try {
    const props = PropertiesService.getScriptProperties();
    const allProps = props.getProperties();
    for (const k in allProps) {
      if (k.indexOf("DAILY_COUNT_") === 0 || k.indexOf("DAILY_USERS_") === 0) {
        props.deleteProperty(k);
      }
    }
  } catch (e) {
    // Ignorar
  }

  invalidatePublicCache();
  try {
    CacheService.getScriptCache().remove(ACTIVE_PRESENCE_CACHE_KEY);
  } catch (e) {
    // Ignorar
  }
  return deleted;
}

// Ejecutable directamente desde el editor de Apps Script -> Ejecutar -> resetearTodaLaDataUsuarios
function resetearTodaLaDataUsuarios() {
  return resetAllUsersDataServer();
}

function getPayoutsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Retiros_Socios");
  if (!sheet) sheet = ss.insertSheet("Retiros_Socios");
  ensureHeaders(sheet, PAYOUT_HEADERS);
  return sheet;
}

function getAffiliatePayoutsServer(handle) {
  const clean = normalizeHandle(handle || "");
  const rows = getPayoutsSheet().getDataRange().getValues();
  const list = [];
  for (let i = rows.length - 1; i >= 1; i--) {
    const r = rows[i];
    if (clean && normalizeHandle(r[1]) !== clean) continue;
    list.push({
      payoutId: String(r[0] || ""),
      handle: String(r[1] || ""),
      name: String(r[2] || ""),
      bep20Wallet: String(r[3] || ""),
      amountUsdt: Number(r[4] || 0),
      status: String(r[5] || "processing"),
      requestedAt: String(r[6] || ""),
      paidAt: String(r[7] || ""),
      txHash: String(r[8] || ""),
      note: String(r[9] || "")
    });
  }
  return list;
}

function getPaymentsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Pagos_USDT");
  if (!sheet) sheet = ss.insertSheet("Pagos_USDT");
  ensureHeaders(sheet, PAYMENT_HEADERS);
  return sheet;
}

function getAffiliatesSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Socios_Marketing");
  if (!sheet) sheet = ss.insertSheet("Socios_Marketing");
  ensureHeaders(sheet, AFFILIATE_HEADERS);
  return sheet;
}

function getReferralsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Referidos_Socios");
  if (!sheet) sheet = ss.insertSheet("Referidos_Socios");
  ensureHeaders(sheet, REFERRAL_HEADERS);
  return sheet;
}

function countActiveAffiliatesServer() {
  const aRows = getAffiliatesSheet().getDataRange().getValues();
  let count = 0;
  for (let i = 1; i < aRows.length; i++) {
    const h = String(aRows[i][0] || "").trim();
    if (h && String(aRows[i][4] || "").trim().toLowerCase() === "active") {
      count++;
    }
  }
  return count;
}

function getAffiliateStatsServer() {
  pruneInactiveAffiliatesServer();
  promoteWaitlistPartnersServer();
  const cap = getAffiliateCap();
  const activeCount = countActiveAffiliatesServer();
  return {
    cap: cap,
    activeCount: activeCount,
    availableCount: Math.max(0, cap - activeCount)
  };
}

function promoteWaitlistPartnersServer() {
  const aSheet = getAffiliatesSheet();
  const aRows = aSheet.getDataRange().getValues();
  const cap = getAffiliateCap();
  let activeCount = 0;
  for (let i = 1; i < aRows.length; i++) {
    if (String(aRows[i][4] || "") === "active") activeCount++;
  }
  if (activeCount >= cap) return 0;
  let promoted = 0;
  const nowIso = new Date().toISOString();
  for (let i = 1; i < aRows.length && activeCount < cap; i++) {
    if (String(aRows[i][4] || "") === "waitlist") {
      aSheet.getRange(i + 1, 5).setValue("active");
      aSheet.getRange(i + 1, 11).setValue(nowIso);
      activeCount++;
      promoted++;
    }
  }
  return promoted;
}

function getPartnerReferralsServer(inviterHandle) {
  const cleanInviter = normalizeHandle(inviterHandle);
  if (!cleanInviter) return [];
  const rRows = getReferralsSheet().getDataRange().getValues();
  const list = [];
  for (let i = 1; i < rRows.length; i++) {
    if (normalizeHandle(rRows[i][0]) === cleanInviter) {
      list.push({
        inviter: String(rRows[i][0]),
        invited: String(rRows[i][1]),
        status: String(rRows[i][2] || "in_process"),
        points: Number(rRows[i][3] || 0),
        pointsGenerated: Number(rRows[i][3] || 0),
        spentUsdt: Number(rRows[i][4] || 0),
        commissionUsdt: Number(rRows[i][5] || 0),
        createdAt: String(rRows[i][6] || ""),
        updatedAt: String(rRows[i][7] || "")
      });
    }
  }
  list.sort(function (a, b) {
    const spentDiff = Number(b.spentUsdt || 0) - Number(a.spentUsdt || 0);
    if (Math.abs(spentDiff) > 0.0001) return spentDiff;
    const ptsDiff = Number(b.points || 0) - Number(a.points || 0);
    if (ptsDiff !== 0) return ptsDiff;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });
  return list;
}

function upsertReferralProgressServer(inviterHandle, invitedHandle, opts) {
  const cleanInviter = normalizeHandle(inviterHandle);
  const cleanInvited = normalizeHandle(invitedHandle);
  if (!cleanInviter || !cleanInvited || cleanInviter === cleanInvited) return;
  const o = opts || {};
  const rSheet = getReferralsSheet();
  const rRows = rSheet.getDataRange().getValues();
  const nowIso = new Date().toISOString();
  let foundRow = -1;
  for (let i = 1; i < rRows.length; i++) {
    if (normalizeHandle(rRows[i][0]) === cleanInviter && normalizeHandle(rRows[i][1]) === cleanInvited) {
      foundRow = i + 1;
      break;
    }
  }
  let isNew = false;
  if (foundRow === -1) {
    isNew = true;
    const initPts = Math.max(0, Number(o.points || 0) + Number(o.addPoints || 0));
    const initSpent = Math.max(0, Number(o.addSpentUsdt || 0));
    const initComm = Math.max(0, Number(o.addCommissionUsdt || 0));
    const initStatus = o.status || (initPts >= OWN_UNLOCK_TARGET ? "completed" : "in_process");
    rSheet.appendRow([
      "@" + cleanInviter,
      "@" + cleanInvited,
      initStatus,
      initPts,
      initSpent,
      initComm,
      nowIso,
      nowIso
    ]);
  } else {
    const rowVals = rRows[foundRow - 1];
    const nextPts = o.points !== undefined
      ? Math.max(Number(rowVals[3] || 0), Number(o.points || 0))
      : Number(rowVals[3] || 0) + Number(o.addPoints || 0);
    const nextSpent = Number(rowVals[4] || 0) + Number(o.addSpentUsdt || 0);
    const nextComm = Number(rowVals[5] || 0) + Number(o.addCommissionUsdt || 0);
    const nextStatus = o.status || (nextPts >= OWN_UNLOCK_TARGET ? "completed" : String(rowVals[2] || "in_process"));
    rSheet.getRange(foundRow, 3).setValue(nextStatus);
    rSheet.getRange(foundRow, 4).setValue(nextPts);
    rSheet.getRange(foundRow, 5).setValue(nextSpent);
    rSheet.getRange(foundRow, 6).setValue(nextComm);
    rSheet.getRange(foundRow, 8).setValue(nowIso);
  }

  // Sincroniza totales de referidos en Socios_Marketing
  const partnerRefs = getPartnerReferralsServer(cleanInviter);
  let inProc = 0;
  let comp = 0;
  let ptsSum = 0;
  partnerRefs.forEach(function (pr) {
    if (pr.status === "completed") comp++;
    else inProc++;
    ptsSum += Number(pr.points || 0);
  });
  const aSheet = getAffiliatesSheet();
  const aRows = aSheet.getDataRange().getValues();
  for (let j = 1; j < aRows.length; j++) {
    if (normalizeHandle(aRows[j][0]) === cleanInviter) {
      if (isNew || partnerRefs.length > 0) {
        aSheet.getRange(j + 1, 6).setValue(partnerRefs.length);
        aSheet.getRange(j + 1, 13).setValue(inProc);
        aSheet.getRange(j + 1, 14).setValue(comp);
        aSheet.getRange(j + 1, 15).setValue(ptsSum);
      }
      aSheet.getRange(j + 1, 11).setValue(nowIso);
      break;
    }
  }
}

function getAffiliateCap() {
  const val = Number(PropertiesService.getScriptProperties().getProperty("AFFILIATE_CAP") || 2);
  return val > 0 ? val : 2;
}

function setAffiliateCap(cap) {
  PropertiesService.getScriptProperties().setProperty("AFFILIATE_CAP", String(Math.max(1, Math.floor(cap))));
}

function getGoogleUserEmail(accessToken) {
  if (!accessToken) return "";
  const res = UrlFetchApp.fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    method: "get",
    headers: { Authorization: "Bearer " + accessToken },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 400) return "";
  const data = JSON.parse(res.getContentText() || "{}");
  return String(data.email || "").trim().toLowerCase();
}

function isAdminToken(accessToken) {
  return getGoogleUserEmail(accessToken) === ADMIN_EMAIL.toLowerCase();
}

function hasPaidPackageServer(handle) {
  const found = findWalletRow(handle, "");
  if (found && String(found.row[11] || "").toLowerCase() === "si") {
    return true;
  }
  const clean = normalizeHandle(handle);
  if (!clean) return false;
  const pRows = getPaymentsSheet().getDataRange().getValues();
  for (let i = 1; i < pRows.length; i++) {
    if (normalizeHandle(pRows[i][2]) === clean && String(pRows[i][9] || "") === "Pago aprobado") {
      return true;
    }
  }
  return false;
}

function grantPaidPackage(handle, channelId) {
  const cleanH = "@" + normalizeHandle(handle || channelId);
  const found = findWalletRow(cleanH, channelId);
  if (!found) {
    getWalletSheet().appendRow([cleanH, String(channelId || ""), 0, 0, 0, new Date().toISOString(), "no", 0, 0, "", "no", "si"]);
    return;
  }
  found.sheet.getRange(found.rowIndex, 12).setValue("si");
}

function grantVip200(handle, channelId) {
  const cleanH = "@" + normalizeHandle(handle || channelId);
  const found = findWalletRow(cleanH, channelId);
  if (!found) {
    getWalletSheet().appendRow([cleanH, String(channelId || ""), 0, 0, 0, new Date().toISOString(), "si", 0, 0, "", "no", "si"]);
    return;
  }
  found.sheet.getRange(found.rowIndex, 7).setValue("si");
  found.sheet.getRange(found.rowIndex, 12).setValue("si");
}

function hasVip200Flag(handle, channelId) {
  const found = findWalletRow(handle, channelId);
  return Boolean(found && String(found.row[6] || "").toLowerCase() === "si");
}

function parseTokenAmount18(hexStr) {
  const cleanHex = String(hexStr || "0x0").replace(/^0x/i, "").replace(/^0+/, "");
  if (!cleanHex) return 0;
  try {
    if (typeof BigInt !== "undefined") {
      const wei = BigInt("0x" + cleanHex);
      const whole = Number(wei / BigInt("1000000000000000000"));
      const frac = Number((wei % BigInt("1000000000000000000")) / BigInt("100000000000000")) / 10000;
      return whole + frac;
    }
  } catch (err) {
    // Fallback abajo
  }
  return parseInt(cleanHex, 16) / 1e18;
}

function verifyBep20UsdtTxOnChain(txHash, minNetUsdt) {
  if (!/^0x[a-fA-F0-9]{64}$/.test(String(txHash || ""))) {
    return { ok: false, error: "Formato de hash BEP-20 inválido. Debe empezar por 0x y tener 66 caracteres en total." };
  }
  const rpcPayload = {
    jsonrpc: "2.0",
    id: 1,
    method: "eth_getTransactionReceipt",
    params: [txHash]
  };
  let receipt = null;
  let reachedAnyNode = false;

  for (let u = 0; u < BSC_RPC_URLS.length; u++) {
    try {
      const res = UrlFetchApp.fetch(BSC_RPC_URLS[u], {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify(rpcPayload),
        muteHttpExceptions: true
      });
      if (res.getResponseCode() < 400) {
        reachedAnyNode = true;
        const data = JSON.parse(res.getContentText() || "{}");
        if (data && data.result) {
          receipt = data.result;
          break;
        }
      }
    } catch (e) {
      // Probar siguiente nodo RPC BSC
    }
  }

  if (!reachedAnyNode) {
    return { ok: false, error: "No se pudo consultar la red BEP-20 temporalmente. Intenta de nuevo en unos segundos." };
  }
  if (!receipt) {
    return { ok: false, error: "Transacción aún no confirmada en BSC (BEP-20). Espera 15 segundos a que marque Confirmed." };
  }
  if (receipt.status !== "0x1") {
    return { ok: false, error: "La transacción falló en blockchain." };
  }

  const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
  const targetWalletHex = BEP20_RECEIVE_WALLET.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  const logs = receipt.logs || [];
  for (let i = 0; i < logs.length; i++) {
    const log = logs[i];
    if (String(log.address || "").toLowerCase() !== BEP20_USDT_CONTRACT.toLowerCase()) continue;
    const topics = log.topics || [];
    if (
      String(topics[0] || "").toLowerCase() === transferTopic &&
      String(topics[2] || "").toLowerCase().replace(/^0x/, "") === targetWalletHex
    ) {
      // USDT en BEP-20 usa 18 decimales; acepta tolerancia por comisión descontada por la red
      const amountUsdt = parseTokenAmount18(log.data || "0x0");
      if (amountUsdt >= Number(minNetUsdt || 0)) {
        return { ok: true, amountUsdt: amountUsdt };
      }
      return {
        ok: false,
        error: "El monto neto recibido (" + amountUsdt.toFixed(2) + " USDT) es inferior al mínimo aceptado con comisión (" + Number(minNetUsdt || 0).toFixed(2) + " USDT)."
      };
    }
  }
  return { ok: false, error: "La transacción no corresponde a un envío USDT BEP-20 hacia " + BEP20_RECEIVE_WALLET };
}

function getPartnerRowObj(handle) {
  const clean = normalizeHandle(handle);
  if (!clean) return null;
  const aRows = getAffiliatesSheet().getDataRange().getValues();
  for (let i = 1; i < aRows.length; i++) {
    if (normalizeHandle(aRows[i][0]) === clean) {
      return {
        handle: String(aRows[i][0]),
        name: String(aRows[i][1]),
        bep20Wallet: String(aRows[i][2]),
        status: String(aRows[i][4]),
        registrations: Number(aRows[i][5] || 0),
        paidCount: Number(aRows[i][6] || 0),
        volumeUsdt: Number(aRows[i][7] || 0),
        balanceUsdt: Number(aRows[i][8] || 0),
        createdAt: String(aRows[i][9] || ""),
        lastActivityAt: String(aRows[i][10] || ""),
        payoutRequestedAt: String(aRows[i][11] || ""),
        inProcessCount: Number(aRows[i][12] || 0),
        completedCount: Number(aRows[i][13] || 0),
        pointsGenerated: Number(aRows[i][14] || 0),
        paidTotalUsdt: Number(aRows[i][15] || 0),
        lastPaidAt: String(aRows[i][16] || ""),
        lastPayoutStatus: String(aRows[i][17] || (aRows[i][11] ? "processing" : (Number(aRows[i][15] || 0) > 0 ? "paid" : ""))),
        lastPayoutAmount: Number(aRows[i][18] || 0),
        lastPayoutTxHash: String(aRows[i][19] || ""),
        lastPayoutNote: String(aRows[i][20] || "")
      };
    }
  }
  return null;
}

function pruneInactiveAffiliatesServer() {
  // Los socios activos permanecen guardados hasta darse de baja o ser eliminados manualmente por el admin.
  return 0;
}

function creditAffiliateCommission(inviterHandle, usdtAmount, buyerHandle) {
  const clean = normalizeHandle(inviterHandle);
  if (!clean) return;
  const commission = Math.round(Number(usdtAmount || 0) * 0.3 * 100) / 100;
  const aSheet = getAffiliatesSheet();
  const rows = aSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (normalizeHandle(rows[i][0]) === clean && String(rows[i][4] || "") === "active") {
      const prevPays = Number(rows[i][6] || 0);
      const prevVol = Number(rows[i][7] || 0);
      const prevBal = Number(rows[i][8] || 0);
      aSheet.getRange(i + 1, 7).setValue(prevPays + 1);
      aSheet.getRange(i + 1, 8).setValue(prevVol + Number(usdtAmount || 0));
      aSheet.getRange(i + 1, 9).setValue(prevBal + commission);
      aSheet.getRange(i + 1, 11).setValue(new Date().toISOString());
      break;
    }
  }
  if (buyerHandle) {
    upsertReferralProgressServer(clean, buyerHandle, {
      addSpentUsdt: Number(usdtAmount || 0),
      addCommissionUsdt: commission
    });
  }
}

function getApiKey() {
  const propKey = PropertiesService.getScriptProperties().getProperty("YOUTUBE_API_KEY");
  return (propKey || YOUTUBE_API_KEY || "").trim();
}

function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  ensureHeaders(sheet, HEADERS);
  return sheet;
}

function getVerifySheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Verificaciones_YT");
  if (!sheet) {
    sheet = ss.insertSheet("Verificaciones_YT");
  }
  ensureHeaders(sheet, VERIFY_HEADERS);
  return sheet;
}

function getWalletSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName("Billeteras_YT");
  if (!sheet) {
    sheet = ss.insertSheet("Billeteras_YT");
  }
  ensureHeaders(sheet, WALLET_HEADERS);
  return sheet;
}

function findWalletRow(handle, channelId) {
  const cleanH = normalizeHandle(handle);
  const wSheet = getWalletSheet();
  const rows = wSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (
      (cleanH && normalizeHandle(rows[i][0]) === cleanH) ||
      (channelId && String(rows[i][1] || "") === String(channelId))
    ) {
      return { sheet: wSheet, rowIndex: i + 1, row: rows[i] };
    }
  }
  return null;
}

function getWalletBalance(handle, channelId) {
  const found = findWalletRow(handle, channelId);
  return found ? Number(found.row[2] || 0) : 0;
}

function creditWallet(handle, channelId, delta, isOwnAction) {
  const cleanH = "@" + normalizeHandle(handle || channelId);
  const amount = Math.max(0, Number(delta || 0));
  const found = findWalletRow(cleanH, channelId);
  const now = new Date().toISOString();
  if (!found) {
    const ownInit = isOwnAction ? amount : 0;
    getWalletSheet().appendRow([cleanH, String(channelId || ""), amount, amount, 0, now, "no", ownInit, 0, "", "no"]);
    return amount;
  }
  let newBalance = Number(found.row[2] || 0) + amount;
  let newEarned = Number(found.row[3] || 0) + amount;
  found.sheet.getRange(found.rowIndex, 3).setValue(newBalance);
  found.sheet.getRange(found.rowIndex, 4).setValue(newEarned);
  found.sheet.getRange(found.rowIndex, 6).setValue(now);
  if (isOwnAction && amount > 0) {
    const newOwn = Number(found.row[7] || 0) + amount;
    found.sheet.getRange(found.rowIndex, 8).setValue(newOwn);
    const refBy = String(found.row[9] || "").trim();
    const alreadyUnlocked = String(found.row[10] || "").toLowerCase() === "si";
    if (refBy) {
      upsertReferralProgressServer(refBy, cleanH, {
        points: newOwn,
        status: alreadyUnlocked ? "completed" : "in_process"
      });
    }
  }
  if (channelId && !found.row[1]) {
    found.sheet.getRange(found.rowIndex, 2).setValue(String(channelId));
  }
  return newBalance;
}

function releaseReferralOnCardPublishServer(handle, channelId, fallbackInvitedBy) {
  const cleanH = "@" + normalizeHandle(handle || channelId);
  const found = findWalletRow(cleanH, channelId);
  if (!found) return { released: false, bonusAwarded: 0, inviter: "" };

  const alreadyUnlocked = String(found.row[10] || "").toLowerCase() === "si";
  if (alreadyUnlocked) return { released: false, bonusAwarded: 0, inviter: String(found.row[9] || "").trim() };

  let refBy = String(found.row[9] || "").trim();
  if (!refBy && fallbackInvitedBy && Number(found.row[7] || 0) <= WELCOME_BONUS_POINTS) {
    const cleanFb = "@" + normalizeHandle(fallbackInvitedBy);
    if (cleanFb !== "@" && normalizeHandle(cleanFb) !== normalizeHandle(cleanH)) {
      refBy = cleanFb;
      found.sheet.getRange(found.rowIndex, 10).setValue(refBy);
    }
  }
  if (!refBy || normalizeHandle(refBy) === normalizeHandle(cleanH)) {
    return { released: false, bonusAwarded: 0, inviter: "" };
  }

  const now = new Date().toISOString();
  const isFirst50 = !hasClaimedAction(refBy, "FIRST_50_REF_BONUS", "FIRST_50", "");
  const bonusAwarded = isFirst50 ? REFERRAL_BONUS_FIRST_POINTS : REFERRAL_BONUS_REPEAT_POINTS;
  if (isFirst50) {
    getVerifySheet().appendRow([
      now,
      "@" + normalizeHandle(refBy),
      "",
      "FIRST_50_REF_BONUS",
      "FIRST_50",
      "Primer Bono 50 pts al subir ficha (" + cleanH + ")",
      REFERRAL_BONUS_FIRST_POINTS
    ]);
  }

  const newBalance = creditWallet(cleanH, channelId, bonusAwarded, false);
  const refreshed = findWalletRow(cleanH, channelId);
  if (refreshed) {
    refreshed.sheet.getRange(refreshed.rowIndex, 9).setValue(0);
    refreshed.sheet.getRange(refreshed.rowIndex, 11).setValue("si");
  }
  creditWallet(refBy, "", bonusAwarded, false);
  upsertReferralProgressServer(refBy, cleanH, {
    points: refreshed ? Number(refreshed.row[7] || OWN_UNLOCK_TARGET) : OWN_UNLOCK_TARGET,
    status: "completed",
    addPointsGenerated: bonusAwarded
  });
  return { released: true, bonusAwarded: bonusAwarded, inviter: refBy, balance: newBalance };
}

function debitWallet(handle, channelId, cost) {
  const found = findWalletRow(handle, channelId);
  const current = found ? Number(found.row[2] || 0) : 0;
  if (!found || current < cost) {
    return { ok: false, balance: current };
  }
  const newBalance = current - cost;
  const newSpent = Number(found.row[4] || 0) + cost;
  found.sheet.getRange(found.rowIndex, 3).setValue(newBalance);
  found.sheet.getRange(found.rowIndex, 5).setValue(newSpent);
  found.sheet.getRange(found.rowIndex, 6).setValue(new Date().toISOString());
  return { ok: true, balance: newBalance };
}

function refundWallet(handle, channelId, refundAmount) {
  const cleanH = "@" + normalizeHandle(handle || channelId);
  const amount = Math.max(0, Number(refundAmount || 0));
  if (amount <= 0) return getWalletBalance(cleanH, channelId);
  const found = findWalletRow(cleanH, channelId);
  const now = new Date().toISOString();
  if (!found) {
    getWalletSheet().appendRow([cleanH, String(channelId || ""), amount, 0, 0, now]);
    return amount;
  }
  const newBalance = Number(found.row[2] || 0) + amount;
  const newSpent = Math.max(0, Number(found.row[4] || 0) - amount);
  found.sheet.getRange(found.rowIndex, 3).setValue(newBalance);
  found.sheet.getRange(found.rowIndex, 5).setValue(newSpent);
  found.sheet.getRange(found.rowIndex, 6).setValue(now);
  return newBalance;
}

function settleExpiredBoostOrders(sheet) {
  const rows = sheet.getDataRange().getValues();
  if (rows.length < 2) return 0;

  // Cuenta fichas regulares activas (excluye fundador y VIP 200 USDT)
  const regularActive = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (String(r[10] || "").trim().toLowerCase() !== "aprobado") continue;
    if (normalizeHandle(r[3]) === normalizeHandle(FOUNDER_HANDLE)) continue;
    if (String(r[22] || "").toLowerCase() === "si" || r[22] === true) continue;
    const goalStr = String(r[15] || "").trim();
    if (goalStr.indexOf("Orden cerrada") === 0 || goalStr.indexOf("Tiempo 30m cumplido") === 0) continue;
    const supports = Number(r[17] || 0);
    const totalQuota = Number(r[14] || 0);
    if (totalQuota > 0 && supports >= totalQuota) continue;
    regularActive.push({
      rowIndex: i + 1,
      row: r,
      ts: Date.parse(String(r[16] || r[1] || "")) || 0
    });
  }

  // Si hay <= 10 fichas regulares, permanecen visibles e indefinidas hasta completar sus metas
  if (regularActive.length <= HIGH_TRAFFIC_THRESHOLD) {
    return 0;
  }

  regularActive.sort(function(a, b) { return a.ts - b.ts; });
  const activeBlock = regularActive.slice(0, HIGH_TRAFFIC_THRESHOLD);
  const nowMs = Date.now();
  let settledCount = 0;

  for (let k = 0; k < activeBlock.length; k++) {
    const item = activeBlock[k];
    const r = item.row;
    const handleStr = String(r[3] || "").trim();
    const orderCost = Number(r[19] || 0);
    const orderQuota = Number(r[20] || 0);
    const orderStartSupports = Number(r[21] || 0);
    const boostedAtMs = Date.parse(String(r[16] || r[1] || ""));
    if (isNaN(boostedAtMs) || nowMs - boostedAtMs < ORDER_MAX_MS) continue;

    const currentSupports = Number(r[17] || 0);
    const consumedTurns = orderQuota > 0 ? Math.min(orderQuota, Math.max(0, currentSupports - orderStartSupports)) : 0;

    if (orderCost > 0 && orderQuota > 0) {
      const consumedPts = consumedTurns > 0 ? Math.round(orderCost * (consumedTurns / orderQuota)) : 0;
      const refundPts = consumedTurns === 0 ? orderCost : Math.max(0, orderCost - consumedPts);
      if (refundPts > 0) {
        refundWallet(handleStr, "", refundPts);
      }
      const prevBoost = Number(r[13] || 0);
      sheet.getRange(item.rowIndex, 14).setValue(Math.max(0, prevBoost - refundPts));
      sheet.getRange(item.rowIndex, 15).setValue(currentSupports);
      sheet.getRange(item.rowIndex, 16).setValue(
        consumedTurns === 0
          ? "Tiempo 30m cumplido sin consumo (devueltos " + refundPts + " pts)"
          : "Orden cerrada a los 30m (devueltos " + refundPts + " pts)"
      );
    } else {
      sheet.getRange(item.rowIndex, 16).setValue("Tiempo 30m cumplido (rotación FIFO)");
    }

    sheet.getRange(item.rowIndex, 20).setValue(0);
    sheet.getRange(item.rowIndex, 21).setValue(0);
    settledCount++;
  }
  return settledCount;
}

function getAllWalletEffortMap() {
  const map = {};
  const wSheet = getWalletSheet();
  const rows = wSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const h = normalizeHandle(rows[i][0]);
    if (h) {
      map[h] = {
        balance: Number(rows[i][2] || 0),
        effortPoints: Number(rows[i][3] || 0)
      };
    }
  }
  return map;
}

function hasClaimedViewToday(handle, videoId) {
  const clean = normalizeHandle(handle);
  const todayPrefix = new Date().toISOString().slice(0, 10);
  const vSheet = getVerifySheet();
  const rows = vSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (
      normalizeHandle(rows[i][1]) === clean &&
      String(rows[i][3]) === "VIEW" &&
      String(rows[i][4]) === String(videoId) &&
      String(rows[i][0]).indexOf(todayPrefix) === 0
    ) {
      return true;
    }
  }
  return false;
}

function normalizeHandle(h) {
  return String(h || "").trim().toLowerCase().replace(/^@+/, "");
}

function ytFetch(path, accessToken) {
  const apiKey = getApiKey();
  if (!accessToken && !apiKey) {
    return { errorStatus: 400, errorMessage: "Falta configurar YOUTUBE_API_KEY en Apps Script." };
  }
  const sep = path.indexOf("?") === -1 ? "?" : "&";
  const url = accessToken
    ? "https://www.googleapis.com/youtube/v3/" + path
    : "https://www.googleapis.com/youtube/v3/" + path + sep + "key=" + encodeURIComponent(apiKey);

  const options = {
    method: "get",
    muteHttpExceptions: true
  };
  if (accessToken) {
    options.headers = { Authorization: "Bearer " + accessToken };
  }

  const res = UrlFetchApp.fetch(url, options);
  const code = res.getResponseCode();
  const data = JSON.parse(res.getContentText() || "{}");
  if (code >= 400) {
    const reason =
      (data.error && data.error.errors && data.error.errors[0] && data.error.errors[0].reason) || "";
    const msg = (data.error && data.error.message) || "Error consultando YouTube API";
    return { errorStatus: code, errorReason: reason, errorMessage: msg };
  }
  return { ok: true, data: data };
}

function resolveChannelId(handleOrUrl, accessToken) {
  const raw = String(handleOrUrl || "").trim();
  if (/^UC[a-zA-Z0-9_-]{20,}$/.test(raw)) return raw;

  let handle = raw;
  const matchHandle = raw.match(/@([a-zA-Z0-9._-]+)/);
  if (matchHandle) {
    handle = "@" + matchHandle[1];
  } else if (!handle.startsWith("@")) {
    handle = "@" + normalizeHandle(handle);
  }

  const res = ytFetch("channels?part=id&forHandle=" + encodeURIComponent(handle), accessToken);
  if (res.ok && res.data.items && res.data.items.length > 0) {
    return res.data.items[0].id;
  }
  return "";
}

function getFounderChannelId(accessToken) {
  const cached = PropertiesService.getScriptProperties().getProperty("FOUNDER_CHANNEL_ID") || FOUNDER_CHANNEL_ID;
  if (cached) return cached.trim();
  const resolved = resolveChannelId(FOUNDER_HANDLE, accessToken);
  if (resolved) {
    PropertiesService.getScriptProperties().setProperty("FOUNDER_CHANNEL_ID", resolved);
  }
  return resolved;
}

function isFounderSubRecorded(handle, channelId) {
  const clean = normalizeHandle(handle);
  if (!clean && !channelId) return false;
  const vSheet = getVerifySheet();
  const rows = vSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const matchUser = (clean && normalizeHandle(rows[i][1]) === clean) || (channelId && String(rows[i][2] || "") === String(channelId));
    if (matchUser && String(rows[i][3]) === "FOUNDER_SUB") {
      return true;
    }
  }
  return false;
}

function getClaimedKeysForUser(handle, channelId) {
  const clean = normalizeHandle(handle);
  if (!clean && !channelId) return [];
  const todayPrefix = getCurrentDayKey();
  const vSheet = getVerifySheet();
  const rows = vSheet.getDataRange().getValues();
  const seen = {};
  const list = [];
  const addKey = function (k) {
    if (k && !seen[k]) {
      seen[k] = true;
      list.push(k);
    }
  };
  for (let i = 1; i < rows.length; i++) {
    const matchUser = (clean && normalizeHandle(rows[i][1]) === clean) || (channelId && String(rows[i][2] || "") === String(channelId));
    if (!matchUser) continue;
    const tipo = String(rows[i][3] || "");
    const target = String(rows[i][4] || "").trim();
    const ts = String(rows[i][0] || "");
    if (tipo === "VIEW" && ts.indexOf(todayPrefix) === 0 && target) {
      addKey(target);
    } else if (tipo === "COMMENT" && target) {
      addKey("COMMENT:" + target);
    } else if (tipo === "LIKE" && target) {
      addKey("LIKE:" + target);
    } else if (tipo === "FOUNDER_SUB") {
      addKey("FOUNDER_SUB");
    } else if (tipo === "WELCOME_LOGIN") {
      addKey("WELCOME_LOGIN");
    } else if (tipo === "FIRST_50_REF_BONUS") {
      addKey("FIRST_50_REF_BONUS");
    } else if (tipo === "REF_NEW_REG" && target) {
      addKey("REF_NEW_REG:" + target);
    } else if (tipo === "FIRST_REF_REG" || tipo === "SHARE_REF_LINK") {
      addKey("FIRST_REF_REG");
    }
  }
  return list;
}

function hasClaimedAction(handle, tipo, targetId, channelId) {
  const clean = normalizeHandle(handle);
  const vSheet = getVerifySheet();
  const rows = vSheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const matchUser =
      (clean && normalizeHandle(rows[i][1]) === clean) ||
      (channelId && String(rows[i][2] || "") === String(channelId));
    if (
      matchUser &&
      String(rows[i][3]) === tipo &&
      String(rows[i][4]) === String(targetId)
    ) {
      return true;
    }
  }
  return false;
}

function getAuthenticatedChannel(accessToken) {
  if (!accessToken) return null;
  const res = ytFetch("channels?part=id,snippet&mine=true", accessToken);
  if (!res.ok || !res.data.items || res.data.items.length === 0) {
    return null;
  }
  const ch = res.data.items[0];
  return {
    id: ch.id,
    title: (ch.snippet && ch.snippet.title) || "",
    customUrl: (ch.snippet && ch.snippet.customUrl) || ""
  };
}

function verifySubscriptionReal(userHandle, targetChannelId, accessToken) {
  if (accessToken) {
    const authChannel = getAuthenticatedChannel(accessToken);
    if (!authChannel) {
      return { ok: false, error: "Tu cuenta de Google no tiene un canal de YouTube activo o el token expiró." };
    }
    const res = ytFetch(
      "subscriptions?part=snippet&mine=true&forChannelId=" + encodeURIComponent(targetChannelId),
      accessToken
    );
    if (!res.ok) {
      return { ok: false, error: res.errorMessage };
    }
    const items = res.data.items || [];
    if (items.length === 0) {
      return { ok: false, error: "Tu cuenta (" + (authChannel.customUrl || authChannel.title) + ") aún no está suscrita a " + FOUNDER_HANDLE + "." };
    }
    return {
      ok: true,
      channelId: authChannel.id,
      handle: authChannel.customUrl || userHandle,
      method: "YouTube Login OAuth (mine=true)"
    };
  }

  const userChannelId = resolveChannelId(userHandle, "");
  if (!userChannelId) {
    return { ok: false, error: "No encontramos tu canal de YouTube (" + userHandle + "). Revisa tu @usuario." };
  }

  const subRes = ytFetch(
    "subscriptions?part=snippet&channelId=" +
      encodeURIComponent(userChannelId) +
      "&forChannelId=" +
      encodeURIComponent(targetChannelId),
    ""
  );

  if (!subRes.ok) {
    if (subRes.errorReason === "subscriptionForbidden") {
      return {
        ok: false,
        privateSubscriptions: true,
        error:
          "Tus suscripciones en YouTube están en privado. Para comprobarlo sin costo, desactiva temporalmente 'Mantener en privado todas mis suscripciones' en youtube.com/account_privacy y vuelve a verificar."
      };
    }
    return { ok: false, error: subRes.errorMessage };
  }

  const items = subRes.data.items || [];
  if (items.length === 0) {
    return {
      ok: false,
      error: "Aún no aparece tu suscripción a " + FOUNDER_HANDLE + ". Suscríbete en YouTube y reintenta."
    };
  }

  return { ok: true, channelId: userChannelId, method: "YouTube Data API (subscriptions)" };
}

function getRecentChannelVideoIds(channelId, accessToken) {
  if (!channelId) return [];
  let uploadsId = /^UC[a-zA-Z0-9_-]+$/.test(channelId) ? "UU" + channelId.slice(2) : "";
  const chRes = ytFetch("channels?part=contentDetails&id=" + encodeURIComponent(channelId), accessToken);
  if (chRes.ok && chRes.data.items && chRes.data.items[0] && chRes.data.items[0].contentDetails && chRes.data.items[0].contentDetails.relatedPlaylists && chRes.data.items[0].contentDetails.relatedPlaylists.uploads) {
    uploadsId = chRes.data.items[0].contentDetails.relatedPlaylists.uploads;
  }
  if (!uploadsId) return [];
  const plRes = ytFetch(
    "playlistItems?part=contentDetails&playlistId=" + encodeURIComponent(uploadsId) + "&maxResults=15",
    accessToken
  );
  if (!plRes.ok || !plRes.data.items) return [];
  const ids = [];
  for (let i = 0; i < plRes.data.items.length; i++) {
    const vid = plRes.data.items[i].contentDetails && plRes.data.items[i].contentDetails.videoId;
    if (vid) ids.push(vid);
  }
  return ids;
}

function findMatchingAuthorComment(items, userChannelId, userHandle) {
  const normUser = normalizeHandle(userHandle);
  let tooShort = false;
  for (let i = 0; i < items.length; i++) {
    const top = items[i].snippet && items[i].snippet.topLevelComment && items[i].snippet.topLevelComment.snippet;
    if (!top) continue;
    const authorId = top.authorChannelId && top.authorChannelId.value;
    const authorName = normalizeHandle(top.authorDisplayName || "");
    const matchesAuthor = (userChannelId && authorId === userChannelId) || (normUser && authorName === normUser);
    if (matchesAuthor) {
      const text = String(top.textOriginal || top.textDisplay || "").trim();
      if (text.split(/\s+/).length < 3) {
        tooShort = true;
      } else {
        return { matched: true, tooShort: false };
      }
    }
  }
  return { matched: false, tooShort: tooShort };
}

function verifyCommentReal(videoId, userHandle, accessToken, targetChannelId) {
  const authChannel = accessToken ? getAuthenticatedChannel(accessToken) : null;
  const userChannelId = authChannel ? authChannel.id : resolveChannelId(userHandle, "");

  if (!userChannelId) {
    return { ok: false, error: "Inicia sesión con YouTube o escribe tu @usuario válido." };
  }

  let res = null;
  if (videoId) {
    res = ytFetch(
      "commentThreads?part=snippet&videoId=" + encodeURIComponent(videoId) + "&maxResults=100&order=time",
      accessToken || ""
    );
  } else if (targetChannelId) {
    res = ytFetch(
      "commentThreads?part=snippet&allThreadsRelatedToChannelId=" + encodeURIComponent(targetChannelId) + "&maxResults=100",
      accessToken || ""
    );
  }

  if (res && res.ok) {
    const check = findMatchingAuthorComment(res.data.items || [], userChannelId, userHandle);
    if (check.matched) {
      return { ok: true, channelId: userChannelId, method: "YouTube API (commentThreads)" };
    }
    if (check.tooShort) {
      return {
        ok: false,
        error: "Encontramos tu comentario, pero es muy corto. Escribe un comentario genuino de al menos 3 palabras."
      };
    }
  }

  // Respaldo: si fue a nivel canal, revisa directamente los últimos videos subidos del canal
  if (!videoId && targetChannelId) {
    const recentIds = getRecentChannelVideoIds(targetChannelId, accessToken || "");
    for (let v = 0; v < Math.min(3, recentIds.length); v++) {
      const vRes = ytFetch(
        "commentThreads?part=snippet&videoId=" + encodeURIComponent(recentIds[v]) + "&maxResults=100&order=time",
        accessToken || ""
      );
      if (vRes.ok) {
        const vCheck = findMatchingAuthorComment(vRes.data.items || [], userChannelId, userHandle);
        if (vCheck.matched) {
          return { ok: true, channelId: userChannelId, method: "YouTube API (canal/video reciente)" };
        }
        if (vCheck.tooShort) {
          return {
            ok: false,
            error: "Encontramos tu comentario, pero es muy corto. Escribe un comentario genuino de al menos 3 palabras."
          };
        }
      }
    }
  } else if (res && !res.ok) {
    return { ok: false, error: res.errorMessage };
  }

  return {
    ok: false,
    error: "Todavía no aparece un comentario de " + userHandle + " en este canal/video. Comenta al menos 3 palabras en YouTube y reintenta."
  };
}

function verifyLikeReal(videoId, accessToken, targetChannelId) {
  if (!accessToken) {
    return {
      ok: false,
      needsOAuth: true,
      error: "YouTube solo permite comprobar Likes privados iniciando sesión con Google OAuth."
    };
  }
  let targetIds = [];
  if (videoId) {
    targetIds = [videoId];
  } else if (targetChannelId) {
    targetIds = getRecentChannelVideoIds(targetChannelId, accessToken);
  }
  if (!targetIds.length) {
    return { ok: false, error: "No se encontraron videos públicos recientes en este canal para comprobar el Like." };
  }
  const res = ytFetch("videos/getRating?id=" + encodeURIComponent(targetIds.slice(0, 15).join(",")), accessToken);
  if (!res.ok) {
    return { ok: false, error: res.errorMessage };
  }
  const items = res.data.items || [];
  for (let i = 0; i < items.length; i++) {
    if (items[i] && items[i].rating === "like") {
      return { ok: true, method: "YouTube OAuth (videos.getRating)" };
    }
  }
  return { ok: false, error: "Aún no diste Like a un video de este canal con tu cuenta de Google." };
}

function doGet() {
  try {
    const cached = CacheService.getScriptCache().get(PUBLIC_CACHE_KEY);
    if (cached) {
      return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
    }
  } catch (e) {
    // Continuar sin caché
  }

  runMonthlyCleanupServer(false);
  const sheet = getSheet();
  settleExpiredBoostOrders(sheet);
  const rows = sheet.getDataRange().getValues();
  const affStats = getAffiliateStatsServer();
  const dailyStats = getDailyStatsServer();
  const activeUsers = getActiveUsersServerCount();
  if (rows.length < 2) {
    const emptyPayloadStr = JSON.stringify({ creators: [], affiliateStats: affStats, dailyStats: dailyStats, activeUsers: activeUsers });
    try { CacheService.getScriptCache().put(PUBLIC_CACHE_KEY, emptyPayloadStr, PUBLIC_CACHE_TTL_SEC); } catch (e) {}
    return ContentService.createTextOutput(emptyPayloadStr).setMimeType(ContentService.MimeType.JSON);
  }

  const walletMap = getAllWalletEffortMap();
  const creators = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const estado = String(r[10] || "").trim().toLowerCase();
    if (estado !== "aprobado") continue;

    const handleStr = String(r[3] || "").trim();
    const hClean = normalizeHandle(handleStr);
    const effortInfo = walletMap[hClean] || { effortPoints: 0 };
    const referrals = Number(r[11] || 0);
    const goalStr = String(r[15] || "").trim();
    const quotaNum = Number(r[14] || 0);
    const supportsNum = Number(r[17] || 0);
    const isFinished =
      (quotaNum > 0 && supportsNum >= quotaNum) ||
      goalStr.indexOf("Orden cerrada") === 0 ||
      goalStr.indexOf("Tiempo 30m cumplido") === 0;

    const videoStr = String(r[6] || "").trim();
    const rawPlatform = String(r[23] || "").trim().toLowerCase();
    const platform = rawPlatform || (videoStr.toLowerCase().indexOf("tiktok.com") !== -1 ? "tiktok" : "youtube");

    creators.push({
      id: String(r[0] || "sheet-" + (i + 1)),
      createdAt: String(r[1] || "").trim(),
      name: String(r[2] || "").trim(),
      handle: handleStr,
      category: String(r[4] || "Música y Producción").trim(),
      channelUrl: String(r[5] || "").trim(),
      videoUrl: videoStr,
      pitch: String(r[7] || "").trim(),
      openToCollab: String(r[8] || "").toLowerCase() === "si" || r[8] === true,
      invitedBy: String(r[9] || "").trim(),
      tier: referrals >= 2 ? "embajador" : "activo",
      referrals: referrals,
      karma: Number(r[12] || 1),
      effortPoints: effortInfo.effortPoints,
      boostPoints: Number(r[13] || 0),
      boostQuota: quotaNum,
      boostGoal: goalStr,
      boostedAt: String(r[16] || "").trim(),
      supportsReceived: supportsNum,
      orderCost: Number(r[19] || 0),
      orderQuota: Number(r[20] || 0),
      orderStartSupports: Number(r[21] || 0),
      isVip200: String(r[22] || "").toLowerCase() === "si" || r[22] === true,
      isAdminPriority: String(r[18] || "").toLowerCase() === "fundador",
      platform: platform,
      orderFinished: isFinished
    });
  }

  const fullPayloadStr = JSON.stringify({
    creators: creators,
    affiliateStats: affStats,
    dailyStats: dailyStats,
    activeUsers: activeUsers
  });
  try { CacheService.getScriptCache().put(PUBLIC_CACHE_KEY, fullPayloadStr, PUBLIC_CACHE_TTL_SEC); } catch (e) {}
  return ContentService.createTextOutput(fullPayloadStr).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let payload = {};
  try {
    payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (parseErr) {
    return jsonResponse({ ok: false, error: "JSON inválido" });
  }
  const action = payload.action || "";

  // presence_ping usa solo CacheService: no bloquea ni espera el LockService de Sheets
  if (action === "presence_ping") {
    const sid = String(payload.sid || payload.handle || "anon-" + Date.now()).trim();
    const activeCount = recordActivePresence(sid);
    return jsonResponse({
      ok: true,
      activeUsers: activeCount,
      dailyStats: getDailyStatsServer()
    });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = getSheet();

    if (action === "verify_founder_sub") {
      const userHandle = String(payload.handle || "").trim();
      const accessToken = String(payload.accessToken || "").trim();
      if (!userHandle && !accessToken) {
        return jsonResponse({ ok: false, error: "Escribe tu @usuario de YouTube para comprobar tu suscripción." });
      }
      if (!getApiKey() && !accessToken) {
        return jsonResponse({
          ok: false,
          missingConfig: true,
          error: "Falta configurar YOUTUBE_API_KEY en Google Apps Script para verificar suscripciones en YouTube."
        });
      }

      const founderChannelId = getFounderChannelId(accessToken);
      if (!founderChannelId) {
        return jsonResponse({ ok: false, error: "No se pudo resolver el Channel ID de " + FOUNDER_HANDLE });
      }

      const check = verifySubscriptionReal(userHandle, founderChannelId, accessToken);
      if (!check.ok) {
        return jsonResponse({
          ok: false,
          privateSubscriptions: Boolean(check.privateSubscriptions),
          error: check.error
        });
      }

      const cleanHandle = "@" + normalizeHandle(check.handle || userHandle || check.channelId);
      const alreadyClaimed = isFounderSubRecorded(cleanHandle);
      let newBalance = getWalletBalance(cleanHandle, check.channelId);
      if (!alreadyClaimed) {
        getVerifySheet().appendRow([
          new Date().toISOString(),
          cleanHandle,
          check.channelId,
          "FOUNDER_SUB",
          founderChannelId,
          check.method,
          20
        ]);
        newBalance = creditWallet(cleanHandle, check.channelId, 20, true);
      }

      return jsonResponse({
        ok: true,
        verified: true,
        alreadyClaimed: alreadyClaimed,
        points: alreadyClaimed ? 0 : 20,
        balance: newBalance,
        method: check.method
      });
    }

    if (action === "get_wallet") {
      try {
        const settleCache = CacheService.getScriptCache();
        if (!settleCache.get("SETTLE_THROTTLE_30S")) {
          settleExpiredBoostOrders(sheet);
          settleCache.put("SETTLE_THROTTLE_30S", "1", 30);
        }
      } catch (e) {
        settleExpiredBoostOrders(sheet);
      }
      const accessToken = String(payload.accessToken || "").trim();
      const authChannel = accessToken ? getAuthenticatedChannel(accessToken) : null;
      const effectiveHandle = (authChannel && authChannel.customUrl) || String(payload.handle || "").trim();
      const chId = (authChannel && authChannel.id) || "";
      if (!effectiveHandle && !chId) {
        return jsonResponse({ ok: false, error: "Identidad no provista" });
      }
      const dailyCheck = checkAndRecordDailyUser(effectiveHandle);
      if (!dailyCheck.allowed) {
        return jsonResponse({
          ok: false,
          dailyLimitReached: true,
          dailyStats: dailyCheck.stats,
          error: "Se alcanzó el límite diario de 10,000 usuarios nuevos hoy (tope Google Cloud Console). Vuelve mañana; los usuarios ya guardados conservan sus puntos."
        });
      }
      let foundRow = findWalletRow(effectiveHandle, chId);
      const isNewAccount = Boolean(
        authChannel &&
        authChannel.id &&
        !hasClaimedAction(effectiveHandle, "WELCOME_LOGIN", "ACCOUNT", chId) &&
        (!foundRow || (Number(foundRow.row[3] || 0) === 0 && Number(foundRow.row[7] || 0) === 0))
      );
      if (!foundRow && effectiveHandle && chId) {
        const cleanH = "@" + normalizeHandle(effectiveHandle);
        const nowIso = new Date().toISOString();
        getWalletSheet().appendRow([cleanH, chId, 0, 0, 0, nowIso, "no", 0, 0, "", "no", "no"]);
        SpreadsheetApp.flush();
        foundRow = findWalletRow(cleanH, chId);
      } else if (foundRow && chId && !foundRow.row[1]) {
        foundRow.sheet.getRange(foundRow.rowIndex, 2).setValue(String(chId));
      }

      const incomingRef = String(payload.referredBy || "").trim();
      let resolvedRefBy = foundRow ? String(foundRow.row[9] || "").trim() : "";
      if (incomingRef && foundRow && isNewAccount) {
        const cleanInviter = "@" + normalizeHandle(incomingRef);
        const cleanUser = "@" + normalizeHandle(effectiveHandle);
        if (
          cleanInviter !== "@" &&
          cleanInviter !== cleanUser &&
          !resolvedRefBy &&
          String(foundRow.row[10] || "").toLowerCase() !== "si" &&
          Number(foundRow.row[7] || 0) < OWN_UNLOCK_TARGET
        ) {
          const inviterUsedFirst50 = hasClaimedAction(cleanInviter, "FIRST_50_REF_BONUS", "FIRST_50", "");
          const expectedLocked = inviterUsedFirst50 ? REFERRAL_BONUS_REPEAT_POINTS : REFERRAL_BONUS_FIRST_POINTS;
          foundRow.sheet.getRange(foundRow.rowIndex, 10).setValue(cleanInviter);
          foundRow.sheet.getRange(foundRow.rowIndex, 9).setValue(Math.max(Number(foundRow.row[8] || 0), expectedLocked));
          SpreadsheetApp.flush();
          resolvedRefBy = cleanInviter;
          upsertReferralProgressServer(cleanInviter, cleanUser, { points: Number(foundRow.row[7] || 0) });
          foundRow = findWalletRow(effectiveHandle, chId);
        }
      }

      // En la nueva modalidad: +20 pts de bienvenida al iniciar por primera vez; el bono de referido (+50 1ra vez, luego +20) se entrega al publicar la primera ficha
      const activeRefBy = resolvedRefBy || (foundRow ? String(foundRow.row[9] || "").trim() : "");
      const cleanNewUser = "@" + normalizeHandle(effectiveHandle);
      const newInviteGrantedToInviter = false;

      let welcomeGranted = false;
      if (isNewAccount) {
        getVerifySheet().appendRow([
          new Date().toISOString(),
          cleanNewUser,
          chId,
          "WELCOME_LOGIN",
          "ACCOUNT",
          "Primera Sesión YouTube",
          WELCOME_BONUS_POINTS
        ]);
        creditWallet(effectiveHandle, chId, WELCOME_BONUS_POINTS, true);
        SpreadsheetApp.flush();
        welcomeGranted = true;
        foundRow = findWalletRow(effectiveHandle, chId);
      }

      const hasWallet = Boolean(foundRow);
      const balance = foundRow ? Number(foundRow.row[2] || 0) : 0;
      const totalSpent = foundRow ? Number(foundRow.row[4] || 0) : 0;
      const ownEarnedPoints = foundRow ? Number(foundRow.row[7] || foundRow.row[3] || 0) : 0;
      const lockedPoints = foundRow ? Number(foundRow.row[8] || 0) : 0;
      const referredBy = foundRow ? String(foundRow.row[9] || "").trim() : "";
      const bonusUnlocked = foundRow ? String(foundRow.row[10] || "").toLowerCase() === "si" : false;
      const hasVip200 = hasVip200Flag(effectiveHandle, chId);
      const hasPaidPackage = hasPaidPackageServer(effectiveHandle) || hasVip200;
      const subVerified = isFounderSubRecorded(effectiveHandle, chId);
      const welcomeBonusClaimed = hasClaimedAction(effectiveHandle, "WELCOME_LOGIN", "ACCOUNT", chId);
      const first50ReferralClaimed = hasClaimedAction(effectiveHandle, "FIRST_50_REF_BONUS", "FIRST_50", "");
      const claimedKeys = getClaimedKeysForUser(effectiveHandle, chId);
      const partnerRecord = getPartnerRowObj(effectiveHandle);
      const partnerReferrals = partnerRecord ? getPartnerReferralsServer(effectiveHandle) : [];
      const partnerPayouts = partnerRecord ? getAffiliatePayoutsServer(effectiveHandle) : [];
      return jsonResponse({
        ok: true,
        balance: balance,
        totalSpent: totalSpent,
        hasWallet: hasWallet,
        ownEarnedPoints: ownEarnedPoints,
        lockedPoints: lockedPoints,
        referredBy: referredBy,
        bonusUnlocked: bonusUnlocked,
        welcomeGranted: welcomeGranted,
        welcomeBonusClaimed: welcomeBonusClaimed,
        first50ReferralClaimed: first50ReferralClaimed,
        newInviteGrantedToInviter: newInviteGrantedToInviter,
        hasVip200: hasVip200,
        hasPaidPackage: hasPaidPackage,
        founderSubVerified: subVerified,
        claimedKeys: claimedKeys,
        partnerRecord: partnerRecord,
        partnerReferrals: partnerReferrals,
        partnerPayouts: partnerPayouts,
        affiliateStats: getAffiliateStatsServer(),
        dailyStats: getDailyStatsServer(),
        activeUsers: getActiveUsersServerCount()
      });
    }

    if (action === "verify_view") {
      const videoId = String(payload.videoId || "").trim();
      const creatorId = String(payload.creatorId || "").trim();
      const accessToken = String(payload.accessToken || "").trim();
      const authChannel = accessToken ? getAuthenticatedChannel(accessToken) : null;
      const effectiveHandle = (authChannel && authChannel.customUrl) || String(payload.handle || "").trim() || (authChannel && authChannel.id) || "";
      const chId = (authChannel && authChannel.id) || "";

      if (!videoId || !effectiveHandle) {
        return jsonResponse({ ok: false, error: "Conéctate con YouTube o indica tu @usuario." });
      }
      if (hasClaimedViewToday(effectiveHandle, videoId)) {
        return jsonResponse({
          ok: false,
          alreadyClaimed: true,
          balance: getWalletBalance(effectiveHandle, chId),
          error: "Ya reclamaste la vista de hoy para este video."
        });
      }

      getVerifySheet().appendRow([
        new Date().toISOString(),
        "@" + normalizeHandle(effectiveHandle),
        chId,
        "VIEW",
        videoId,
        accessToken ? "YT.Player + OAuth" : "YT.Player 30s",
        4
      ]);
      const newBalance = creditWallet(effectiveHandle, chId, 4, true);

      if (creatorId) {
        const rows = sheet.getDataRange().getValues();
        for (let i = 1; i < rows.length; i++) {
          if (String(rows[i][0]) === creatorId) {
            const currentSupports = Number(rows[i][17] || 0);
            sheet.getRange(i + 1, 18).setValue(currentSupports + 1);
            break;
          }
        }
      }

      return jsonResponse({ ok: true, points: 4, balance: newBalance });
    }

    if (action === "verify_video_actions") {
      const userHandle = String(payload.handle || "").trim();
      const videoId = String(payload.videoId || "").trim();
      const creatorId = String(payload.creatorId || "").trim();
      const targetChannelHandle = String(payload.targetChannelHandle || "").trim();
      const checkComment = Boolean(payload.checkComment);
      const checkLike = Boolean(payload.checkLike);
      const accessToken = String(payload.accessToken || "").trim();
      const authChannel = accessToken ? getAuthenticatedChannel(accessToken) : null;
      const effectiveHandle = (authChannel && authChannel.customUrl) || userHandle || (authChannel && authChannel.id) || "";

      let targetChannelId = String(payload.channelId || "").trim();
      if (!targetChannelId && !videoId) {
        if (creatorId === "founder-main" || normalizeHandle(targetChannelHandle) === normalizeHandle(FOUNDER_HANDLE)) {
          targetChannelId = getFounderChannelId(accessToken);
        } else if (targetChannelHandle) {
          targetChannelId = resolveChannelId(targetChannelHandle, accessToken);
        }
      }
      const targetIdKey = videoId || (targetChannelId ? "CH_" + targetChannelId : "");

      if (!targetIdKey || !effectiveHandle) {
        return jsonResponse({ ok: false, error: "Conéctate con YouTube o indica tu @usuario." });
      }
      if (!getApiKey() && !accessToken) {
        return jsonResponse({
          ok: false,
          missingConfig: true,
          error: "Falta configurar YOUTUBE_API_KEY o Google OAuth en el backend."
        });
      }

      let awarded = 0;
      const verifiedActions = [];
      const errors = [];

      if (checkComment) {
        if (hasClaimedAction(effectiveHandle, "COMMENT", targetIdKey)) {
          errors.push("Ya reclamaste el comentario de este canal/video.");
        } else {
          const cRes = verifyCommentReal(videoId, effectiveHandle, accessToken, targetChannelId);
          if (cRes.ok) {
            getVerifySheet().appendRow([
              new Date().toISOString(),
              "@" + normalizeHandle(effectiveHandle),
              cRes.channelId,
              "COMMENT",
              targetIdKey,
              cRes.method,
              6
            ]);
            awarded += 6;
            verifiedActions.push("Comentario (+6 pts)");
          } else {
            errors.push(cRes.error);
          }
        }
      }

      if (checkLike) {
        if (hasClaimedAction(effectiveHandle, "LIKE", targetIdKey)) {
          errors.push("Ya reclamaste el Like de este canal/video.");
        } else {
          const lRes = verifyLikeReal(videoId, accessToken, targetChannelId);
          if (lRes.ok) {
            getVerifySheet().appendRow([
              new Date().toISOString(),
              "@" + normalizeHandle(effectiveHandle),
              (authChannel && authChannel.id) || "",
              "LIKE",
              targetIdKey,
              lRes.method,
              4
            ]);
            awarded += 4;
            verifiedActions.push("Like (+4 pts)");
          } else {
            errors.push(lRes.error);
          }
        }
      }

      let newBalance = getWalletBalance(effectiveHandle, (authChannel && authChannel.id) || "");
      if (awarded > 0) {
        newBalance = creditWallet(effectiveHandle, (authChannel && authChannel.id) || "", awarded, true);
        if (creatorId) {
          const rows = sheet.getDataRange().getValues();
          for (let i = 1; i < rows.length; i++) {
            if (String(rows[i][0]) === creatorId) {
              const currentSupports = Number(rows[i][17] || 0);
              sheet.getRange(i + 1, 18).setValue(currentSupports + 1);
              break;
            }
          }
        }
      }

      return jsonResponse({
        ok: awarded > 0,
        points: awarded,
        balance: newBalance,
        verifiedActions: verifiedActions,
        error: errors.join(" ")
      });
    }

    if (action === "submit_creator") {
      const c = payload.creator || {};
      const handleClean = normalizeHandle(c.handle);
      const accessToken = String(payload.accessToken || "").trim();
      if (!c.name || !handleClean || !c.channelUrl || !c.videoUrl) {
        return jsonResponse({ ok: false, error: "Campos requeridos incompletos" });
      }
      const isFounderSubmission = isAdminToken(accessToken);
      const creatorWalletRow = findWalletRow("@" + handleClean, "");
      const serverOwnPoints = creatorWalletRow ? Number(creatorWalletRow.row[7] || 0) : 0;
      const serverBalance = creatorWalletRow ? Number(creatorWalletRow.row[2] || 0) : 0;
      const hasPaidPack = hasPaidPackageServer("@" + handleClean) || hasVip200Flag("@" + handleClean, "");
      const redeemReq = payload.redeem || null;
      const reqCost = redeemReq ? Math.max(0, Number(redeemReq.cost || 0)) : 0;
      const reqQuota = redeemReq ? Math.max(0, Number(redeemReq.quota || 0)) : 0;
      const videoNorm = String(c.videoUrl || "").trim().toLowerCase();
      const cardPlatform = (String(c.platform || "").toLowerCase() === "tiktok" || videoNorm.indexOf("tiktok.com") !== -1) ? "tiktok" : "youtube";
      const minOrderPts = cardPlatform === "tiktok" ? 1 : 2;

      if (!isFounderSubmission) {
        if (serverOwnPoints < 20 && !hasPaidPack) {
          return jsonResponse({
            ok: false,
            error: "Reúne primero 20 puntos propios en la vitrina (o un paquete USDT). Solo el Administrador publica sin puntos."
          });
        }
        if (serverBalance < minOrderPts || reqCost < minOrderPts || reqQuota <= 0 || reqCost > serverBalance) {
          return jsonResponse({
            ok: false,
            balance: serverBalance,
            error: "Necesitas puntos disponibles y aplicar al menos " + minOrderPts + " pt(s) para publicar tu ficha (disponibles: " + serverBalance + " pts)."
          });
        }
      }

      const rows = sheet.getDataRange().getValues();
      const formattedHandle = "@" + handleClean;
      const nowIso = new Date().toISOString();

      if (isFounderSubmission) {
        for (let i = 1; i < rows.length; i++) {
          if (normalizeHandle(rows[i][3]) === handleClean && String(rows[i][6] || "").trim().toLowerCase() === videoNorm) {
            sheet.getRange(i + 1, 3).setValue(String(c.name).trim().slice(0, 80));
            sheet.getRange(i + 1, 5).setValue(String(c.category || "Música y Producción").trim());
            sheet.getRange(i + 1, 6).setValue(String(c.channelUrl).trim());
            sheet.getRange(i + 1, 8).setValue(String(c.pitch || "").trim().slice(0, 280));
            sheet.getRange(i + 1, 14).setValue(999999);
            sheet.getRange(i + 1, 17).setValue(nowIso);
            invalidatePublicCache();
            return jsonResponse({ ok: true, id: String(rows[i][0]), approved: true, updated: true });
          }
        }
        const founderId = String(c.id || "founder-" + Date.now());
        sheet.appendRow([
          founderId,
          nowIso,
          String(c.name).trim().slice(0, 80),
          formattedHandle,
          String(c.category || "Música y Producción").trim(),
          String(c.channelUrl).trim(),
          String(c.videoUrl).trim(),
          String(c.pitch || "").trim().slice(0, 280),
          "si",
          "",
          "Aprobado",
          0,
          100,
          999999,
          0,
          String(c.boostGoal || "Prioridad Administrador #1"),
          nowIso,
          0,
          "fundador",
          0,
          0,
          0,
          "no",
          cardPlatform
        ]);
        invalidatePublicCache();
        return jsonResponse({ ok: true, id: founderId, approved: true });
      }

      // Permite múltiples fichas activas por creador, evitando solo repetir exactamente el mismo video
      let alreadyHasCreatorCard = false;
      for (let i = 1; i < rows.length; i++) {
        if (normalizeHandle(rows[i][3]) === handleClean) {
          alreadyHasCreatorCard = true;
          if (String(rows[i][6] || "").trim().toLowerCase() === videoNorm) {
            return jsonResponse({ ok: false, error: "Ya tienes una ficha activa con este mismo video. Usa otro video." });
          }
        }
      }

      const newId = String(c.id || "cr-" + Date.now());
      const invitedBy = String(c.invitedBy || "").trim();
      const initCost = reqCost;
      const initQuota = reqQuota;
      const initGoal = redeemReq && redeemReq.rewardLabel
        ? String(redeemReq.rewardLabel)
        : String(c.boostGoal || "Vistas, Likes, Comentarios y Suscriptores");

      let updatedBalance = getWalletBalance(formattedHandle, "");
      if (initCost > 0 && initQuota > 0) {
        const debitRes = debitWallet(formattedHandle, "", initCost);
        if (!debitRes.ok) {
          return jsonResponse({
            ok: false,
            balance: debitRes.balance,
            error: "Saldo insuficiente para aplicar " + initCost + " pts (" + debitRes.balance + " pts disponibles)."
          });
        }
        updatedBalance = debitRes.balance;
      }

      const isVipCard = Boolean(c.isVip200 || hasVip200Flag(formattedHandle, ""));
      sheet.appendRow([
        newId,
        nowIso,
        String(c.name).trim().slice(0, 80),
        formattedHandle,
        String(c.category || "Música y Producción").trim(),
        String(c.channelUrl).trim(),
        String(c.videoUrl).trim(),
        String(c.pitch || "").trim().slice(0, 280),
        c.openToCollab ? "si" : "no",
        invitedBy,
        AUTO_APPROVE ? "Aprobado" : "Pendiente",
        0,
        1,
        initCost,
        initQuota,
        initGoal,
        nowIso,
        0,
        "si (API)",
        initCost,
        initQuota,
        0,
        isVipCard ? "si" : "no",
        cardPlatform
      ]);

      // Bono silencioso al fundador: +10 puntos por cada nuevo creador que entra a la comunidad
      if (!alreadyHasCreatorCard) {
        creditWallet(FOUNDER_HANDLE, FOUNDER_CHANNEL_ID, 10);
      }

      if (invitedBy) {
        const inviterClean = normalizeHandle(invitedBy);
        if (inviterClean !== handleClean) {
          for (let i = 1; i < rows.length; i++) {
            if (normalizeHandle(rows[i][3]) === inviterClean) {
              const currentRefs = Number(rows[i][11] || 0);
              const currentKarma = Number(rows[i][12] || 1);
              sheet.getRange(i + 1, 12).setValue(currentRefs + 1);
              sheet.getRange(i + 1, 13).setValue(currentKarma + 5);
              break;
            }
          }
          const aSheet = getAffiliatesSheet();
          const aRows = aSheet.getDataRange().getValues();
          for (let j = 1; j < aRows.length; j++) {
            if (normalizeHandle(aRows[j][0]) === inviterClean && String(aRows[j][4] || "") === "active") {
              aSheet.getRange(j + 1, 11).setValue(nowIso);
              break;
            }
          }
        }
      }

      const relRes = releaseReferralOnCardPublishServer(formattedHandle, "", invitedBy);
      if (relRes.released && typeof relRes.balance === "number") {
        updatedBalance = relRes.balance;
      }

      invalidatePublicCache();
      return jsonResponse({
        ok: true,
        id: newId,
        approved: AUTO_APPROVE,
        balance: updatedBalance,
        isVip200: isVipCard,
        referralReleased: Boolean(relRes.released),
        referralBonusAwarded: Number(relRes.bonusAwarded || 0),
        bonusUnlocked: Boolean(relRes.released)
      });
    }

    if (action === "delete_creator") {
      const targetId = String(payload.creatorId || "").trim();
      const accessToken = String(payload.accessToken || "").trim();
      const authChannel = accessToken ? getAuthenticatedChannel(accessToken) : null;
      const effectiveHandle = normalizeHandle((authChannel && authChannel.customUrl) || payload.handle || "");
      if (!targetId || !effectiveHandle) {
        return jsonResponse({ ok: false, error: "Identidad requerida para eliminar ficha." });
      }
      const rows = sheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === targetId) {
          const rowOwner = normalizeHandle(rows[i][3]);
          if (rowOwner !== effectiveHandle) {
            return jsonResponse({ ok: false, error: "Solo el dueño de la ficha puede eliminarla." });
          }
          sheet.deleteRow(i + 1);
          invalidatePublicCache();
          return jsonResponse({ ok: true, deletedId: targetId });
        }
      }
      return jsonResponse({ ok: false, error: "Ficha no encontrada." });
    }

    if (action === "support") {
      const targetId = String(payload.creatorId || "");
      if (!targetId) return jsonResponse({ ok: false });
      const rows = sheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === targetId) {
          const currentSupports = Number(rows[i][17] || 0);
          sheet.getRange(i + 1, 18).setValue(currentSupports + 1);
          return jsonResponse({ ok: true, supportsReceived: currentSupports + 1 });
        }
      }
      return jsonResponse({ ok: true });
    }

    if (action === "redeem") {
      const targetHandle = normalizeHandle(payload.handle || "");
      const targetCreatorId = String(payload.creatorId || "").trim();
      const cost = Number(payload.cost || 0);
      const quota = Number(payload.quota || 0);
      const rewardLabel = String(payload.rewardLabel || "");
      if (!targetHandle || cost <= 0) return jsonResponse({ ok: false });

      const isFounderRedeem = isAdminToken(String(payload.accessToken || ""));
      let newBalance = getWalletBalance("@" + targetHandle, "");
      if (!isFounderRedeem) {
        const debit = debitWallet("@" + targetHandle, "", cost);
        if (!debit.ok) {
          return jsonResponse({
            ok: false,
            balance: debit.balance,
            error: "Saldo insuficiente en el servidor (" + debit.balance + " pts)."
          });
        }
        newBalance = debit.balance;
      }

      const rows = sheet.getDataRange().getValues();
      const nowIso = new Date().toISOString();
      for (let i = 1; i < rows.length; i++) {
        const matchesId = targetCreatorId && String(rows[i][0]) === targetCreatorId;
        const matchesHandle = !targetCreatorId && normalizeHandle(rows[i][3]) === targetHandle;
        if (matchesId || matchesHandle) {
          const prevBoost = Number(rows[i][13] || 0);
          const prevQuota = Number(rows[i][14] || 0);
          const currentSupports = Number(rows[i][17] || 0);
          const prevOrderCost = Number(rows[i][19] || 0);
          const prevOrderQuota = Number(rows[i][20] || 0);
          const prevOrderStart = Number(rows[i][21] || 0);
          const remainingOldTurns = Math.max(0, prevOrderQuota - Math.max(0, currentSupports - prevOrderStart));
          const remainingOldCost = prevOrderQuota > 0 ? Math.round(prevOrderCost * (remainingOldTurns / prevOrderQuota)) : 0;

          sheet.getRange(i + 1, 14).setValue(isFounderRedeem ? 999999 : prevBoost + cost);
          sheet.getRange(i + 1, 15).setValue(Math.max(prevQuota, currentSupports) + quota);
          sheet.getRange(i + 1, 16).setValue(rewardLabel);
          sheet.getRange(i + 1, 17).setValue(nowIso);
          sheet.getRange(i + 1, 20).setValue(remainingOldCost + cost);
          sheet.getRange(i + 1, 21).setValue(remainingOldTurns + quota);
          sheet.getRange(i + 1, 22).setValue(currentSupports);
          if (hasVip200Flag("@" + targetHandle, "")) {
            sheet.getRange(i + 1, 23).setValue("si");
          }
          return jsonResponse({ ok: true, balance: newBalance });
        }
      }
      if (!isFounderRedeem) {
        creditWallet("@" + targetHandle, "", cost);
      }
      return jsonResponse({ ok: false, error: "Ficha no encontrada en la hoja" });
    }

    if (action === "verify_payment") {
      const packId = String(payload.packId || "pack-20").trim();
      const pack = PACKAGES_MAP[packId] || {
        usdt: Number(payload.usdt || 0),
        minNet: Number(payload.minNetUsdt || Math.max(1, Number(payload.usdt || 0) - 1.5)),
        points: Number(payload.points || 0),
        vip: Boolean(payload.vip)
      };
      const orderId = String(payload.orderId || ("ORD-" + Date.now())).trim();
      const txHash = String(payload.txHash || "").trim();
      const targetHandle = "@" + normalizeHandle(payload.handle || "");
      const referredBy = String(payload.referredBy || "").trim();
      if (!targetHandle || targetHandle === "@" || !txHash || pack.usdt <= 0 || pack.points <= 0) {
        return jsonResponse({ ok: false, error: "Datos de pago BEP-20 incompletos." });
      }

      const pSheet = getPaymentsSheet();
      const pRows = pSheet.getDataRange().getValues();
      for (let i = 1; i < pRows.length; i++) {
        if (String(pRows[i][7] || "").toLowerCase() === txHash.toLowerCase()) {
          return jsonResponse({ ok: false, error: "Esta transacción BEP-20 ya fue procesada anteriormente." });
        }
      }

      const minNetAccepted = Number(payload.minNetUsdt || pack.minNet || Math.max(1, pack.usdt - 0.05));
      const chainRes = verifyBep20UsdtTxOnChain(txHash, minNetAccepted);
      if (!chainRes.ok) {
        return jsonResponse({ ok: false, approved: false, error: chainRes.error });
      }

      const walletRowForRef = findWalletRow(targetHandle, "");
      const effectiveReferredBy = referredBy || (walletRowForRef ? String(walletRowForRef.row[9] || "").trim() : "");

      const newBal = creditWallet(targetHandle, "", pack.points);
      grantPaidPackage(targetHandle, "");
      if (pack.vip) grantVip200(targetHandle, "");
      if (effectiveReferredBy) creditAffiliateCommission(effectiveReferredBy, pack.usdt, targetHandle);

      pSheet.appendRow([
        new Date().toISOString(),
        orderId,
        targetHandle,
        packId,
        pack.usdt,
        pack.points,
        "BEP-20",
        txHash,
        effectiveReferredBy,
        "Pago aprobado",
        chainRes.amountUsdt
      ]);

      return jsonResponse({
        ok: true,
        approved: true,
        status: "Pago aprobado",
        amountUsdt: chainRes.amountUsdt,
        balance: newBal,
        referredBy: effectiveReferredBy,
        hasVip200: Boolean(pack.vip)
      });
    }

    if (action === "check_payment_status") {
      const orderId = String(payload.orderId || "").trim();
      const txHash = String(payload.txHash || "").trim();
      const pRows = getPaymentsSheet().getDataRange().getValues();
      for (let i = 1; i < pRows.length; i++) {
        if ((orderId && String(pRows[i][1]) === orderId) || (txHash && String(pRows[i][7]).toLowerCase() === txHash.toLowerCase())) {
          const handle = String(pRows[i][2] || "");
          return jsonResponse({
            ok: true,
            approved: String(pRows[i][9]) === "Pago aprobado",
            txHash: String(pRows[i][7]),
            amountUsdt: Number(pRows[i][10] || pRows[i][4] || 0),
            balance: getWalletBalance(handle, "")
          });
        }
      }
      return jsonResponse({ ok: true, approved: false, message: "Orden aún pendiente en red BEP-20. Pega tu hash 0x... para validación instantánea." });
    }

    if (action === "register_referral") {
      const inviter = String(payload.inviter || "").trim();
      const invited = String(payload.invited || "").trim();
      if (!inviter || !invited) {
        return jsonResponse({ ok: false, error: "Referido inválido." });
      }
      const cleanInviter = "@" + normalizeHandle(inviter);
      const cleanInvited = "@" + normalizeHandle(invited);
      if (cleanInviter !== cleanInvited) {
        const wFound = findWalletRow(cleanInvited, "");
        const isAlreadyRegisteredUser = Boolean(
          hasClaimedAction(cleanInvited, "WELCOME_LOGIN", "ACCOUNT", "") ||
          (wFound && Number(wFound.row[7] || 0) > 0)
        );
        if (!isAlreadyRegisteredUser) {
          const nowIso = new Date().toISOString();
          const inviterUsedFirst50 = hasClaimedAction(cleanInviter, "FIRST_50_REF_BONUS", "FIRST_50", "");
          const expectedLocked = inviterUsedFirst50 ? REFERRAL_BONUS_REPEAT_POINTS : REFERRAL_BONUS_FIRST_POINTS;
          if (!wFound) {
            getWalletSheet().appendRow([cleanInvited, "", 0, 0, 0, nowIso, "no", 0, expectedLocked, cleanInviter, "no", "no"]);
          } else if (
            !String(wFound.row[9] || "").trim() &&
            String(wFound.row[10] || "").toLowerCase() !== "si"
          ) {
            wFound.sheet.getRange(wFound.rowIndex, 10).setValue(cleanInviter);
            wFound.sheet.getRange(wFound.rowIndex, 9).setValue(Math.max(Number(wFound.row[8] || 0), expectedLocked));
          }
          const ownPtsNow = wFound ? Number(wFound.row[7] || 0) : 0;
          upsertReferralProgressServer(cleanInviter, cleanInvited, { points: ownPtsNow });
        }
      }
      return jsonResponse({ ok: true });
    }

    if (action === "register_affiliate") {
      pruneInactiveAffiliatesServer();
      promoteWaitlistPartnersServer();
      const name = String(payload.name || "").trim();
      const handle = "@" + normalizeHandle(payload.handle || "");
      const bep20 = String(payload.bep20Wallet || "").trim();
      if (!name || handle === "@" || !/^0x[a-fA-F0-9]{40}$/.test(bep20)) {
        return jsonResponse({ ok: false, error: "Datos de socio o billetera BEP-20 inválidos." });
      }
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      const cap = getAffiliateCap();
      let activeCount = 0;
      let existingRow = -1;
      for (let i = 1; i < aRows.length; i++) {
        if (String(aRows[i][4] || "") === "active") {
          activeCount++;
        }
        if (normalizeHandle(aRows[i][0]) === normalizeHandle(handle)) {
          existingRow = i + 1;
        }
      }
      const nowIso = new Date().toISOString();
      if (existingRow !== -1) {
        const curStatus = String(aRows[existingRow - 1][4] || "");
        aSheet.getRange(existingRow, 2).setValue(name);
        aSheet.getRange(existingRow, 3).setValue(bep20);
        if (curStatus === "active") {
          return jsonResponse({
            ok: true,
            status: "active",
            cap: cap,
            activeCount: activeCount,
            partnerRecord: getPartnerRowObj(handle)
          });
        }
        if (curStatus === "suspended") {
          return jsonResponse({ ok: false, error: "Este perfil de socio fue suspendido por el administrador." });
        }
        const nextStatus = activeCount < cap ? "active" : "waitlist";
        aSheet.getRange(existingRow, 5).setValue(nextStatus);
        aSheet.getRange(existingRow, 11).setValue(nowIso);
        return jsonResponse({
          ok: true,
          status: nextStatus,
          cap: cap,
          activeCount: nextStatus === "active" ? activeCount + 1 : activeCount,
          partnerRecord: getPartnerRowObj(handle)
        });
      }

      const assignedStatus = activeCount < cap ? "active" : "waitlist";
      aSheet.appendRow([handle, name, bep20, "", assignedStatus, 0, 0, 0, 0, nowIso, nowIso, "", 0, 0, 0, 0, ""]);
      return jsonResponse({
        ok: true,
        status: assignedStatus,
        cap: cap,
        activeCount: assignedStatus === "active" ? activeCount + 1 : activeCount,
        partnerRecord: getPartnerRowObj(handle)
      });
    }

    if (action === "update_affiliate_binance") {
      const handle = normalizeHandle(payload.handle || "");
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === handle) {
          aSheet.getRange(i + 1, 3).setValue(String(payload.bep20Wallet || "").trim());
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: "Socio no encontrado." });
    }

    if (action === "request_affiliate_payout") {
      const handle = normalizeHandle(payload.handle || "");
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === handle && String(aRows[i][4] || "") === "active") {
          const bal = Number(aRows[i][8] || 0);
          const bep20 = String(aRows[i][2] || "").trim();
          const curReqAt = String(aRows[i][11] || "").trim();
          const curStatus = String(aRows[i][17] || "");
          if (curReqAt || curStatus === "pending_validation" || curStatus === "processing") {
            return jsonResponse({
              ok: false,
              alreadyProcessing: true,
              status: "pending_validation",
              balanceUsdt: bal,
              error: "Ya tienes una solicitud En espera de validación."
            });
          }
          if (bal < 20) return jsonResponse({ ok: false, error: "Tu saldo disponible es $" + bal.toFixed(2) + " USDT. Mínimo de retiro: 20 USDT." });
          const reqRaw = Number(payload.amountUsdt || bal);
          const reqAmount = Math.round(reqRaw * 100) / 100;
          if (!reqAmount || reqAmount < 20) {
            return jsonResponse({ ok: false, error: "El monto mínimo de retiro es 20.00 USDT." });
          }
          if (reqAmount > bal + 0.001) {
            return jsonResponse({ ok: false, error: "El monto solicitado ($" + reqAmount.toFixed(2) + ") supera tu saldo disponible ($" + bal.toFixed(2) + " USDT)." });
          }
          if (!/^0x[a-fA-F0-9]{40}$/.test(bep20)) {
            return jsonResponse({ ok: false, error: "Guarda una billetera BEP-20 válida antes de solicitar." });
          }
          const nowIso = new Date().toISOString();
          const payoutId = "PAYOUT-" + Date.now();
          const defaultNote = "En espera de validación · Plazo mínimo 24 horas";
          aSheet.getRange(i + 1, 12).setValue(nowIso);
          aSheet.getRange(i + 1, 18).setValue("pending_validation");
          aSheet.getRange(i + 1, 19).setValue(reqAmount);
          aSheet.getRange(i + 1, 20).setValue("");
          aSheet.getRange(i + 1, 21).setValue(defaultNote);

          getPayoutsSheet().appendRow([
            payoutId,
            String(aRows[i][0]),
            String(aRows[i][1]),
            bep20,
            reqAmount,
            "pending_validation",
            nowIso,
            "",
            "",
            defaultNote
          ]);

          return jsonResponse({
            ok: true,
            status: "pending_validation",
            balanceUsdt: bal,
            payoutRecord: {
              payoutId: payoutId,
              handle: String(aRows[i][0]),
              name: String(aRows[i][1]),
              bep20Wallet: bep20,
              amountUsdt: reqAmount,
              status: "pending_validation",
              requestedAt: nowIso,
              paidAt: "",
              txHash: "",
              note: defaultNote
            },
            partnerRecord: getPartnerRowObj(handle),
            partnerPayouts: getAffiliatePayoutsServer(handle)
          });
        }
      }
      return jsonResponse({ ok: false, error: "Socio no encontrado." });
    }

    if (action === "resign_affiliate") {
      const accessToken = String(payload.accessToken || "").trim();
      const authChannel = accessToken ? getAuthenticatedChannel(accessToken) : null;
      const effHandle = normalizeHandle((authChannel && authChannel.customUrl) || payload.handle || "");
      if (!effHandle) {
        return jsonResponse({ ok: false, error: "Conecta tu YouTube o indica tu @usuario." });
      }
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === effHandle) {
          aSheet.deleteRow(i + 1);
          const poSheet = getPayoutsSheet();
          const poRows = poSheet.getDataRange().getValues();
          for (let k = poRows.length - 1; k >= 1; k--) {
            if (normalizeHandle(poRows[k][1]) === effHandle && String(poRows[k][5] || "") !== "paid") {
              poSheet.deleteRow(k + 1);
            }
          }
          const promoted = promoteWaitlistPartnersServer();
          invalidatePublicCache();
          return jsonResponse({ ok: true, promoted: promoted, affiliateStats: getAffiliateStatsServer() });
        }
      }
      return jsonResponse({ ok: false, error: "No eres socio activo actualmente." });
    }

    if (action === "admin_get_dashboard") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado: exclusivo para " + ADMIN_EMAIL });
      }
      runMonthlyCleanupServer(false);
      const aRows = getAffiliatesSheet().getDataRange().getValues();
      const affiliates = [];
      for (let i = 1; i < aRows.length; i++) {
        affiliates.push({
          handle: String(aRows[i][0]),
          name: String(aRows[i][1]),
          bep20Wallet: String(aRows[i][2]),
          status: String(aRows[i][4]),
          registrations: Number(aRows[i][5] || 0),
          paidCount: Number(aRows[i][6] || 0),
          volumeUsdt: Number(aRows[i][7] || 0),
          balanceUsdt: Number(aRows[i][8] || 0),
          createdAt: String(aRows[i][9]),
          lastActivityAt: String(aRows[i][10]),
          payoutRequestedAt: String(aRows[i][11] || ""),
          inProcessCount: Number(aRows[i][12] || 0),
          completedCount: Number(aRows[i][13] || 0),
          pointsGenerated: Number(aRows[i][14] || 0),
          paidTotalUsdt: Number(aRows[i][15] || 0),
          lastPaidAt: String(aRows[i][16] || ""),
          lastPayoutStatus: String(aRows[i][17] || (aRows[i][11] ? "processing" : (Number(aRows[i][15] || 0) > 0 ? "paid" : ""))),
          lastPayoutAmount: Number(aRows[i][18] || 0),
          lastPayoutTxHash: String(aRows[i][19] || ""),
          lastPayoutNote: String(aRows[i][20] || "")
        });
      }
      const pRows = getPaymentsSheet().getDataRange().getValues();
      const payments = [];
      for (let j = pRows.length - 1; j >= 1 && payments.length < 40; j--) {
        payments.push({
          date: String(pRows[j][0]),
          orderId: String(pRows[j][1]),
          handle: String(pRows[j][2]),
          packId: String(pRows[j][3]),
          usdt: Number(pRows[j][4] || 0),
          points: Number(pRows[j][5] || 0),
          method: String(pRows[j][6]),
          txHash: String(pRows[j][7]),
          referredBy: String(pRows[j][8]),
          status: String(pRows[j][9]),
          netReceivedUsdt: Number(pRows[j][10] || pRows[j][4] || 0)
        });
      }
      const wRows = getWalletSheet().getDataRange().getValues();
      const users = [];
      for (let w = 1; w < wRows.length; w++) {
        const uh = String(wRows[w][0] || "").trim();
        if (!uh) continue;
        users.push({
          handle: uh,
          points: Number(wRows[w][2] || 0),
          ownEarnedPoints: Number(wRows[w][7] || 0),
          lockedPoints: Number(wRows[w][8] || 0),
          hasVip200: String(wRows[w][6] || "").toLowerCase() === "si",
          hasPaidPackage: String(wRows[w][11] || "").toLowerCase() === "si",
          referredBy: String(wRows[w][9] || ""),
          updatedAt: String(wRows[w][5] || "")
        });
      }
      return jsonResponse({
        ok: true,
        affiliateCap: getAffiliateCap(),
        affiliates: affiliates,
        payments: payments,
        payoutRequests: getAffiliatePayoutsServer(""),
        users: users,
        dailyStats: getDailyStatsServer(),
        lastCleanupMonth: PropertiesService.getScriptProperties().getProperty("LAST_CLEANUP_MONTH") || getCurrentMonthKey()
      });
    }

    if (action === "admin_add_affiliate") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const name = String(payload.name || "").trim();
      const handle = "@" + normalizeHandle(payload.handle || "");
      const bep20 = String(payload.bep20Wallet || "").trim();
      const nowIso = new Date().toISOString();
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === normalizeHandle(handle)) {
          aSheet.getRange(i + 1, 2).setValue(name);
          aSheet.getRange(i + 1, 3).setValue(bep20);
          aSheet.getRange(i + 1, 5).setValue("active");
          return jsonResponse({ ok: true });
        }
      }
      aSheet.appendRow([handle, name, bep20, "", "active", 0, 0, 0, 0, nowIso, nowIso, "", 0, 0, 0, 0, ""]);
      return jsonResponse({ ok: true });
    }

    if (action === "admin_set_affiliate_cap") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      setAffiliateCap(Number(payload.cap || 2));
      const promoted = promoteWaitlistPartnersServer();
      return jsonResponse({ ok: true, affiliateCap: getAffiliateCap(), promoted: promoted });
    }

    if (action === "admin_set_affiliate_status") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const handle = normalizeHandle(payload.handle || "");
      const status = String(payload.status || "suspended");
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === handle) {
          aSheet.getRange(i + 1, 5).setValue(status);
          return jsonResponse({ ok: true, status: status });
        }
      }
      return jsonResponse({ ok: false, error: "Socio no encontrado." });
    }

    if (action === "admin_delete_affiliate") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const handle = normalizeHandle(payload.handle || "");
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();
      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === handle) {
          aSheet.deleteRow(i + 1);
          const poSheet = getPayoutsSheet();
          const poRows = poSheet.getDataRange().getValues();
          for (let k = poRows.length - 1; k >= 1; k--) {
            if (normalizeHandle(poRows[k][1]) === handle && String(poRows[k][5] || "") !== "paid") {
              poSheet.deleteRow(k + 1);
            }
          }
          const promoted = promoteWaitlistPartnersServer();
          invalidatePublicCache();
          return jsonResponse({ ok: true, promoted: promoted, affiliateStats: getAffiliateStatsServer() });
        }
      }
      return jsonResponse({ ok: false, error: "Socio no encontrado." });
    }

    if (action === "admin_delete_user") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const handle = normalizeHandle(payload.handle || "");
      const reqChannelId = String(payload.channelId || "").trim();
      if (!handle || handle === normalizeHandle(FOUNDER_HANDLE) || (FOUNDER_CHANNEL_ID && reqChannelId === String(FOUNDER_CHANNEL_ID))) {
        return jsonResponse({ ok: false, error: "El usuario propietario @jeydedmusic está protegido y no se puede eliminar." });
      }
      const wSheet = getWalletSheet();
      const wRows = wSheet.getDataRange().getValues();
      let deletedWallet = false;
      for (let w = wRows.length - 1; w >= 1; w--) {
        if (normalizeHandle(wRows[w][0]) === handle) {
          wSheet.deleteRow(w + 1);
          deletedWallet = true;
        }
      }
      const cRows = sheet.getDataRange().getValues();
      for (let c = cRows.length - 1; c >= 1; c--) {
        if (normalizeHandle(cRows[c][3]) === handle) {
          sheet.deleteRow(c + 1);
        }
      }
      invalidatePublicCache();
      return jsonResponse({ ok: true, deletedWallet: deletedWallet });
    }

    if (action === "admin_run_monthly_cleanup") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const cleanRes = runMonthlyCleanupServer(true);
      return jsonResponse({ ok: true, cleanup: cleanRes });
    }

    if (action === "admin_reset_all_users") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const deleted = resetAllUsersDataServer();
      return jsonResponse({ ok: true, deleted: deleted });
    }

    if (action === "admin_mark_affiliate_paid") {
      if (!isAdminToken(String(payload.accessToken || ""))) {
        return jsonResponse({ ok: false, error: "Acceso denegado." });
      }
      const handle = normalizeHandle(payload.handle || "");
      const payoutId = String(payload.payoutId || "").trim();
      const txHash = String(payload.txHash || "").trim();
      const note = String(payload.note || "Pago confirmado por el administrador vía BEP-20").trim();
      const poSheet = getPayoutsSheet();
      const poRows = poSheet.getDataRange().getValues();
      let targetRowIdx = -1;

      for (let k = poRows.length - 1; k >= 1; k--) {
        const st = String(poRows[k][5] || "");
        const matchId = payoutId && String(poRows[k][0] || "") === payoutId;
        if (matchId) {
          if (st === "paid") {
            return jsonResponse({ ok: false, alreadyPaid: true, error: "Esta solicitud ya fue pagada anteriormente." });
          }
          targetRowIdx = k + 1;
          break;
        }
        if (!payoutId && normalizeHandle(poRows[k][1]) === handle && (st === "pending_validation" || st === "processing")) {
          targetRowIdx = k + 1;
          break;
        }
      }

      if (targetRowIdx === -1) {
        return jsonResponse({ ok: false, error: "No existe una solicitud pendiente activa para este socio." });
      }

      const poRow = poRows[targetRowIdx - 1];
      const lockedAmount = Math.round(Number(poRow[4] || 0) * 100) / 100;
      const effHandle = normalizeHandle(poRow[1] || handle);
      const aSheet = getAffiliatesSheet();
      const aRows = aSheet.getDataRange().getValues();

      for (let i = 1; i < aRows.length; i++) {
        if (normalizeHandle(aRows[i][0]) === effHandle) {
          const bal = Number(aRows[i][8] || 0);
          if (lockedAmount <= 0 || lockedAmount > bal + 0.01) {
            return jsonResponse({ ok: false, error: "Saldo insuficiente o solicitud inválida (posible doble procesamiento)." });
          }
          const remainingBal = Math.max(0, Math.round((bal - lockedAmount) * 100) / 100);
          const prevPaid = Number(aRows[i][15] || 0);
          const nowIso = new Date().toISOString();

          aSheet.getRange(i + 1, 9).setValue(remainingBal);
          aSheet.getRange(i + 1, 12).setValue("");
          aSheet.getRange(i + 1, 16).setValue(Math.round((prevPaid + lockedAmount) * 100) / 100);
          aSheet.getRange(i + 1, 17).setValue(nowIso);
          aSheet.getRange(i + 1, 18).setValue("paid");
          aSheet.getRange(i + 1, 19).setValue(lockedAmount);
          aSheet.getRange(i + 1, 20).setValue(txHash);
          aSheet.getRange(i + 1, 21).setValue(note);

          poSheet.getRange(targetRowIdx, 6).setValue("paid");
          poSheet.getRange(targetRowIdx, 8).setValue(nowIso);
          poSheet.getRange(targetRowIdx, 9).setValue(txHash);
          poSheet.getRange(targetRowIdx, 10).setValue(note);

          return jsonResponse({
            ok: true,
            paidAmount: lockedAmount,
            partnerRecord: getPartnerRowObj(effHandle),
            payoutRequests: getAffiliatePayoutsServer("")
          });
        }
      }
      return jsonResponse({ ok: false, error: "Socio no encontrado." });
    }

    return jsonResponse({ ok: false, error: "Acción desconocida" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
