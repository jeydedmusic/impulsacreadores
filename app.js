const STORAGE_KEY = "impulsacreadores_local_entries_v5";
const WALLET_KEY = "impulsacreadores_wallet_v2";
const WALLETS_BY_HANDLE_KEY = "impulsacreadores_wallets_by_handle_v1";
const YT_PROFILE_KEY = "impulsacreadores_yt_profile_v1";
const FOUNDER_SUB_KEY = "impulsacreadores_founder_sub_v2";
const USER_HANDLE_KEY = "impulsacreadores_user_handle_v1";
const SUPPORT_COUNTS_KEY = "impulsacreadores_support_counts_v1";
const API_CACHE_KEY = "impulsacreadores_api_cache_v1";
const PAYMENTS_LOCAL_KEY = "impulsacreadores_payments_v1";
const AFFILIATES_LOCAL_KEY = "impulsacreadores_affiliates_v1";
const AFFILIATE_CONFIG_KEY = "impulsacreadores_affiliate_cfg_v1";
const API_CACHE_TTL_MS = 15 * 1000;
const MAX_LOCAL_ENTRIES = 50;
const PAGE_SIZE = 9;
const WATCH_SECONDS = 15;
const VIEW_REWARD_PTS = 4;
const HIGH_TRAFFIC_THRESHOLD = 10;
const ORDER_MAX_MS = 30 * 60 * 1000;
const ADMIN_EMAIL = "jeydedmusic@gmail.com";
const DEFAULT_BEP20_WALLET = "0xbec39de5065622d420b8f301dd3d9aa94035b46b";

const state = {
  founder: null,
  creators: [],
  manifest: null,
  manifestChunkPage: 1,
  submitFormUrl: "",
  creatorsApiUrl: "",
  apiAvailable: false,
  manifestUrl: "",
  googleClientId: "",
  adminEmail: ADMIN_EMAIL,
  paymentConfig: {
    bep20Wallet: DEFAULT_BEP20_WALLET,
    primaryNetwork: "BEP-20 (BNB Smart Chain)",
  },
  packages: [
    { id: "pack-20", usdt: 20, points: 500, subsEq: 50, vip: false },
    { id: "pack-50", usdt: 50, points: 1250, subsEq: 125, vip: false },
    { id: "pack-100", usdt: 100, points: 2500, subsEq: 250, vip: false },
    { id: "pack-200", usdt: 200, points: 5000, subsEq: 500, vip: true },
  ],
  affiliateConfig: {
    initialCap: 2,
    commissionRate: 0.2,
    minWithdrawUsdt: 20,
    inactivityDays: 30,
  },
  oauthToken: "",
  ytUser: null,
  selectedCategory: "Todos",
  search: "",
  visibleLimit: PAGE_SIZE,
  activeVideoCreator: null,
  activePaymentOrder: null,
  paymentMethod: "BEP20",
  ytPlayer: null,
  ytApiPromise: null,
  watchTimerId: null,
  watchElapsed: 0,
  lastMediaTime: 0,
  externalOpenedAt: 0,
  externalCreatorId: "",
  referredBy: "",
  lastSubmittedHandle: "",
};

const els = {
  referralBanner: document.getElementById("referralBanner"),
  refInviterHandle: document.getElementById("refInviterHandle"),
  btnDismissRef: document.getElementById("btnDismissRef"),
  headerPoints: document.getElementById("headerPoints"),
  statCreators: document.getElementById("statCreators"),
  statBoosted: document.getElementById("statBoosted"),
  statPointsUser: document.getElementById("statPointsUser"),
  walletBalance: document.getElementById("walletBalance"),
  walletProgressText: document.getElementById("walletProgressText"),
  redeemFeedback: document.getElementById("redeemFeedback"),
  heroFollowFounderBtn: document.getElementById("heroFollowFounderBtn"),
  btnYouTubeLogin: document.getElementById("btnYouTubeLogin"),
  btnHeroYouTubeLogin: document.getElementById("btnHeroYouTubeLogin"),
  ytUserChip: document.getElementById("ytUserChip"),
  ytUserAvatar: document.getElementById("ytUserAvatar"),
  ytUserHandleLabel: document.getElementById("ytUserHandleLabel"),
  btnYouTubeLogout: document.getElementById("btnYouTubeLogout"),
  founderThumbBtn: document.getElementById("founderThumbBtn"),
  founderThumbImg: document.getElementById("founderThumbImg"),
  founderChannelStage: document.getElementById("founderChannelStage"),
  founderStageHandle: document.getElementById("founderStageHandle"),
  founderCategory: document.getElementById("founderCategory"),
  founderHandle: document.getElementById("founderHandle"),
  founderName: document.getElementById("founderName"),
  founderVideoTitle: document.getElementById("founderVideoTitle"),
  founderPitch: document.getElementById("founderPitch"),
  founderGoal: document.getElementById("founderGoal"),
  founderSupportBtn: document.getElementById("founderSupportBtn"),
  founderSubLink: document.getElementById("founderSubLink"),
  footerFounderLink: document.getElementById("footerFounderLink"),
  modalFounderLink: document.getElementById("modalFounderLink"),
  founderGateBox: document.getElementById("founderGateBox"),
  founderStepBadge: document.getElementById("founderStepBadge"),
  gateUserHandle: document.getElementById("gateUserHandle"),
  btnVerifyFounderSub: document.getElementById("btnVerifyFounderSub"),
  btnVerifyFounderOAuth: document.getElementById("btnVerifyFounderOAuth"),
  founderGateStatus: document.getElementById("founderGateStatus"),
  grid: document.getElementById("creatorsGrid"),
  loadMoreWrap: document.getElementById("loadMoreWrap"),
  btnLoadMore: document.getElementById("btnLoadMore"),
  showingCount: document.getElementById("showingCount"),
  firstMembersPrompt: document.getElementById("firstMembersPrompt"),
  btnFirstMemberJoin: document.getElementById("btnFirstMemberJoin"),
  btnHeroJoin: document.getElementById("btnHeroJoin"),
  emptyState: document.getElementById("emptyState"),
  categoryFilters: document.getElementById("categoryFilters"),
  searchInput: document.getElementById("searchInput"),
  btnResetFilters: document.getElementById("btnResetFilters"),
  videoModal: document.getElementById("videoModal"),
  videoModalTitle: document.getElementById("videoModalTitle"),
  videoModalSubtitle: document.getElementById("videoModalSubtitle"),
  ytPlayerMount: document.getElementById("ytPlayerMount"),
  retentionLabel: document.getElementById("retentionLabel"),
  retentionTimerText: document.getElementById("retentionTimerText"),
  retentionBarFill: document.getElementById("retentionBarFill"),
  verifyActionHandle: document.getElementById("verifyActionHandle"),
  btnVerifyComment: document.getElementById("btnVerifyComment"),
  btnVerifyLike: document.getElementById("btnVerifyLike"),
  videoVerifyStatus: document.getElementById("videoVerifyStatus"),
  btnMarkSupported: document.getElementById("btnMarkSupported"),
  videoYoutubeLink: document.getElementById("videoYoutubeLink"),
  joinModal: document.getElementById("joinModal"),
  joinForm: document.getElementById("joinForm"),
  fName: document.getElementById("fName"),
  fHandle: document.getElementById("fHandle"),
  fChannelUrl: document.getElementById("fChannelUrl"),
  fVideoUrl: document.getElementById("fVideoUrl"),
  formThumbPreview: document.getElementById("formThumbPreview"),
  formThumbImg: document.getElementById("formThumbImg"),
  fInvitedBy: document.getElementById("fInvitedBy"),
  fRedeemType: document.getElementById("fRedeemType"),
  fRedeemPoints: document.getElementById("fRedeemPoints"),
  formWalletBalance: document.getElementById("formWalletBalance"),
  fRedeemEquivalence: document.getElementById("fRedeemEquivalence"),
  btnSubmitChannel: document.getElementById("btnSubmitChannel"),
  submissionResult: document.getElementById("submissionResult"),
  submissionStatusText: document.getElementById("submissionStatusText"),
  btnShareOwnCard: document.getElementById("btnShareOwnCard"),
  btnExternalSubmit: document.getElementById("btnExternalSubmit"),
  myHandleInput: document.getElementById("myHandleInput"),
  btnGenerateRefLink: document.getElementById("btnGenerateRefLink"),
  generatedLinkPreview: document.getElementById("generatedLinkPreview"),
  copyFeedback: document.getElementById("copyFeedback"),
  toastNotice: document.getElementById("toastNotice"),
  customRedeemForm: document.getElementById("customRedeemForm"),
  customRedeemType: document.getElementById("customRedeemType"),
  customRedeemQty: document.getElementById("customRedeemQty"),
  customRedeemTotal: document.getElementById("customRedeemTotal"),
  btnCustomRedeem: document.getElementById("btnCustomRedeem"),
  myChannelPanel: document.getElementById("myChannelPanel"),
  myChannelStatusBadge: document.getElementById("myChannelStatusBadge"),
  myChannelTitle: document.getElementById("myChannelTitle"),
  myChannelMeta: document.getElementById("myChannelMeta"),
  myChannelTurns: document.getElementById("myChannelTurns"),
  myChannelSupports: document.getElementById("myChannelSupports"),
  myChannelRefs: document.getElementById("myChannelRefs"),
  myCardsList: document.getElementById("myCardsList"),
  btnCopyMyRefLink: document.getElementById("btnCopyMyRefLink"),
  btnPanelAddCard: document.getElementById("btnPanelAddCard"),
  redeemTargetBar: document.getElementById("redeemTargetBar"),
  redeemTargetSelect: document.getElementById("redeemTargetSelect"),
  queueModeNotice: document.getElementById("queueModeNotice"),
  formVideoError: document.getElementById("formVideoError"),
  navAdminLink: document.getElementById("navAdminLink"),
  adminSection: document.getElementById("adminSection"),
  adminCapLabel: document.getElementById("adminCapLabel"),
  adminCapInput: document.getElementById("adminCapInput"),
  btnAdminSaveCap: document.getElementById("btnAdminSaveCap"),
  btnAdminRefresh: document.getElementById("btnAdminRefresh"),
  adminAffiliatesBody: document.getElementById("adminAffiliatesBody"),
  adminPaymentsBody: document.getElementById("adminPaymentsBody"),
  paymentModal: document.getElementById("paymentModal"),
  payPackLabel: document.getElementById("payPackLabel"),
  payOrderId: document.getElementById("payOrderId"),
  payStatusBadge: document.getElementById("payStatusBadge"),
  tabPayBep20: document.getElementById("tabPayBep20"),
  tabPayBinance: document.getElementById("tabPayBinance"),
  payBep20Info: document.getElementById("payBep20Info"),
  payBinanceInfo: document.getElementById("payBinanceInfo"),
  payExactAmount: document.getElementById("payExactAmount"),
  payExactAmountBinance: document.getElementById("payExactAmountBinance"),
  payWalletAddress: document.getElementById("payWalletAddress"),
  payOrderNote: document.getElementById("payOrderNote"),
  btnCopyPayWallet: document.getElementById("btnCopyPayWallet"),
  btnCopyPayOrder: document.getElementById("btnCopyPayOrder"),
  payBreakdownBox: document.getElementById("payBreakdownBox"),
  paymentVerifyForm: document.getElementById("paymentVerifyForm"),
  payTxInput: document.getElementById("payTxInput"),
  payFeedback: document.getElementById("payFeedback"),
  btnCheckWebhook: document.getElementById("btnCheckWebhook"),
  btnConfirmPayment: document.getElementById("btnConfirmPayment"),
  affSlotsStatus: document.getElementById("affSlotsStatus"),
  affJoinBox: document.getElementById("affJoinBox"),
  affJoinForm: document.getElementById("affJoinForm"),
  affName: document.getElementById("affName"),
  affHandle: document.getElementById("affHandle"),
  affBep20: document.getElementById("affBep20"),
  affBinancePay: document.getElementById("affBinancePay"),
  btnAffJoin: document.getElementById("btnAffJoin"),
  affDashboard: document.getElementById("affDashboard"),
  affUniqueLink: document.getElementById("affUniqueLink"),
  btnCopyAffLink: document.getElementById("btnCopyAffLink"),
  affMetricRegs: document.getElementById("affMetricRegs"),
  affMetricPays: document.getElementById("affMetricPays"),
  affMetricVol: document.getElementById("affMetricVol"),
  affMetricBal: document.getElementById("affMetricBal"),
  affBinanceForm: document.getElementById("affBinanceForm"),
  affEditBep20: document.getElementById("affEditBep20"),
  affEditPayId: document.getElementById("affEditPayId"),
  btnAffRequestPayout: document.getElementById("btnAffRequestPayout"),
  affPayoutStatus: document.getElementById("affPayoutStatus"),
  affScriptPreview: document.getElementById("affScriptPreview"),
  btnCopyAffScript: document.getElementById("btnCopyAffScript"),
};

function safeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

function buildSubscribeUrl(channelUrl) {
  const safe = safeHttpUrl(channelUrl);
  if (safe === "#") return "#";
  try {
    const u = new URL(safe);
    if (!u.searchParams.has("sub_confirmation")) {
      u.searchParams.set("sub_confirmation", "1");
    }
    return u.href;
  } catch {
    return safe;
  }
}

function extractYouTubeId(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0];
    }
    if (parsed.pathname.startsWith("/shorts/")) {
      return parsed.pathname.split("/")[2] || "";
    }
    return parsed.searchParams.get("v") || "";
  } catch {
    return "";
  }
}

function getLightThumbnailUrl(videoUrl) {
  const id = extractYouTubeId(videoUrl);
  return id
    ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
    : "https://i.ytimg.com/vi/M7lc1UVf-VE/mqdefault.jpg";
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(str) {
  return escapeHtml(safeHttpUrl(str));
}

function normalizeHandle(h) {
  return String(h || "").trim().toLowerCase().replace(/^@+/, "");
}

function formatHandle(h) {
  const clean = String(h || "").trim().replace(/^@+/, "");
  return clean ? `@${clean}` : "";
}

function isFounderEntry(c) {
  if (!c) return false;
  if (c.isFounder === true) return true;
  if (!state.founder?.handle) return false;
  return normalizeHandle(c.handle) === normalizeHandle(state.founder.handle);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

let toastTimer = null;
function showToast(msg) {
  if (!els.toastNotice) return;
  els.toastNotice.textContent = msg;
  els.toastNotice.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toastNotice.classList.add("hidden");
  }, 3800);
}

function saveUserHandle(h) {
  const formatted = formatHandle(h);
  if (!formatted) return;
  localStorage.setItem(USER_HANDLE_KEY, formatted);
  if (els.gateUserHandle && !els.gateUserHandle.value) els.gateUserHandle.value = formatted;
  if (els.verifyActionHandle && !els.verifyActionHandle.value) els.verifyActionHandle.value = formatted;
  if (els.fHandle && !els.fHandle.value) els.fHandle.value = formatted;
}

function loadUserHandle() {
  return localStorage.getItem(USER_HANDLE_KEY) || "";
}

function loadFounderSubState() {
  try {
    const raw = localStorage.getItem(FOUNDER_SUB_KEY);
    return raw ? JSON.parse(raw) : { verified: false, handle: "", method: "" };
  } catch {
    return { verified: false, handle: "", method: "" };
  }
}

function saveFounderSubState(data) {
  localStorage.setItem(FOUNDER_SUB_KEY, JSON.stringify(data));
}

function showBoxStatus(el, msg, isError = false) {
  if (!el) return;
  el.textContent = msg;
  el.className = `api-verify-status ${isError ? "is-error" : ""}`;
  el.classList.remove("hidden");
}

function isCurrentUserFounder() {
  const activeHandle = state.ytUser?.handle || loadUserHandle() || els.gateUserHandle?.value || els.fHandle?.value || "";
  return Boolean(state.founder?.handle && normalizeHandle(activeHandle) === normalizeHandle(state.founder.handle));
}

function updateFounderGateUi() {
  const subState = loadFounderSubState();
  const founderBypass = isCurrentUserFounder();
  const verified = Boolean(subState.verified || founderBypass);

  if (els.founderGateBox) {
    els.founderGateBox.classList.toggle("hidden", founderBypass);
    els.founderGateBox.classList.toggle("is-unlocked", verified);
  }
  if (els.founderStepBadge) {
    els.founderStepBadge.textContent = verified ? "✓ Verificado por API" : "No verificado";
    els.founderStepBadge.className = verified ? "badge badge-collab" : "badge badge-founder";
  }
  if (els.btnVerifyFounderOAuth) {
    els.btnVerifyFounderOAuth.classList.remove("hidden");
  }
  if (els.btnSubmitChannel) {
    els.btnSubmitChannel.disabled = !verified;
    els.btnSubmitChannel.textContent = verified
      ? "Publicar mi Ficha Gratis"
      : "🔒 Verifica tu Suscripción (Paso 1) para Publicar";
  }
}

function getActiveIdentityHandle() {
  return normalizeHandle(state.ytUser?.handle || loadUserHandle());
}

function loadWalletsByHandleMap() {
  try {
    const raw = localStorage.getItem(WALLETS_BY_HANDLE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveWalletsByHandleMap(map) {
  try {
    localStorage.setItem(WALLETS_BY_HANDLE_KEY, JSON.stringify(map));
  } catch {
    // Ignorar error de almacenamiento
  }
}

function loadSavedYtProfile() {
  try {
    const raw = localStorage.getItem(YT_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveYtProfile(profile) {
  try {
    if (profile) {
      localStorage.setItem(YT_PROFILE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(YT_PROFILE_KEY);
    }
  } catch {
    // Ignorar
  }
}

function loadWallet() {
  try {
    const activeH = getActiveIdentityHandle();
    const raw = localStorage.getItem(WALLET_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const wallet = {
        points: Number(parsed.points || 0),
        hasVip200: Boolean(parsed.hasVip200),
        supportedIdsToday: Array.isArray(parsed.supportedIdsToday) ? parsed.supportedIdsToday : [],
        redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : [],
      };
      if (wallet.points === 0 && activeH) {
        const byHandle = loadWalletsByHandleMap()[activeH];
        if (byHandle && Number(byHandle.points || 0) > 0) {
          return {
            points: Number(byHandle.points || 0),
            hasVip200: Boolean(byHandle.hasVip200),
            supportedIdsToday: Array.isArray(byHandle.supportedIdsToday) ? byHandle.supportedIdsToday : wallet.supportedIdsToday,
            redemptions: Array.isArray(byHandle.redemptions) ? byHandle.redemptions : wallet.redemptions,
          };
        }
      }
      return wallet;
    }
    if (activeH) {
      const byHandle = loadWalletsByHandleMap()[activeH];
      if (byHandle) {
        return {
          points: Number(byHandle.points || 0),
          hasVip200: Boolean(byHandle.hasVip200),
          supportedIdsToday: Array.isArray(byHandle.supportedIdsToday) ? byHandle.supportedIdsToday : [],
          redemptions: Array.isArray(byHandle.redemptions) ? byHandle.redemptions : [],
        };
      }
    }
    return { points: 0, hasVip200: false, supportedIdsToday: [], redemptions: [] };
  } catch {
    return { points: 0, hasVip200: false, supportedIdsToday: [], redemptions: [] };
  }
}

function saveWallet(wallet, explicitHandle = "") {
  const clean = {
    points: Math.max(0, Number(wallet?.points || 0)),
    hasVip200: Boolean(wallet?.hasVip200),
    supportedIdsToday: Array.isArray(wallet?.supportedIdsToday) ? wallet.supportedIdsToday : [],
    redemptions: Array.isArray(wallet?.redemptions) ? wallet.redemptions : [],
  };
  localStorage.setItem(WALLET_KEY, JSON.stringify(clean));
  const key = normalizeHandle(explicitHandle) || getActiveIdentityHandle();
  if (key) {
    const map = loadWalletsByHandleMap();
    map[key] = clean;
    saveWalletsByHandleMap(map);
  }
}

function switchWalletToHandle(handle) {
  const nextKey = normalizeHandle(handle);
  if (!nextKey) return loadWallet();
  const prevKey = getActiveIdentityHandle();
  const current = loadWallet();
  if (prevKey && prevKey !== nextKey) {
    saveWallet(current, prevKey);
  }
  const map = loadWalletsByHandleMap();
  const savedForNext = map[nextKey];
  if (savedForNext) {
    const restored = {
      points: Math.max(0, Number(savedForNext.points || 0)),
      hasVip200: Boolean(savedForNext.hasVip200),
      supportedIdsToday: Array.isArray(savedForNext.supportedIdsToday) ? savedForNext.supportedIdsToday : [],
      redemptions: Array.isArray(savedForNext.redemptions) ? savedForNext.redemptions : [],
    };
    localStorage.setItem(WALLET_KEY, JSON.stringify(restored));
    return restored;
  }
  // Si es primera vez que se conecta este handle desde modo invitado, conserva sus puntos recién ganados
  const fresh = prevKey && prevKey !== nextKey
    ? { points: 0, hasVip200: false, supportedIdsToday: [], redemptions: [] }
    : current;
  saveWallet(fresh, nextKey);
  return fresh;
}

function loadSupportOverrides() {
  try {
    const raw = localStorage.getItem(SUPPORT_COUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function incrementSupportCount(creatorId) {
  const map = loadSupportOverrides();
  map[creatorId] = Number(map[creatorId] || 0) + 1;
  localStorage.setItem(SUPPORT_COUNTS_KEY, JSON.stringify(map));

  const localCreators = loadLocalCreators();
  const lIdx = localCreators.findIndex((c) => String(c.id) === String(creatorId));
  if (lIdx !== -1) {
    const c = localCreators[lIdx];
    const supportsNow = Number(c.supportsReceived || 0) + Number(map[creatorId] || 0);
    if (Number(c.boostQuota || 0) > 0 && supportsNow >= Number(c.boostQuota || 0)) {
      c.orderFinished = true;
      c.boostGoal = "Orden completada (puntos consumidos)";
      saveLocalCreators(localCreators);
    }
  }
  const sIdx = state.creators.findIndex((c) => String(c.id) === String(creatorId));
  if (sIdx !== -1) {
    const c = state.creators[sIdx];
    const supportsNow = getEffectiveSupports(c);
    if (Number(c.boostQuota || 0) > 0 && supportsNow >= Number(c.boostQuota || 0)) {
      c.orderFinished = true;
      c.boostGoal = "Orden completada (puntos consumidos)";
    }
  }
}

function getEffectiveSupports(c) {
  const overrides = loadSupportOverrides();
  return Number(c.supportsReceived || 0) + Number(overrides[c.id] || 0);
}

async function syncApiAction(payload) {
  if (!state.creatorsApiUrl) return null;
  try {
    localStorage.removeItem(API_CACHE_KEY);
    const res = await fetch(state.creatorsApiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch (err) {
    console.warn("No se pudo sincronizar con creatorsApiUrl:", err);
    return null;
  }
}

function setWalletBalanceFromServer(newBalance) {
  if (typeof newBalance !== "number" || Number.isNaN(newBalance)) return;
  const wallet = loadWallet();
  wallet.points = Math.max(0, newBalance);
  saveWallet(wallet);
}

function creditVerifiedPoints(creatorId, amount, markTodaySupport = true, authoritativeBalance = null) {
  const wallet = loadWallet();
  if (markTodaySupport && creatorId) {
    if (wallet.supportedIdsToday.includes(creatorId)) {
      return { added: false, wallet };
    }
    wallet.supportedIdsToday.push(creatorId);
    incrementSupportCount(creatorId);
  }
  if (typeof authoritativeBalance === "number" && !Number.isNaN(authoritativeBalance)) {
    wallet.points = Math.max(0, authoritativeBalance);
  } else {
    wallet.points += Number(amount || 0);
  }
  saveWallet(wallet);

  renderWalletAndStats();
  renderFounderSupportState();
  renderCreators();
  renderMyChannelPanel();
  return { added: true, wallet };
}

function loadLocalCreators() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCreators(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_LOCAL_ENTRIES)));
}

function addLocalCreator(entry) {
  const existing = loadLocalCreators().filter((c) => c.id !== entry.id);
  existing.unshift(entry);
  saveLocalCreators(existing);
}

function isOwnCard(creator) {
  if (!creator || creator.id === "founder-main") return false;
  const activeHandle = state.ytUser?.handle || loadUserHandle();
  if (!activeHandle) return false;
  return normalizeHandle(creator.handle) === normalizeHandle(activeHandle);
}

async function removeCreatorCard(creator) {
  if (!isOwnCard(creator)) {
    showToast("Solo el dueño de la ficha puede eliminarla.");
    return;
  }

  const activeHandle = state.ytUser?.handle || loadUserHandle();
  if (state.creatorsApiUrl && state.apiAvailable) {
    const res = await syncApiAction({
      action: "delete_creator",
      creatorId: creator.id,
      handle: activeHandle,
      accessToken: state.oauthToken || "",
    });
    if (res && !res.ok) {
      showToast(res.error || "No se pudo eliminar la ficha del servidor.");
      return;
    }
  }

  const remaining = loadLocalCreators().filter((c) => String(c.id) !== String(creator.id));
  saveLocalCreators(remaining);
  state.creators = state.creators.filter((c) => String(c.id) !== String(creator.id));
  if (state.creators.length === 0 && state.founder) {
    const pinned = buildPinnedFounderCard();
    if (pinned) state.creators.unshift(pinned);
  }
  renderWalletAndStats();
  renderCategories();
  renderCreators();
  renderMyChannelPanel();
  showToast("✓ Tu ficha fue eliminada.");
}

function detectReferralParam() {
  const params = new URLSearchParams(window.location.search);
  const ref = (params.get("ref") || "").trim();
  if (!ref) return;
  const normalized = ref.startsWith("@") ? ref : `@${ref}`;
  state.referredBy = normalized;
  els.refInviterHandle.textContent = normalized;
  els.referralBanner.classList.remove("hidden");
  if (els.fInvitedBy) {
    els.fInvitedBy.value = normalized;
  }
}

async function fetchRemoteCreatorsWithCache(apiUrl) {
  try {
    const cachedRaw = localStorage.getItem(API_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Date.now() - cached.ts < API_CACHE_TTL_MS && Array.isArray(cached.creators)) {
        return cached.creators;
      }
    }
  } catch {
    // Ignorar error de caché
  }

  const res = await fetch(apiUrl);
  const data = await res.json();
  const list = Array.isArray(data.creators) ? data.creators : [];
  try {
    localStorage.setItem(API_CACHE_KEY, JSON.stringify({ ts: Date.now(), creators: list }));
  } catch {
    // Ignorar si almacenamiento está lleno
  }
  return list;
}

async function loadShardChunk(category, page) {
  if (!state.manifest || !state.manifest.categories) return [];
  const catKey = state.manifest.categories[category] ? category : "Todos";
  const meta = state.manifest.categories[catKey];
  if (!meta || page > meta.pages) return [];

  const chunkPath = `${meta.prefix}${page}.json`;
  const res = await fetch(chunkPath);
  const data = await res.json();
  return Array.isArray(data.creators) ? data.creators : [];
}

function buildPinnedFounderCard() {
  if (!state.founder) return null;
  const f = state.founder;
  return {
    id: f.id || "founder-main",
    name: f.name,
    handle: f.handle,
    category: f.category || "Música y Producción",
    channelUrl: f.channelUrl,
    videoUrl: f.featuredVideoUrl || "",
    pitch: f.pitch,
    boostGoal: "Requisito verificado para nuevos creadores",
    boostPoints: 999999,
    supportsReceived: 0,
    openToCollab: true,
    tier: "founder",
    referrals: 0,
    karma: 100,
    rewardPoints: Number(f.rewardPoints || 20),
    isFounder: true,
  };
}

async function init() {
  detectReferralParam();
  const savedProfile = loadSavedYtProfile();
  if (savedProfile && savedProfile.handle) {
    state.ytUser = savedProfile;
  }
  const savedHandle = savedProfile?.handle || loadUserHandle();
  if (savedHandle) {
    saveUserHandle(savedHandle);
    switchWalletToHandle(savedHandle);
    if (els.gateUserHandle) els.gateUserHandle.value = savedHandle;
    if (els.verifyActionHandle) els.verifyActionHandle.value = savedHandle;
  }

  try {
    const res = await fetch("creators.json");
    const data = await res.json();
    state.founder = data.founder || null;
    state.submitFormUrl = data.submitFormUrl || "";
    state.creatorsApiUrl = data.creatorsApiUrl || "";
    state.manifestUrl = data.manifestUrl || "";
    state.googleClientId = data.googleClientId || "";
    state.adminEmail = String(data.adminEmail || ADMIN_EMAIL).toLowerCase();
    if (data.paymentConfig) state.paymentConfig = { ...state.paymentConfig, ...data.paymentConfig };
    if (Array.isArray(data.packages) && data.packages.length > 0) state.packages = data.packages;
    if (data.affiliateConfig) state.affiliateConfig = { ...state.affiliateConfig, ...data.affiliateConfig };

    let remoteCreators = Array.isArray(data.creators) ? data.creators : [];

    if (state.manifestUrl) {
      try {
        const mRes = await fetch(state.manifestUrl);
        state.manifest = await mRes.json();
        state.manifestChunkPage = 1;
        remoteCreators = await loadShardChunk("Todos", 1);
      } catch (err) {
        console.warn("No se pudo cargar manifestUrl, usando creators.json:", err);
      }
    } else if (state.creatorsApiUrl) {
      try {
        const cachedOrFresh = await fetchRemoteCreatorsWithCache(state.creatorsApiUrl);
        state.apiAvailable = true;
        if (cachedOrFresh.length > 0) {
          remoteCreators = cachedOrFresh;
        }
      } catch (err) {
        state.apiAvailable = false;
        console.warn("Usando modo directo (Apps Script aún no público):", err);
      }
    }

    const localEntries = loadLocalCreators().map((c) => ({ ...c, isLocalPreview: true }));
    const seenIds = new Set(localEntries.map((c) => String(c.id)));
    const seenVideos = new Set(
      localEntries.map((c) => `${normalizeHandle(c.handle)}|${String(c.videoUrl || "").trim().toLowerCase()}`)
    );
    const dedupedRemote = remoteCreators.filter((c) => {
      const key = `${normalizeHandle(c.handle)}|${String(c.videoUrl || "").trim().toLowerCase()}`;
      return !seenIds.has(String(c.id)) && !seenVideos.has(key);
    });
    const merged = [...localEntries, ...dedupedRemote];

    const hasFounderInList = merged.some((c) => isFounderEntry(c));
    if (!hasFounderInList && state.founder) {
      const pinned = buildPinnedFounderCard();
      if (pinned) merged.unshift(pinned);
    }

    state.creators = merged;
  } catch (err) {
    console.error("No se pudo cargar creators.json:", err);
    state.creators = loadLocalCreators().map((c) => ({ ...c, isLocalPreview: true }));
  }

  renderFounder();
  settleLocalExpiredOrders();
  renderWalletAndStats();
  renderCategories();
  renderCreators();
  renderMyChannelPanel();
  renderAffiliateSection();
  renderAdminSection();
  updateFounderGateUi();
  updateYouTubeAuthUi();
  if (savedHandle && state.creatorsApiUrl && state.apiAvailable) {
    await syncWalletFromServer(savedHandle, "");
  }
  bindEvents();
  setInterval(() => {
    if (settleLocalExpiredOrders()) {
      renderWalletAndStats();
      renderCreators();
      renderMyChannelPanel();
    }
  }, 30000);
}

function getUserActiveCards(handle) {
  const clean = normalizeHandle(handle);
  if (!clean) return [];
  return state.creators.filter((c) => normalizeHandle(c.handle) === clean);
}

function renderRedeemTargets() {
  if (!els.redeemTargetBar || !els.redeemTargetSelect) return;
  const activeHandle = state.ytUser?.handle || loadUserHandle();
  const myCards = getUserActiveCards(activeHandle);
  const fallbackCards = myCards.length > 0 ? myCards : loadLocalCreators();

  if (fallbackCards.length === 0) {
    els.redeemTargetBar.classList.add("hidden");
    els.redeemTargetSelect.innerHTML = "";
    return;
  }

  const prevSelected = els.redeemTargetSelect.value;
  els.redeemTargetSelect.innerHTML = "";
  fallbackCards.forEach((card, idx) => {
    const opt = document.createElement("option");
    opt.value = String(card.id);
    const remaining = Math.max(0, Number(card.boostQuota || 0) - getEffectiveSupports(card));
    opt.textContent = `${card.name} — ${card.boostGoal || "Video #" + (idx + 1)} (${remaining} turnos activos)`;
    els.redeemTargetSelect.appendChild(opt);
  });

  if (prevSelected && fallbackCards.some((c) => String(c.id) === prevSelected)) {
    els.redeemTargetSelect.value = prevSelected;
  }
  els.redeemTargetBar.classList.remove("hidden");
}

function renderMyChannelPanel() {
  renderRedeemTargets();
  if (!els.myChannelPanel) return;
  const activeHandle = state.ytUser?.handle || loadUserHandle();
  if (!activeHandle) {
    els.myChannelPanel.classList.add("hidden");
    return;
  }

  const myCards = getUserActiveCards(activeHandle);

  if (els.myCardsList) {
    els.myCardsList.innerHTML = "";
    if (myCards.length === 0) {
      els.myCardsList.innerHTML = '<p class="muted" style="margin:0;font-size:0.83rem;">Aún no has subido videos. Pulsa "+ Nueva Ficha" para publicar el primero.</p>';
    } else {
      myCards.forEach((card, idx) => {
        const supportsNow = getEffectiveSupports(card);
        const quota = Number(card.boostQuota || 0);
        const rem = Math.max(0, quota - supportsNow);
        const finished = isCardFinished(card);
        const qInfo = finished ? null : getQueueInfo(card);
        const queueLabel = qInfo
          ? qInfo.isVip
            ? `VIP #${qInfo.pos} (Sin límite de 30m)`
            : qInfo.inActiveWindow
              ? `Posición #${qInfo.pos} en cola`
              : `En espera #${qInfo.pos} (entra en siguiente bloque de 10)`
          : "";
        const item = document.createElement("div");
        item.className = "my-card-item";
        item.innerHTML = `
          <div class="my-card-item-info">
            <strong>${escapeHtml(card.name)} · ${escapeHtml(card.boostGoal || "Video #" + (idx + 1))}</strong>
            <span class="muted">${
              finished
                ? `✓ Finalizada (${supportsNow} apoyos recibidos · ya terminó su límite o consumió sus puntos)`
                : quota > 0
                  ? `⚡ ${queueLabel} · ${rem} turno(s) restante(s) (${supportsNow}/${quota} apoyos)`
                  : `${queueLabel} (${supportsNow} apoyos recibidos)`
            }</span>
          </div>
          <div class="my-card-item-actions">
            <a href="#canjes" class="btn btn-secondary btn-sm btn-panel-boost">${finished ? "Impulsar otra vez" : "+ Puntos"}</a>
            ${isOwnCard(card) ? '<button type="button" class="link-btn link-btn-danger btn-panel-delete">✕ Eliminar</button>' : ""}
          </div>
        `;
        const boostLink = item.querySelector(".btn-panel-boost");
        if (boostLink) {
          boostLink.addEventListener("click", () => {
            if (els.redeemTargetSelect) els.redeemTargetSelect.value = String(card.id);
          });
        }
        const delBtn = item.querySelector(".btn-panel-delete");
        if (delBtn) {
          delBtn.addEventListener("click", () => removeCreatorCard(card));
        }
        els.myCardsList.appendChild(item);
      });
    }
  }

  els.myChannelPanel.classList.remove("hidden");
  if (myCards.length > 0) {
    const activeCards = myCards.filter((c) => !isCardFinished(c));
    const totalTurns = activeCards.reduce(
      (acc, c) => acc + Math.max(0, Number(c.boostQuota || 0) - getEffectiveSupports(c)),
      0
    );
    const totalSupports = myCards.reduce((acc, c) => acc + getEffectiveSupports(c), 0);
    const totalRefs = myCards.reduce((acc, c) => Math.max(acc, Number(c.referrals || 0)), 0);

    els.myChannelStatusBadge.textContent =
      activeCards.length > 0
        ? `✓ ${activeCards.length} ficha(s) activa(s)`
        : `${myCards.length} finalizada(s)`;
    els.myChannelStatusBadge.className = activeCards.length > 0 ? "badge badge-collab" : "badge badge-ambassador";
    els.myChannelTitle.textContent = `${myCards[0].name} (${myCards[0].handle})`;
    els.myChannelMeta.textContent =
      activeCards.length > 0
        ? `Tienes ${activeCards.length} ficha(s) activa(s) en vitrina hasta consumir sus puntos o cumplir el tiempo límite.`
        : "Tus fichas anteriores ya terminaron su orden. Puedes volver a impulsarlas con tus puntos abajo.";
    els.myChannelTurns.textContent = String(totalTurns);
    els.myChannelSupports.textContent = String(totalSupports);
    els.myChannelRefs.textContent = String(totalRefs);
  } else {
    els.myChannelStatusBadge.textContent = "Falta publicar ficha";
    els.myChannelStatusBadge.className = "badge badge-ambassador";
    els.myChannelTitle.textContent = state.ytUser?.title
      ? `${state.ytUser.title} (${activeHandle})`
      : activeHandle;
    els.myChannelMeta.textContent = "Verifica el Paso 1 y sube tus fichas gratis para empezar a recibir apoyo.";
    els.myChannelTurns.textContent = "0";
    els.myChannelSupports.textContent = "0";
    els.myChannelRefs.textContent = "0";
  }
}

async function syncWalletFromServer(handle, accessToken) {
  if (!state.creatorsApiUrl) return;
  const res = await syncApiAction({ action: "get_wallet", handle, accessToken });
  if (res && res.ok) {
    const wallet = loadWallet();
    if (typeof res.balance === "number") {
      if (res.hasWallet && (res.balance > 0 || wallet.points === 0 || wallet.redemptions.length > 0)) {
        wallet.points = Math.max(0, res.balance);
      } else if (res.balance > wallet.points) {
        wallet.points = res.balance;
      }
      if (res.hasVip200) wallet.hasVip200 = true;
      saveWallet(wallet, handle);
    }
    if (res.founderSubVerified) {
      saveFounderSubState({ verified: true, handle, method: "Servidor Verificado" });
      updateFounderGateUi();
    }
    renderWalletAndStats();
    renderFounderSupportState();
    renderMyChannelPanel();
    renderAdminSection();
  }
}

function updateYouTubeAuthUi() {
  const loggedIn = Boolean(state.ytUser && state.ytUser.handle);
  if (els.btnYouTubeLogin) els.btnYouTubeLogin.classList.toggle("hidden", loggedIn);
  if (els.ytUserChip) els.ytUserChip.classList.toggle("hidden", !loggedIn);

  if (loggedIn && state.ytUser) {
    const label = state.ytUser.handle || state.ytUser.title || "YouTube";
    if (els.ytUserHandleLabel) els.ytUserHandleLabel.textContent = label;
    if (els.ytUserAvatar && state.ytUser.avatar) {
      els.ytUserAvatar.src = state.ytUser.avatar;
    }
    if (els.btnHeroYouTubeLogin) {
      els.btnHeroYouTubeLogin.textContent = `✓ Conectado: ${label}`;
      els.btnHeroYouTubeLogin.className = "btn btn-supported btn-lg";
    }
    if (els.gateUserHandle && state.ytUser.handle) {
      els.gateUserHandle.value = state.ytUser.handle;
    }
    if (els.verifyActionHandle && state.ytUser.handle) {
      els.verifyActionHandle.value = state.ytUser.handle;
    }
    if (els.fName && !els.fName.value && state.ytUser.title) {
      els.fName.value = state.ytUser.title;
    }
    if (els.fHandle && !els.fHandle.value && state.ytUser.handle) {
      els.fHandle.value = state.ytUser.handle;
    }
    if (els.fChannelUrl && !els.fChannelUrl.value && state.ytUser.channelUrl) {
      els.fChannelUrl.value = state.ytUser.channelUrl;
    }
  } else if (els.btnHeroYouTubeLogin) {
    els.btnHeroYouTubeLogin.textContent = "🔐 Conectar mi YouTube";
    els.btnHeroYouTubeLogin.className = "btn btn-secondary btn-lg";
  }
}

async function connectYouTubeAccount() {
  if (!state.googleClientId) {
    showToast(
      "Para iniciar sesión con YouTube, configura tu 'googleClientId' gratuito (Google Cloud OAuth) en creators.json."
    );
    return null;
  }
  try {
    const token = await requestYouTubeOAuthToken();
    const res = await fetch(
      "https://www.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true",
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();
    const ch = data.items && data.items[0];
    if (!ch) {
      showToast("Esta cuenta de Google no tiene un canal de YouTube creado.");
      return null;
    }
    let userEmail = "";
    try {
      const uiRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (uiRes.ok) {
        const uiData = await uiRes.json();
        userEmail = String(uiData.email || "").trim().toLowerCase();
      }
    } catch {
      // Ignorar si no devolvió email
    }

    const handle = formatHandle(ch.snippet?.customUrl || ch.id);
    state.ytUser = {
      id: ch.id,
      title: ch.snippet?.title || "",
      handle,
      email: userEmail,
      avatar: ch.snippet?.thumbnails?.default?.url || "",
      channelUrl: ch.snippet?.customUrl
        ? `https://www.youtube.com/${ch.snippet.customUrl.startsWith("@") ? ch.snippet.customUrl : "@" + ch.snippet.customUrl}`
        : `https://www.youtube.com/channel/${ch.id}`,
    };
    saveYtProfile(state.ytUser);
    switchWalletToHandle(handle);
    saveUserHandle(handle);
    updateYouTubeAuthUi();
    updateFounderGateUi();
    renderWalletAndStats();
    renderCreators();
    renderMyChannelPanel();
    renderAffiliateSection();
    renderAdminSection();
    await syncWalletFromServer(handle, token);
    showToast(`✓ Conectado con tu canal de YouTube: ${handle}`);
    return token;
  } catch (err) {
    showToast(err.message || "No se pudo conectar con YouTube.");
    return null;
  }
}

function disconnectYouTubeAccount() {
  const prevHandle = getActiveIdentityHandle();
  if (prevHandle) {
    saveWallet(loadWallet(), prevHandle);
  }
  state.oauthToken = "";
  state.ytUser = null;
  saveYtProfile(null);
  localStorage.removeItem(USER_HANDLE_KEY);
  localStorage.setItem(WALLET_KEY, JSON.stringify({ points: 0, hasVip200: false, supportedIdsToday: [], redemptions: [] }));
  updateYouTubeAuthUi();
  updateFounderGateUi();
  renderWalletAndStats();
  renderCreators();
  renderMyChannelPanel();
  renderAffiliateSection();
  renderAdminSection();
  showToast("Sesión desconectada. Tus puntos quedaron guardados para cuando vuelvas a entrar.");
}

function renderFounderSupportState() {
  const subState = loadFounderSubState();
  const reward = Number(state.founder?.rewardPoints || 20);
  if (subState.verified) {
    els.founderSupportBtn.textContent = `✓ Suscripción verificada (+${reward} pts)`;
    els.founderSupportBtn.className = "btn btn-supported";
  } else {
    els.founderSupportBtn.textContent = `✓ Verificar Suscripción (+${reward} pts)`;
    els.founderSupportBtn.className = "btn btn-secondary";
  }
}

function renderFounder() {
  if (!state.founder) return;
  const f = state.founder;
  const subUrl = buildSubscribeUrl(f.channelUrl);
  const channelUrl = safeHttpUrl(f.channelUrl);
  const featuredId = extractYouTubeId(f.featuredVideoUrl || "");
  const reward = Number(f.rewardPoints || 20);

  els.founderCategory.textContent = f.category || "Canal Principal";
  els.founderHandle.textContent = f.handle || "";
  els.founderName.textContent = f.name || "Canal Fundador";
  els.founderVideoTitle.textContent = f.featuredVideoTitle || "";
  els.founderPitch.textContent = f.pitch || "";
  els.founderGoal.textContent = f.goalLabel || `Requisito verificado por API: Suscríbete a ${f.handle} (+${reward} pts)`;

  if (els.heroFollowFounderBtn) els.heroFollowFounderBtn.href = subUrl;
  els.founderSubLink.href = subUrl;
  els.footerFounderLink.href = channelUrl;
  els.footerFounderLink.textContent = f.name || "Jeyded Music";
  els.modalFounderLink.href = subUrl;

  if (featuredId) {
    els.founderThumbImg.src = getLightThumbnailUrl(f.featuredVideoUrl);
    els.founderThumbBtn.classList.remove("hidden");
    els.founderChannelStage.classList.add("hidden");
    els.founderThumbBtn.addEventListener("click", () =>
      openVideoModal({
        id: "founder-main",
        name: f.name,
        handle: f.handle,
        pitch: f.featuredVideoTitle || f.pitch,
        videoUrl: f.featuredVideoUrl,
        rewardPoints: reward,
        isFounder: true,
      })
    );
  } else {
    els.founderThumbBtn.classList.add("hidden");
    els.founderChannelStage.classList.remove("hidden");
    els.founderStageHandle.textContent = f.handle || f.name;
  }

  els.founderSupportBtn.addEventListener("click", () => {
    openJoinModal();
  });

  renderFounderSupportState();
}

function renderWalletAndStats() {
  const wallet = loadWallet();
  const totalSupportsDone = wallet.supportedIdsToday.length;

  els.headerPoints.textContent = wallet.points;
  els.walletBalance.textContent = `${wallet.points} pts`;
  els.statPointsUser.textContent = `${wallet.points} pts`;
  els.walletProgressText.textContent = `Apoyos realizados: ${totalSupportsDone} · Sin límite diario`;

  const totalCount = state.manifest?.totalCreators || state.creators.length;
  els.statCreators.textContent = totalCount.toLocaleString("es");
  els.statBoosted.textContent = state.creators.filter(
    (c) => isFounderEntry(c) || Number(c.boostQuota || 0) > 0 || Number(c.boostPoints || 0) > 0
  ).length;

  document.querySelectorAll(".btn-redeem").forEach((btn) => {
    const cost = Number(btn.getAttribute("data-cost") || 0);
    btn.className = wallet.points >= cost ? "btn btn-ready btn-redeem" : "btn btn-secondary btn-redeem";
  });

  updateCustomRedeemPreview();
}

function getCustomRedeemCalc() {
  if (!els.customRedeemType || !els.customRedeemQty) {
    return { unitCost: 2, label: "Vistas Reales", qty: 5, totalCost: 10 };
  }
  const [unitStr, label] = String(els.customRedeemType.value || "2|Vistas Reales").split("|");
  const unitCost = Math.max(1, Number(unitStr || 2));
  const qty = Math.max(1, Math.min(1000, Math.floor(Number(els.customRedeemQty.value || 1))));
  return { unitCost, label, qty, totalCost: unitCost * qty };
}

function updateCustomRedeemPreview() {
  if (!els.customRedeemTotal || !els.btnCustomRedeem) return;
  const wallet = loadWallet();
  const { totalCost } = getCustomRedeemCalc();
  els.customRedeemTotal.textContent = `${totalCost} pts`;
  els.btnCustomRedeem.className = wallet.points >= totalCost ? "btn btn-ready" : "btn btn-secondary";
}

function renderCategories() {
  const categories = state.manifest?.categories
    ? Object.keys(state.manifest.categories)
    : ["Todos", ...new Set(state.creators.map((c) => c.category))];

  els.categoryFilters.innerHTML = "";

  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip ${state.selectedCategory === cat ? "active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", async () => {
      state.selectedCategory = cat;
      state.visibleLimit = PAGE_SIZE;
      if (state.manifest) {
        state.manifestChunkPage = 1;
        const chunk = await loadShardChunk(cat, 1);
        const pinned = buildPinnedFounderCard();
        state.creators = [...loadLocalCreators().map((c) => ({ ...c, isLocalPreview: true })), ...chunk];
        if (pinned && !state.creators.some((c) => isFounderEntry(c))) {
          state.creators.unshift(pinned);
        }
      }
      renderCategories();
      renderCreators();
    });
    els.categoryFilters.appendChild(btn);
  });
}

/**
 * Algoritmo automático de Prioridad de Esfuerzo + Agilidad:
 * 1) El fundador (@JeydedMusic) conserva siempre la máxima prioridad (#1).
 * 2) Las demás fichas se ordenan por el esfuerzo del creador (effortPoints + puntos canjeados
 *    en la ficha + referidos) y velocidad de turno (gravedad temporal de 8h + bono de agilidad),
 *    de modo que quien más puntos acumula y apoya a la comunidad sube más rápido y recibe
 *    sus recompensas en menos tiempo sin congestión.
 */
function isVip200Card(c) {
  if (!c || isFounderEntry(c)) return false;
  return Boolean(c.isVip200 || Number(c.vipTier || 0) >= 200);
}

function getOrderedActiveNonFounderCards() {
  const active = state.creators.filter((c) => !isFounderEntry(c) && !isCardFinished(c));
  const vipCards = active.filter((c) => isVip200Card(c));
  const regularCards = active.filter((c) => !isVip200Card(c));

  const fifoSort = (a, b) => {
    const tA = Date.parse(a.boostedAt || a.createdAt || "") || 0;
    const tB = Date.parse(b.boostedAt || b.createdAt || "") || 0;
    if (tA !== tB) return tA - tB;
    return computePriorityScore(b) - computePriorityScore(a);
  };

  vipCards.sort((a, b) => computePriorityScore(b) - computePriorityScore(a));
  regularCards.sort(fifoSort);
  return { vipCards, regularCards, combined: [...vipCards, ...regularCards] };
}

function getQueueInfo(creator) {
  if (!creator || isFounderEntry(creator)) return { pos: 0, total: 0, isVip: false, inActiveWindow: true };
  const { regularCards, combined } = getOrderedActiveNonFounderCards();
  const posIdx = combined.findIndex((c) => String(c.id) === String(creator.id));
  const regIdx = regularCards.findIndex((c) => String(c.id) === String(creator.id));
  const isVip = isVip200Card(creator);
  const inActiveWindow = isVip || regularCards.length <= HIGH_TRAFFIC_THRESHOLD || (regIdx !== -1 && regIdx < HIGH_TRAFFIC_THRESHOLD);
  return {
    pos: posIdx === -1 ? combined.length + 1 : posIdx + 1,
    regPos: regIdx === -1 ? regularCards.length + 1 : regIdx + 1,
    total: combined.length,
    isVip,
    inActiveWindow,
  };
}

function computePriorityScore(c) {
  if (isFounderEntry(c)) return Number.MAX_SAFE_INTEGER;
  if (isVip200Card(c)) return Number.MAX_SAFE_INTEGER - 1000 + Number(c.boostPoints || 0);

  const refIso = c.boostedAt || c.createdAt || "";
  let hoursElapsed = 0;
  if (refIso) {
    const parsed = Date.parse(refIso);
    if (!Number.isNaN(parsed)) {
      hoursElapsed = Math.max(0, (Date.now() - parsed) / 3600000);
    }
  }

  const supports = getEffectiveSupports(c);
  const quota = Number(c.boostQuota || 0);
  const remainingQuota = Math.max(0, quota - supports);
  const activeQuotaBonus = remainingQuota > 0 ? 400 + remainingQuota * 15 : 0;
  const effortPoints = Number(c.effortPoints || 0);
  const pointsPower =
    effortPoints * 30 +
    Number(c.boostPoints || 0) * 25 +
    Number(c.karma || 0) * 5 +
    Number(c.referrals || 0) * 20;
  const freshBonus = hoursElapsed < 2 ? 75 : 0;
  const timeGravity = 1 / (1 + hoursElapsed / 8);
  const completionPenalty = quota > 0 && remainingQuota === 0 ? 0.65 : 1;

  return ((activeQuotaBonus + pointsPower + freshBonus) * timeGravity * completionPenalty) / (1 + supports * 0.2);
}

function isCardFinished(c) {
  if (!c || isFounderEntry(c)) return false;
  if (c.orderFinished === true) return true;
  const goal = String(c.boostGoal || "");
  if (goal.startsWith("Orden cerrada") || goal.startsWith("Tiempo 30m cumplido") || goal.startsWith("Orden completada")) {
    return true;
  }
  const quota = Number(c.boostQuota || 0);
  const supports = getEffectiveSupports(c);
  if (quota > 0 && supports >= quota) {
    return true;
  }
  return false;
}

function getFilteredCreators() {
  const q = state.search.trim().toLowerCase();
  const { combined } = getOrderedActiveNonFounderCards();
  const orderedIds = new Map(combined.map((c, idx) => [String(c.id), idx + 1]));

  const filtered = state.creators.filter((c) => {
    if (isCardFinished(c)) {
      return false;
    }
    if (state.selectedCategory !== "Todos" && c.category !== state.selectedCategory) {
      return false;
    }
    if (!q) return true;
    const haystack = `${c.name} ${c.handle} ${c.category} ${c.pitch} ${c.boostGoal || ""}`.toLowerCase();
    return haystack.includes(q);
  });

  return [...filtered].sort((a, b) => {
    if (isFounderEntry(a)) return -1;
    if (isFounderEntry(b)) return 1;
    const posA = orderedIds.get(String(a.id)) || 999999;
    const posB = orderedIds.get(String(b.id)) || 999999;
    return posA - posB;
  });
}

function getActiveBoostedOrdersCount() {
  return state.creators.filter((c) => {
    if (isFounderEntry(c) || isCardFinished(c)) return false;
    return true;
  }).length;
}

function getActiveRegularQueueCount() {
  return state.creators.filter((c) => !isFounderEntry(c) && !isCardFinished(c) && !isVip200Card(c)).length;
}

function isHighTrafficMode() {
  return getActiveRegularQueueCount() > HIGH_TRAFFIC_THRESHOLD;
}

function settleLocalExpiredOrders() {
  if (!isHighTrafficMode()) return false;
  const nowMs = Date.now();
  const { regularCards } = getOrderedActiveNonFounderCards();
  const activeBlockIds = new Set(regularCards.slice(0, HIGH_TRAFFIC_THRESHOLD).map((c) => String(c.id)));
  const localCreators = loadLocalCreators();
  let changed = false;
  let totalRefunded = 0;

  localCreators.forEach((c) => {
    if (isFounderEntry(c) || isVip200Card(c) || isCardFinished(c)) return;
    if (!activeBlockIds.has(String(c.id))) return;

    const orderCost = Number(c.orderCost || 0);
    const orderQuota = Number(c.orderQuota || 0);
    const orderStart = Number(c.orderStartSupports || 0);
    const boostedAtMs = Date.parse(c.boostedAt || c.createdAt || "");
    if (Number.isNaN(boostedAtMs) || nowMs - boostedAtMs < ORDER_MAX_MS) return;

    const currentSupports = getEffectiveSupports(c);
    const consumedTurns = orderQuota > 0 ? Math.min(orderQuota, Math.max(0, currentSupports - orderStart)) : 0;

    if (orderCost > 0 && orderQuota > 0) {
      const consumedPts = consumedTurns > 0 ? Math.round(orderCost * (consumedTurns / orderQuota)) : 0;
      const refundPts = consumedTurns === 0 ? orderCost : Math.max(0, orderCost - consumedPts);

      if (refundPts > 0 && !state.apiAvailable) {
        const ownerH = normalizeHandle(c.handle);
        if (ownerH && ownerH === getActiveIdentityHandle()) {
          const wallet = loadWallet();
          wallet.points += refundPts;
          saveWallet(wallet, ownerH);
          totalRefunded += refundPts;
        } else if (ownerH) {
          const map = loadWalletsByHandleMap();
          const ownerWallet = map[ownerH] || { points: 0, hasVip200: false, supportedIdsToday: [], redemptions: [] };
          ownerWallet.points = Number(ownerWallet.points || 0) + refundPts;
          map[ownerH] = ownerWallet;
          saveWalletsByHandleMap(map);
        }
      }
      c.boostPoints = Math.max(0, Number(c.boostPoints || 0) - refundPts);
      c.boostQuota = currentSupports;
      c.boostGoal =
        consumedTurns === 0
          ? `Tiempo 30m cumplido sin consumo · ${refundPts} pts devueltos (republica con tu saldo)`
          : `Tiempo 30m cumplido · ${refundPts} pts devueltos (${consumedTurns} turnos usados)`;
    } else {
      c.boostGoal = "Tiempo 30m cumplido (rotación por saturación · puedes republicar)";
    }

    c.orderFinished = true;
    c.orderCost = 0;
    c.orderQuota = 0;
    changed = true;
  });

  if (changed) {
    saveLocalCreators(localCreators);
    state.creators = state.creators.map((item) => {
      const updated = localCreators.find((lc) => String(lc.id) === String(item.id));
      return updated ? { ...updated, isLocalPreview: true } : item;
    });
    if (totalRefunded > 0) {
      showToast(`⏱ Rotación 30m (+10 fichas): se devolvieron +${totalRefunded} pts no consumidos a tu saldo.`);
    }
  }
  return changed;
}

function renderCreators() {
  settleLocalExpiredOrders();
  const highTraffic = isHighTrafficMode();
  const activeRegular = getActiveRegularQueueCount();
  if (els.queueModeNotice) {
    els.queueModeNotice.className = `queue-mode-notice ${highTraffic ? "is-high-traffic" : ""}`;
    els.queueModeNotice.textContent = highTraffic
      ? `Rotación FIFO activa (${activeRegular} fichas en cola · >10): las 10 más antiguas tienen límite de 30 min (excepto VIP 200 USDT, que permanece fija arriba sin expulsión).`
      : `Cola sin saturación (${activeRegular}/10 fichas activas): permanecen visibles de forma indefinida hasta completar sus objetivos.`;
  }

  const allFiltered = getFilteredCreators();
  const visible = allFiltered.slice(0, state.visibleLimit);
  const supportedIds = new Set(loadWallet().supportedIdsToday);
  const founderVerified = loadFounderSubState().verified;

  els.grid.innerHTML = "";

  if (allFiltered.length === 0) {
    els.emptyState.classList.remove("hidden");
    els.loadMoreWrap.classList.add("hidden");
    return;
  }
  els.emptyState.classList.add("hidden");

  const fragment = document.createDocumentFragment();
  visible.forEach((creator) => {
    const founder = isFounderEntry(creator);
    const vip200 = isVip200Card(creator);
    const qInfo = founder ? null : getQueueInfo(creator);
    const isAmbassador = !founder && (creator.tier === "embajador" || Number(creator.referrals || 0) >= 2);
    const supportsReceived = getEffectiveSupports(creator);
    const remainingQuota = Math.max(0, Number(creator.boostQuota || 0) - supportsReceived);
    const isBoosted = !founder && (remainingQuota > 0 || Number(creator.boostPoints || 0) > 0);
    const isSupported = founder ? founderVerified : supportedIds.has(creator.id);
    const hasVideoId = Boolean(extractYouTubeId(creator.videoUrl || ""));
    let minsLeftBadge = "";
    if (!founder && !vip200 && highTraffic && qInfo?.inActiveWindow && (creator.boostedAt || creator.createdAt)) {
      const elapsedMs = Date.now() - Date.parse(creator.boostedAt || creator.createdAt);
      if (!Number.isNaN(elapsedMs) && elapsedMs < ORDER_MAX_MS) {
        const minsLeft = Math.max(1, Math.ceil((ORDER_MAX_MS - elapsedMs) / 60000));
        minsLeftBadge = `<span class="badge badge-ambassador">⏱ ${minsLeft}m bloque FIFO</span>`;
      }
    }

    const card = document.createElement("article");
    card.className = `creator-card ${
      founder ? "is-founder-pinned" : vip200 ? "is-vip-200" : isBoosted || isAmbassador ? "is-boosted" : ""
    }`;

    if (hasVideoId) {
      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "thumb-btn";
      thumbBtn.setAttribute("aria-label", `Ver video de ${creator.name}`);
      thumbBtn.innerHTML = `
        <img src="${getLightThumbnailUrl(creator.videoUrl)}" alt="Miniatura de ${escapeHtml(creator.name)}" loading="lazy" decoding="async" />
        <span class="play-overlay"><span class="play-icon" aria-hidden="true">▶</span></span>
      `;
      thumbBtn.addEventListener("click", () => openVideoModal(creator));
      card.appendChild(thumbBtn);
    } else {
      const stage = document.createElement("div");
      stage.className = "card-founder-stage";
      stage.innerHTML = `
        <div>
          <span>CANAL FUNDADOR · VERIFICADO POR API</span>
          <strong>${escapeHtml(creator.handle)}</strong>
        </div>
      `;
      card.appendChild(stage);
    }

    const body = document.createElement("div");
    body.className = "card-body";
    body.innerHTML = `
      <div class="card-badges">
        ${founder ? '<span class="badge badge-founder">Fundador · Siempre #1</span>' : ""}
        ${vip200 ? '<span class="badge badge-vip">VIP 200 USDT · Sin Límite</span>' : ""}
        ${!founder && qInfo ? `<span class="badge badge-queue-pos">Cola #${qInfo.pos}</span>` : ""}
        ${remainingQuota > 0 ? `<span class="badge badge-founder">⚡ ${remainingQuota} turnos activos</span>` : isBoosted ? '<span class="badge badge-founder">⚡ Impulsado</span>' : ""}
        ${minsLeftBadge}
        ${isAmbassador ? '<span class="badge badge-ambassador">★ Embajador</span>' : ""}
        <span class="badge">${escapeHtml(creator.category)}</span>
      </div>
      <div class="card-title-row">
        <div>
          <h3>${escapeHtml(creator.name)}</h3>
          <span class="card-handle">${escapeHtml(creator.handle)}</span>
        </div>
        <span class="karma-pill">${founder ? "Prioridad #1" : `${supportsReceived} apoyos`}</span>
      </div>
      ${creator.boostGoal ? `<p class="boost-goal-tag">🎯 ${escapeHtml(creator.boostGoal)}</p>` : ""}
      <p class="card-pitch">${escapeHtml(creator.pitch)}</p>
      <div class="card-actions">
        <button type="button" class="btn ${isSupported ? "btn-supported" : "btn-secondary"} btn-watch">
          ${founder
            ? isSupported
              ? "✓ Suscripción OK (+20)"
              : "✓ Verificar Sub (+20 pts)"
            : isSupported
              ? "✓ Vista verificada"
              : "▶ Ver y Verificar (+4/+6/+4)"}
        </button>
        <a href="${escapeAttr(buildSubscribeUrl(creator.channelUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-channel-sub">
          ${founder ? "Suscribirme ↗" : "Ir al Canal ↗"}
        </a>
      </div>
      <div class="card-utility-row">
        <button type="button" class="link-btn btn-copy-share">🔗 Compartir ficha</button>
        ${creator.openToCollab && !founder ? '<button type="button" class="link-btn btn-collab-msg">🤝 Idea colab</button>' : ""}
        ${isOwnCard(creator) ? '<button type="button" class="link-btn link-btn-danger btn-remove-local">✕ Quitar</button>' : ""}
      </div>
    `;

    body.querySelector(".btn-watch").addEventListener("click", () => {
      if (hasVideoId) {
        openVideoModal(creator);
      } else {
        openJoinModal();
      }
    });

    body.querySelector(".btn-copy-share").addEventListener("click", async () => {
      const shareUrl = buildReferralUrl(creator.handle);
      try {
        await navigator.clipboard.writeText(
          `Mira el canal ${creator.name} (${creator.handle}) en la comunidad gratuita de @JeydedMusic: ${shareUrl}`
        );
        showToast(`✓ Enlace de ${creator.handle} copiado para compartir.`);
      } catch {
        showToast(`Link: ${shareUrl}`);
      }
    });

    const collabBtn = body.querySelector(".btn-collab-msg");
    if (collabBtn) {
      collabBtn.addEventListener("click", async () => {
        const msg = `Hola ${creator.name}, te vi en la comunidad ImpulsaCreadores (@JeydedMusic). Vi tu video y me gustaría proponer una colaboración de ${creator.category}. ¿Te animas?`;
        try {
          await navigator.clipboard.writeText(msg);
          showToast(`✓ Mensaje de colaboración copiado. Pégalo en su último video.`);
        } catch {
          showToast("Abre su canal y déjale un comentario proponiendo colaborar.");
        }
      });
    }

    const removeBtn = body.querySelector(".btn-remove-local");
    if (removeBtn) {
      removeBtn.addEventListener("click", () => removeCreatorCard(creator));
    }

    card.appendChild(body);
    fragment.appendChild(card);
  });

  els.grid.appendChild(fragment);

  const hasMoreManifestPages = Boolean(
    state.manifest &&
      state.manifest.categories?.[state.selectedCategory] &&
      state.manifestChunkPage < state.manifest.categories[state.selectedCategory].pages
  );

  if (allFiltered.length > visible.length || hasMoreManifestPages) {
    els.loadMoreWrap.classList.remove("hidden");
    const totalLabel = state.manifest?.totalCreators || allFiltered.length;
    els.showingCount.textContent = `Mostrando ${visible.length} de ${totalLabel.toLocaleString("es")} canales (carga ligera activada)`;
  } else {
    els.loadMoreWrap.classList.add("hidden");
  }

  if (els.firstMembersPrompt) {
    const onlyFounderPresent = state.creators.length <= 1;
    els.firstMembersPrompt.classList.toggle("hidden", !onlyFounderPresent);
  }
}

function loadYouTubeIframeApi() {
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (state.ytApiPromise) return state.ytApiPromise;

  state.ytApiPromise = new Promise((resolve, reject) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    const timeout = setTimeout(() => {
      reject(new Error("No se pudo cargar YouTube Player API"));
    }, 8000);

    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof prevCallback === "function") prevCallback();
      resolve(window.YT);
    };

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.onerror = () => {
      clearTimeout(timeout);
      reject(new Error("Bloqueado el script de YouTube Player API"));
    };
    document.head.appendChild(tag);
  });

  return state.ytApiPromise;
}

function loadGoogleOAuthScript() {
  if (window.google && window.google.accounts && window.google.accounts.oauth2) {
    return Promise.resolve(window.google.accounts.oauth2);
  }
  return new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client";
    tag.onload = () => resolve(window.google.accounts.oauth2);
    tag.onerror = () => reject(new Error("No se pudo cargar Google Identity Services"));
    document.head.appendChild(tag);
  });
}

async function requestYouTubeOAuthToken() {
  if (state.oauthToken) return state.oauthToken;
  if (!state.googleClientId) {
    throw new Error("Falta configurar googleClientId en creators.json para usar OAuth.");
  }
  const oauth2 = await loadGoogleOAuthScript();
  return new Promise((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: state.googleClientId,
      scope: "https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/userinfo.email",
      callback: (resp) => {
        if (resp && resp.access_token) {
          state.oauthToken = resp.access_token;
          resolve(resp.access_token);
        } else {
          reject(new Error("No se otorgó permiso de lectura en YouTube."));
        }
      },
    });
    client.requestAccessToken();
  });
}

function stopWatchTimer() {
  if (state.watchTimerId) {
    clearInterval(state.watchTimerId);
    state.watchTimerId = null;
  }
  if (state.ytPlayer && typeof state.ytPlayer.destroy === "function") {
    try {
      state.ytPlayer.destroy();
    } catch {
      // Ignorar
    }
    state.ytPlayer = null;
  }
}

function updateRetentionUi(alreadySupported) {
  if (alreadySupported) {
    els.retentionBarFill.style.width = "100%";
    els.retentionTimerText.textContent = "✓ Verificada";
    els.retentionLabel.innerHTML = "✓ Vista de 15s+ ya verificada para este video. Elige otro video para seguir sumando.";
    els.btnMarkSupported.disabled = true;
    els.btnMarkSupported.textContent = `✓ Vista reclamada (+${VIEW_REWARD_PTS} pts)`;
    els.btnMarkSupported.className = "btn btn-supported";
    return;
  }

  const remaining = Math.max(0, WATCH_SECONDS - state.watchElapsed);
  const pct = Math.min(100, Math.round((state.watchElapsed / WATCH_SECONDS) * 100));
  els.retentionBarFill.style.width = `${pct}%`;

  if (remaining === 0) {
    els.retentionTimerText.textContent = "✓ 15s Reales";
    els.retentionLabel.innerHTML = "✓ Reproducción real verificada. Ya puedes reclamar los puntos de Vista.";
    els.btnMarkSupported.disabled = false;
    els.btnMarkSupported.textContent = `⚡ Reclamar Vista (+${VIEW_REWARD_PTS} pts)`;
    els.btnMarkSupported.className = "btn btn-primary";
    return;
  }

  const isExternalActive = Boolean(
    state.externalOpenedAt > 0 &&
      state.activeVideoCreator &&
      String(state.externalCreatorId) === String(state.activeVideoCreator.id)
  );
  const isPlaying =
    (state.ytPlayer &&
      typeof state.ytPlayer.getPlayerState === "function" &&
      state.ytPlayer.getPlayerState() === 1 &&
      !document.hidden) ||
    isExternalActive;

  els.retentionTimerText.textContent = isPlaying ? `▶ ${remaining}s` : `⏸ ${remaining}s`;
  if (isExternalActive) {
    els.retentionLabel.innerHTML = `🎧 Escuchando en tu YouTube conectado: faltan <strong>${remaining}s</strong> para acreditar tu vista`;
  } else {
    els.retentionLabel.innerHTML = isPlaying
      ? `▶ Reproduciendo en vivo: faltan <strong>${remaining}s</strong> para comprobar tu vista`
      : `▶ Dale Play aquí o ábrelo en tu YouTube conectado: faltan <strong>${remaining}s</strong>`;
  }
  els.btnMarkSupported.disabled = true;
  els.btnMarkSupported.textContent = `▶ Reproduce ${remaining}s para Vista (+${VIEW_REWARD_PTS} pts)`;
  els.btnMarkSupported.className = "btn btn-secondary";
}

function ensureWatchLoopRunning(alreadySupported) {
  if (alreadySupported || state.watchTimerId || state.watchElapsed >= WATCH_SECONDS) return;
  state.watchTimerId = setInterval(() => {
    const isExternalActive = Boolean(
      state.externalOpenedAt > 0 &&
        state.activeVideoCreator &&
        String(state.externalCreatorId) === String(state.activeVideoCreator.id)
    );

    if (isExternalActive) {
      const externalSec = Math.floor((Date.now() - state.externalOpenedAt) / 1000);
      if (externalSec > state.watchElapsed) {
        state.watchElapsed = Math.min(WATCH_SECONDS, externalSec);
      }
    } else if (state.ytPlayer && typeof state.ytPlayer.getPlayerState === "function") {
      const playing = state.ytPlayer.getPlayerState() === 1 && !document.hidden;
      if (playing) {
        const mediaNow = Number(state.ytPlayer.getCurrentTime() || 0);
        if (mediaNow > state.lastMediaTime + 0.3) {
          state.watchElapsed += 1;
          state.lastMediaTime = mediaNow;
        }
      }
    }

    updateRetentionUi(false);
    if (state.watchElapsed >= WATCH_SECONDS) {
      clearInterval(state.watchTimerId);
      state.watchTimerId = null;
    }
  }, 1000);
}

async function startVerifiedVideoPlayer(videoId, alreadySupported) {
  stopWatchTimer();
  state.watchElapsed = 0;
  state.lastMediaTime = 0;
  state.externalOpenedAt = 0;
  state.externalCreatorId = "";
  els.ytPlayerMount.innerHTML = "";
  updateRetentionUi(alreadySupported);

  if (!videoId) {
    els.retentionLabel.textContent = "⚠ Este canal no tiene un video válido para verificar reproducción.";
    return;
  }

  ensureWatchLoopRunning(alreadySupported);

  try {
    const YT = await loadYouTubeIframeApi();
    if (!state.activeVideoCreator) return;

    state.ytPlayer = new YT.Player(els.ytPlayerMount, {
      videoId,
      host: "https://www.youtube-nocookie.com",
      playerVars: { autoplay: 0, rel: 0, modestbranding: 1 },
      events: {
        onStateChange: () => updateRetentionUi(alreadySupported),
      },
    });
  } catch {
    els.retentionTimerText.textContent = "YouTube Externo";
    els.retentionLabel.textContent =
      "🎧 Si no reproduce aquí, pulsa 'Abrir en YouTube' con tu cuenta conectada para contar tus 15s afuera.";
  }
}

function openVideoModal(creator) {
  state.activeVideoCreator = creator;
  const videoId = extractYouTubeId(creator.videoUrl);
  const alreadySupported = loadWallet().supportedIdsToday.includes(creator.id);

  els.videoModalTitle.textContent = `${creator.name} (${creator.handle})`;
  els.videoModalSubtitle.textContent = creator.pitch || "";
  els.videoYoutubeLink.href = safeHttpUrl(creator.videoUrl);
  if (els.videoVerifyStatus) els.videoVerifyStatus.classList.add("hidden");

  els.videoModal.classList.remove("hidden");
  startVerifiedVideoPlayer(videoId, alreadySupported);
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("hidden");
  if (modalId === "videoModal") {
    stopWatchTimer();
    els.ytPlayerMount.innerHTML = "";
    state.activeVideoCreator = null;
  }
}

function getFormRedeemCalc() {
  const [unitStr, label] = String(els.fRedeemType?.value || "2|Vistas Reales").split("|");
  const unitCost = Math.max(1, Number(unitStr || 2));
  const requestedPts = Math.max(0, Math.floor(Number(els.fRedeemPoints?.value || 0)));
  const units = Math.floor(requestedPts / unitCost);
  const usedPts = units * unitCost;
  const leftoverPts = requestedPts - usedPts;
  return { unitCost, label, requestedPts, units, usedPts, leftoverPts };
}

function updateFormRedeemPreview() {
  const wallet = loadWallet();
  if (els.formWalletBalance) {
    els.formWalletBalance.textContent = `Saldo: ${wallet.points} pts`;
  }
  if (!els.fRedeemEquivalence) return;

  const { unitCost, label, requestedPts, units, usedPts, leftoverPts } = getFormRedeemCalc();
  const founderBypass = isCurrentUserFounder();

  if (requestedPts === 0) {
    els.fRedeemEquivalence.className = "form-eq-preview";
    els.fRedeemEquivalence.innerHTML =
      "Sin canje inicial (<strong>0 pts</strong>). Puedes subir tu ficha y aplicar puntos después.";
    return;
  }

  if (units === 0) {
    els.fRedeemEquivalence.className = "form-eq-preview is-error";
    els.fRedeemEquivalence.innerHTML =
      `Con <strong>${requestedPts} pts</strong> aún no alcanza para 1 unidad de ${escapeHtml(label)} (cuesta <strong>${unitCost} pts</strong> c/u).`;
    return;
  }

  const insufficient = !founderBypass && usedPts > wallet.points;
  els.fRedeemEquivalence.className = insufficient ? "form-eq-preview is-error" : "form-eq-preview";
  const leftoverNote =
    leftoverPts > 0
      ? ` (se usan <strong>${usedPts} pts</strong> y ${leftoverPts} pt${leftoverPts > 1 ? "s" : ""} sobrante${leftoverPts > 1 ? "s" : ""} queda${leftoverPts > 1 ? "n" : ""} en tu saldo)`
      : ` (${usedPts} pts exactos)`;

  els.fRedeemEquivalence.innerHTML = insufficient
    ? `⚠ <strong>${requestedPts} pts</strong> equivalen a <strong>${units} ${escapeHtml(label)}</strong>, pero tu saldo actual es <strong>${wallet.points} pts</strong>.`
    : `⚡ <strong>${requestedPts} puntos</strong> equivalen a <strong>${units} ${escapeHtml(label)}</strong>${leftoverNote}.`;
}

function openJoinModal() {
  els.submissionResult.classList.add("hidden");
  els.formThumbPreview.classList.add("hidden");
  if (els.founderGateStatus) els.founderGateStatus.classList.add("hidden");
  if (state.referredBy && els.fInvitedBy && !els.fInvitedBy.value) {
    els.fInvitedBy.value = state.referredBy;
  }
  const wallet = loadWallet();
  if (els.fRedeemPoints) {
    const defaultPts = wallet.points >= 20 ? 20 : wallet.points;
    els.fRedeemPoints.value = String(defaultPts);
  }
  updateFounderGateUi();
  updateFormRedeemPreview();
  els.joinModal.classList.remove("hidden");
}

function showRedeemFeedback(message, isError = false) {
  els.redeemFeedback.textContent = message;
  els.redeemFeedback.className = `redeem-feedback ${isError ? "is-error" : ""}`;
  els.redeemFeedback.classList.remove("hidden");
}

async function handleRedeem(cost, rewardLabel, quota = 2) {
  const wallet = loadWallet();
  const founderBypass = isCurrentUserFounder();
  if (!founderBypass && wallet.points < cost) {
    const missing = cost - wallet.points;
    showRedeemFeedback(
      `Te faltan ${missing} pts para canjear "${rewardLabel}". Verifica tu suscripción a @JeydedMusic (+20 pts) o apoya cualquier ficha (+4/+6/+4 pts).`,
      true
    );
    return;
  }

  const activeHandle = state.ytUser?.handle || loadUserHandle();
  const selectedId = els.redeemTargetSelect?.value || "";
  const targetCreator =
    (selectedId && state.creators.find((c) => String(c.id) === String(selectedId))) ||
    state.creators.find((c) => activeHandle && normalizeHandle(c.handle) === normalizeHandle(activeHandle)) ||
    loadLocalCreators()[0];

  if (!targetCreator) {
    showRedeemFeedback(
      `Tienes ${wallet.points} pts verificados, pero primero publica una ficha con "+ Sumar Canal" para asignarle sus ${quota} turnos de "${rewardLabel}".`,
      true
    );
    openJoinModal();
    return;
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    const apiRes = await syncApiAction({
      action: "redeem",
      handle: targetCreator.handle,
      creatorId: targetCreator.id,
      cost,
      quota,
      rewardLabel,
    });
    if (apiRes && !apiRes.ok) {
      if (typeof apiRes?.balance === "number") {
        setWalletBalanceFromServer(apiRes.balance);
        renderWalletAndStats();
      }
      showRedeemFeedback((apiRes && apiRes.error) || "No se pudo completar el canje en el servidor.", true);
      return;
    }
    if (apiRes && apiRes.ok) {
      setWalletBalanceFromServer(apiRes.balance);
    } else if (!founderBypass) {
      wallet.points -= cost;
      wallet.redemptions.push({ date: todayKey(), creatorId: targetCreator.id, cost, rewardLabel, quota });
      saveWallet(wallet);
    }
  } else if (!founderBypass) {
    wallet.points -= cost;
    wallet.redemptions.push({ date: todayKey(), creatorId: targetCreator.id, cost, rewardLabel, quota });
    saveWallet(wallet);
  }

  const localCreators = loadLocalCreators();
  const localIdx = localCreators.findIndex((c) => String(c.id) === String(targetCreator.id));
  if (localIdx !== -1) {
    const supportsNow = getEffectiveSupports(localCreators[localIdx]);
    const prevOrderCost = Number(localCreators[localIdx].orderCost || 0);
    const prevOrderQuota = Number(localCreators[localIdx].orderQuota || 0);
    const prevOrderStart = Number(localCreators[localIdx].orderStartSupports || 0);
    const remOldTurns = Math.max(0, prevOrderQuota - Math.max(0, supportsNow - prevOrderStart));
    const remOldCost = prevOrderQuota > 0 ? Math.round(prevOrderCost * (remOldTurns / prevOrderQuota)) : 0;

    localCreators[localIdx].orderFinished = false;
    if (wallet.hasVip200) localCreators[localIdx].isVip200 = true;
    localCreators[localIdx].boostPoints = Number(localCreators[localIdx].boostPoints || 0) + cost;
    localCreators[localIdx].boostQuota = Math.max(Number(localCreators[localIdx].boostQuota || 0), supportsNow) + quota;
    localCreators[localIdx].orderCost = remOldCost + cost;
    localCreators[localIdx].orderQuota = remOldTurns + quota;
    localCreators[localIdx].orderStartSupports = supportsNow;
    localCreators[localIdx].boostGoal = rewardLabel;
    localCreators[localIdx].boostedAt = new Date().toISOString();
    saveLocalCreators(localCreators);
  }

  const idx = state.creators.findIndex((c) => String(c.id) === String(targetCreator.id));
  if (idx !== -1) {
    const supportsNow = getEffectiveSupports(state.creators[idx]);
    const prevOrderCost = Number(state.creators[idx].orderCost || 0);
    const prevOrderQuota = Number(state.creators[idx].orderQuota || 0);
    const prevOrderStart = Number(state.creators[idx].orderStartSupports || 0);
    const remOldTurns = Math.max(0, prevOrderQuota - Math.max(0, supportsNow - prevOrderStart));
    const remOldCost = prevOrderQuota > 0 ? Math.round(prevOrderCost * (remOldTurns / prevOrderQuota)) : 0;

    state.creators[idx].orderFinished = false;
    if (wallet.hasVip200) state.creators[idx].isVip200 = true;
    state.creators[idx].boostPoints = Number(state.creators[idx].boostPoints || 0) + cost;
    state.creators[idx].boostQuota = Math.max(Number(state.creators[idx].boostQuota || 0), supportsNow) + quota;
    state.creators[idx].orderCost = remOldCost + cost;
    state.creators[idx].orderQuota = remOldTurns + quota;
    state.creators[idx].orderStartSupports = supportsNow;
    state.creators[idx].boostGoal = rewardLabel;
    state.creators[idx].boostedAt = new Date().toISOString();
  }

  renderWalletAndStats();
  renderCreators();
  renderMyChannelPanel();
  const qInfo = getQueueInfo(state.creators[idx] || targetCreator);
  const posText = qInfo.isVip
    ? `Posición #${qInfo.pos} VIP (sin límite de 30m)`
    : qInfo.inActiveWindow
      ? `Posición #${qInfo.pos} en cola`
      : `Posición #${qInfo.pos} en espera (rotación por bloques de 10)`;
  showRedeemFeedback(
    `✓ ¡Canje activado! "${rewardLabel}" (-${cost} pts) dio +${quota} turnos a "${targetCreator.name}". ${posText}.`
  );
}

function buildReferralUrl(handle) {
  const clean = handle.trim().replace(/^@+/, "");
  const base = `${window.location.origin}${window.location.pathname}`;
  return clean ? `${base}?ref=@${encodeURIComponent(clean)}` : window.location.href;
}

async function ytDirectGet(path, accessToken) {
  const res = await fetch(`https://www.googleapis.com/youtube/v3/${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Error consultando YouTube Data API");
  }
  return data;
}

async function verifyFounderSubDirectOAuth(accessToken) {
  let founderId = state.founder?.channelId || "";
  if (!founderId) {
    const chData = await ytDirectGet(
      `channels?part=id&forHandle=${encodeURIComponent(state.founder?.handle || "@JeydedMusic")}`,
      accessToken
    );
    founderId = chData.items?.[0]?.id || "";
  }
  if (!founderId) {
    return { ok: false, error: "No se pudo localizar el canal fundador en YouTube." };
  }

  const subData = await ytDirectGet(
    `subscriptions?part=snippet&mine=true&forChannelId=${encodeURIComponent(founderId)}`,
    accessToken
  );
  if (!subData.items || subData.items.length === 0) {
    return {
      ok: false,
      error: `Tu cuenta (${state.ytUser?.handle || "YouTube"}) aún no está suscrita a @JeydedMusic. Suscríbete en YouTube y vuelve a verificar.`,
    };
  }

  const prev = loadFounderSubState();
  const alreadyClaimed = Boolean(prev.verified);
  return {
    ok: true,
    verified: true,
    alreadyClaimed,
    points: alreadyClaimed ? 0 : Number(state.founder?.rewardPoints || 20),
    method: "YouTube OAuth Directo",
  };
}

async function verifyVideoActionsDirectOAuth({ accessToken, videoId, checkComment, checkLike }) {
  const wallet = loadWallet();
  let awarded = 0;
  const verifiedActions = [];
  const errors = [];

  if (checkComment) {
    const claimKey = `COMMENT:${videoId}`;
    if (wallet.supportedIdsToday.includes(claimKey)) {
      errors.push("Ya reclamaste el comentario de este video.");
    } else {
      try {
        const data = await ytDirectGet(
          `commentThreads?part=snippet&videoId=${encodeURIComponent(videoId)}&maxResults=100&order=time`,
          accessToken
        );
        const myId = state.ytUser?.id || "";
        let foundValid = false;
        let tooShort = false;
        for (const item of data.items || []) {
          const top = item?.snippet?.topLevelComment?.snippet;
          if (!top) continue;
          if (myId && top.authorChannelId?.value === myId) {
            const text = String(top.textOriginal || top.textDisplay || "").trim();
            if (text.split(/\s+/).length >= 3) {
              foundValid = true;
              break;
            } else {
              tooShort = true;
            }
          }
        }
        if (foundValid) {
          wallet.supportedIdsToday.push(claimKey);
          awarded += 6;
          verifiedActions.push("Comentario (+6 pts)");
        } else if (tooShort) {
          errors.push("Tu comentario es muy corto; escribe al menos 3 palabras.");
        } else {
          errors.push("Todavía no aparece tu comentario en este video.");
        }
      } catch (err) {
        errors.push(err.message || "No se pudo consultar comentarios.");
      }
    }
  }

  if (checkLike) {
    const claimKey = `LIKE:${videoId}`;
    if (wallet.supportedIdsToday.includes(claimKey)) {
      errors.push("Ya reclamaste el Like de este video.");
    } else {
      try {
        const data = await ytDirectGet(`videos/getRating?id=${encodeURIComponent(videoId)}`, accessToken);
        const rating = data.items?.[0]?.rating;
        if (rating === "like") {
          wallet.supportedIdsToday.push(claimKey);
          awarded += 4;
          verifiedActions.push("Like (+4 pts)");
        } else {
          errors.push("Aún no diste Like a este video con tu cuenta conectada.");
        }
      } catch (err) {
        errors.push(err.message || "No se pudo comprobar tu Like.");
      }
    }
  }

  if (awarded > 0) {
    saveWallet(wallet);
  }

  return {
    ok: awarded > 0,
    points: awarded,
    verifiedActions,
    error: errors.join(" "),
  };
}

async function runFounderSubscriptionCheck(useOAuth = false) {
  const shouldUseOAuth = useOAuth || Boolean(state.oauthToken);
  const rawHandle = String(els.gateUserHandle.value || state.ytUser?.handle || "").trim();
  const formattedHandle = formatHandle(rawHandle);
  if (!shouldUseOAuth && !formattedHandle) {
    showBoxStatus(els.founderGateStatus, "Conéctate con YouTube o escribe tu @usuario para comprobar tu suscripción.", true);
    return;
  }

  let accessToken = state.oauthToken || "";
  if (shouldUseOAuth && !accessToken) {
    accessToken = (await connectYouTubeAccount()) || "";
    if (!accessToken) {
      showBoxStatus(
        els.founderGateStatus,
        state.googleClientId
          ? "No se completó el inicio de sesión con YouTube."
          : "Configura googleClientId en creators.json para iniciar sesión con YouTube.",
        true
      );
      return;
    }
  }

  const effectiveHandle = formatHandle(state.ytUser?.handle || formattedHandle);
  if (effectiveHandle) saveUserHandle(effectiveHandle);

  els.btnVerifyFounderSub.disabled = true;
  if (els.btnVerifyFounderOAuth) els.btnVerifyFounderOAuth.disabled = true;
  els.btnVerifyFounderSub.textContent = "Consultando YouTube API...";

  let res = null;
  if (state.creatorsApiUrl && state.apiAvailable) {
    res = await syncApiAction({
      action: "verify_founder_sub",
      handle: effectiveHandle,
      accessToken,
    });
  }

  // Respaldo directo contra la API oficial de YouTube si el usuario ya inició sesión con OAuth
  if (!res && accessToken) {
    try {
      res = await verifyFounderSubDirectOAuth(accessToken);
    } catch (err) {
      res = { ok: false, error: err.message || "Error consultando YouTube Data API." };
    }
  }

  els.btnVerifyFounderSub.disabled = false;
  if (els.btnVerifyFounderOAuth) els.btnVerifyFounderOAuth.disabled = false;
  els.btnVerifyFounderSub.textContent = "Verificar por @usuario";

  if (!res) {
    showBoxStatus(
      els.founderGateStatus,
      "Pulsa '🔐 Conectar YouTube y Verificar (+20 pts)' arriba para comprobar tu suscripción directamente con Google.",
      true
    );
    return;
  }

  if (!res.ok) {
    showBoxStatus(els.founderGateStatus, res.error || "No se detectó la suscripción a @JeydedMusic.", true);
    return;
  }

  saveFounderSubState({ verified: true, handle: effectiveHandle || formattedHandle, method: res.method || "YouTube API" });
  updateFounderGateUi();
  if (Number(res.points || 0) > 0 || typeof res.balance === "number") {
    creditVerifiedPoints("founder-main", Number(res.points || 0), false, res.balance);
  }
  renderFounderSupportState();
  renderCreators();
  renderMyChannelPanel();
  showBoxStatus(
    els.founderGateStatus,
    res.alreadyClaimed
      ? "✓ Suscripción verificada previamente. Ya puedes publicar tu ficha."
      : `✓ ¡Suscripción verificada en YouTube (${res.method})! Ganaste +${res.points} pts y desbloqueaste el registro.`
  );
}

async function runVideoActionVerification({ checkComment, checkLike }) {
  if (!state.activeVideoCreator) return;
  const videoId = extractYouTubeId(state.activeVideoCreator.videoUrl);
  const rawHandle = String(els.verifyActionHandle.value || state.ytUser?.handle || loadUserHandle() || "").trim();
  const handle = formatHandle(rawHandle);

  if (!handle && !state.oauthToken) {
    showBoxStatus(els.videoVerifyStatus, "Conéctate con YouTube arriba para comprobar tu comentario o like.", true);
    return;
  }

  let accessToken = state.oauthToken || "";
  if ((checkLike || !state.apiAvailable) && !accessToken) {
    accessToken = (await connectYouTubeAccount()) || "";
    if (!accessToken) {
      showBoxStatus(
        els.videoVerifyStatus,
        "Inicia sesión con YouTube ('🔐 Conectar YouTube') para comprobar tus acciones en tiempo real.",
        true
      );
      return;
    }
  }

  if (handle) saveUserHandle(handle);

  showBoxStatus(els.videoVerifyStatus, "🔍 Comprobando en la API oficial de YouTube...");
  let res = null;
  if (state.creatorsApiUrl && state.apiAvailable) {
    res = await syncApiAction({
      action: "verify_video_actions",
      videoId,
      creatorId: state.activeVideoCreator.id,
      handle: state.ytUser?.handle || handle,
      checkComment,
      checkLike,
      accessToken,
    });
  }

  if (!res && accessToken) {
    res = await verifyVideoActionsDirectOAuth({ accessToken, videoId, checkComment, checkLike });
  }

  if (!res) {
    showBoxStatus(els.videoVerifyStatus, "Conéctate con YouTube ('🔐 Conectar YouTube') para comprobar esta acción.", true);
    return;
  }

  if (res.ok && Number(res.points || 0) > 0) {
    creditVerifiedPoints(state.activeVideoCreator.id, Number(res.points), false, res.balance);
    showBoxStatus(
      els.videoVerifyStatus,
      `✓ ¡Verificado en YouTube! ${res.verifiedActions.join(", ")} acreditado a tu saldo.`
    );
  } else {
    showBoxStatus(els.videoVerifyStatus, res.error || "No se encontró la acción en YouTube.", true);
  }
}

function bindEvents() {
  if (els.btnDismissRef) {
    els.btnDismissRef.addEventListener("click", () => {
      els.referralBanner.classList.add("hidden");
    });
  }

  if (els.btnYouTubeLogin) {
    els.btnYouTubeLogin.addEventListener("click", connectYouTubeAccount);
  }
  if (els.btnHeroYouTubeLogin) {
    els.btnHeroYouTubeLogin.addEventListener("click", connectYouTubeAccount);
  }
  if (els.btnYouTubeLogout) {
    els.btnYouTubeLogout.addEventListener("click", disconnectYouTubeAccount);
  }

  if (els.btnVerifyFounderSub) {
    els.btnVerifyFounderSub.addEventListener("click", () => runFounderSubscriptionCheck(false));
  }
  if (els.btnVerifyFounderOAuth) {
    els.btnVerifyFounderOAuth.addEventListener("click", () => runFounderSubscriptionCheck(true));
  }

  if (els.videoYoutubeLink) {
    els.videoYoutubeLink.addEventListener("click", (e) => {
      if (!state.activeVideoCreator) return;
      const connected = Boolean(state.oauthToken || state.ytUser?.handle || loadUserHandle());
      if (!connected) {
        e.preventDefault();
        showBoxStatus(
          els.videoVerifyStatus,
          "Conecta primero tu cuenta de YouTube ('🔐 Conectar YouTube') para contar los segundos aunque escuches el video afuera.",
          true
        );
        connectYouTubeAccount();
        return;
      }
      state.externalOpenedAt = Date.now();
      state.externalCreatorId = state.activeVideoCreator.id;
      ensureWatchLoopRunning(loadWallet().supportedIdsToday.includes(state.activeVideoCreator.id));
      updateRetentionUi(loadWallet().supportedIdsToday.includes(state.activeVideoCreator.id));
    });
  }

  if (els.btnVerifyComment) {
    els.btnVerifyComment.addEventListener("click", () => runVideoActionVerification({ checkComment: true, checkLike: false }));
  }
  if (els.btnVerifyLike) {
    els.btnVerifyLike.addEventListener("click", () => runVideoActionVerification({ checkComment: false, checkLike: true }));
  }

  if (els.fVideoUrl) {
    els.fVideoUrl.addEventListener("input", () => {
      const val = els.fVideoUrl.value.trim();
      const id = extractYouTubeId(val);
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
        els.formThumbImg.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
        els.formThumbPreview.classList.remove("hidden");
        if (els.formVideoError) els.formVideoError.classList.add("hidden");
      } else {
        els.formThumbPreview.classList.add("hidden");
        if (els.formVideoError) {
          els.formVideoError.classList.toggle("hidden", val.length < 8);
        }
      }
    });
  }

  if (els.btnPanelAddCard) {
    els.btnPanelAddCard.addEventListener("click", openJoinModal);
  }

  if (els.btnCopyMyRefLink) {
    els.btnCopyMyRefLink.addEventListener("click", async () => {
      const activeHandle = state.ytUser?.handle || loadUserHandle() || "@JeydedMusic";
      const url = buildReferralUrl(activeHandle);
      try {
        await navigator.clipboard.writeText(
          `Súmate gratis a ImpulsaCreadores para crecer en YouTube con apoyo real: ${url}`
        );
        showToast("✓ Tu enlace personal de invitación fue copiado.");
      } catch {
        showToast(`Link: ${url}`);
      }
    });
  }

  document.querySelectorAll(".btn-redeem").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cost = Number(btn.getAttribute("data-cost") || 0);
      const quota = Number(btn.getAttribute("data-quota") || 2);
      const reward = btn.getAttribute("data-reward") || "Impulso";
      handleRedeem(cost, reward, quota);
    });
  });

  if (els.customRedeemType) {
    els.customRedeemType.addEventListener("change", updateCustomRedeemPreview);
  }
  if (els.customRedeemQty) {
    els.customRedeemQty.addEventListener("input", updateCustomRedeemPreview);
  }
  if (els.customRedeemForm) {
    els.customRedeemForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { label, qty, totalCost } = getCustomRedeemCalc();
      handleRedeem(totalCost, `${qty} ${label}`, qty);
    });
  }

  let searchTimer = null;
  els.searchInput.addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = e.target.value;
      state.visibleLimit = PAGE_SIZE;
      renderCreators();
    }, 180);
  });

  if (els.fHandle) {
    els.fHandle.addEventListener("input", () => {
      updateFounderGateUi();
      updateFormRedeemPreview();
    });
  }
  if (els.gateUserHandle) {
    els.gateUserHandle.addEventListener("input", () => {
      updateFounderGateUi();
      updateFormRedeemPreview();
    });
  }
  if (els.fRedeemType) {
    els.fRedeemType.addEventListener("change", updateFormRedeemPreview);
  }
  if (els.fRedeemPoints) {
    els.fRedeemPoints.addEventListener("input", updateFormRedeemPreview);
  }
  document.querySelectorAll(".btn-chip-pts").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (!els.fRedeemPoints) return;
      const val = chip.getAttribute("data-pts");
      els.fRedeemPoints.value = val === "all" ? String(loadWallet().points) : String(val || "0");
      updateFormRedeemPreview();
    });
  });

  els.btnLoadMore.addEventListener("click", async () => {
    state.visibleLimit += PAGE_SIZE;
    if (state.manifest) {
      const catMeta = state.manifest.categories?.[state.selectedCategory];
      if (catMeta && state.manifestChunkPage < catMeta.pages) {
        state.manifestChunkPage += 1;
        const nextChunk = await loadShardChunk(state.selectedCategory, state.manifestChunkPage);
        state.creators.push(...nextChunk);
      }
    }
    renderCreators();
  });

  els.btnResetFilters.addEventListener("click", () => {
    state.selectedCategory = "Todos";
    state.search = "";
    state.visibleLimit = PAGE_SIZE;
    els.searchInput.value = "";
    renderCategories();
    renderCreators();
  });

  els.btnMarkSupported.addEventListener("click", async () => {
    if (!state.activeVideoCreator || els.btnMarkSupported.disabled || state.watchElapsed < WATCH_SECONDS) return;
    const videoId = extractYouTubeId(state.activeVideoCreator.videoUrl);
    const activeHandle = state.ytUser?.handle || loadUserHandle();

    if (state.creatorsApiUrl && (activeHandle || state.oauthToken)) {
      els.btnMarkSupported.disabled = true;
      els.btnMarkSupported.textContent = "Guardando vista...";
      const res = await syncApiAction({
        action: "verify_view",
        videoId,
        creatorId: state.activeVideoCreator.id,
        handle: activeHandle,
        accessToken: state.oauthToken || "",
      });
      if (res && res.ok) {
        creditVerifiedPoints(state.activeVideoCreator.id, Number(res.points || VIEW_REWARD_PTS), true, res.balance);
        updateRetentionUi(true);
        showToast(`✓ Vista real de 15s guardada en el servidor (+${res.points || VIEW_REWARD_PTS} pts).`);
      } else {
        if (typeof res?.balance === "number") {
          setWalletBalanceFromServer(res.balance);
          renderWalletAndStats();
        }
        updateRetentionUi(Boolean(res?.alreadyClaimed));
        showToast((res && res.error) || "No se pudo registrar la vista.");
      }
      return;
    }

    creditVerifiedPoints(state.activeVideoCreator.id, VIEW_REWARD_PTS, true);
    updateRetentionUi(true);
    showToast(`✓ Vista real de 15s verificada (+${VIEW_REWARD_PTS} pts).`);
  });

  document.getElementById("btnOpenJoinModal").addEventListener("click", openJoinModal);
  if (els.btnHeroJoin) {
    els.btnHeroJoin.addEventListener("click", openJoinModal);
  }
  if (els.btnFirstMemberJoin) {
    els.btnFirstMemberJoin.addEventListener("click", openJoinModal);
  }

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal("videoModal");
      closeModal("joinModal");
      closeModal("paymentModal");
    }
  });

  els.joinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(els.joinForm);
    const rawHandle = String(formData.get("handle") || "").trim();
    const handle = formatHandle(rawHandle);
    const isFounderSubmission =
      Boolean(state.founder?.handle) &&
      normalizeHandle(handle) === normalizeHandle(state.founder.handle);

    const subState = loadFounderSubState();
    if (!subState.verified && !isFounderSubmission && !isCurrentUserFounder()) {
      updateFounderGateUi();
      showToast("Debes verificar primero tu suscripción a @JeydedMusic en la API de YouTube.");
      return;
    }

    const videoUrlVal = String(formData.get("videoUrl") || "").trim();
    const videoIdCheck = extractYouTubeId(videoUrlVal);
    if (!videoIdCheck || !/^[a-zA-Z0-9_-]{11}$/.test(videoIdCheck)) {
      if (els.formVideoError) els.formVideoError.classList.remove("hidden");
      showToast("Pega el enlace de un video específico de YouTube (11 caracteres de ID).");
      return;
    }
    if (els.formVideoError) els.formVideoError.classList.add("hidden");

    saveUserHandle(handle);

    const wallet = loadWallet();
    const founderBypass = isFounderSubmission || isCurrentUserFounder();
    const { unitCost, label, requestedPts, units, usedPts } = getFormRedeemCalc();

    if (requestedPts > 0 && units === 0) {
      updateFormRedeemPreview();
      showToast(`Necesitas al menos ${unitCost} pts para canjear 1 unidad de ${label}.`);
      return;
    }
    if (!founderBypass && usedPts > wallet.points) {
      updateFormRedeemPreview();
      showToast(`Saldo insuficiente: tienes ${wallet.points} pts y seleccionaste ${usedPts} pts.`);
      return;
    }

    const boostLabel = usedPts > 0 && units > 0
      ? `${units} ${label}`
      : isFounderSubmission
        ? "Prioridad Fija del Canal Fundador"
        : "Vistas, Likes, Comentarios y Suscriptores";

    const newEntry = {
      id: isFounderSubmission ? `founder-${Date.now()}` : `creator-${Date.now()}`,
      name: String(formData.get("name") || "").trim(),
      handle,
      category: String(formData.get("category") || "Música y Producción"),
      channelUrl: String(formData.get("channelUrl") || "").trim(),
      videoUrl: String(formData.get("videoUrl") || "").trim(),
      boostGoal: boostLabel,
      pitch: String(formData.get("pitch") || "").trim(),
      invitedBy: String(formData.get("invitedBy") || "").trim(),
      openToCollab: Boolean(formData.get("openToCollab")),
      founderSubConfirmed: true,
      tier: isFounderSubmission ? "founder" : "activo",
      isFounder: isFounderSubmission,
      referrals: 0,
      karma: 1,
      effortPoints: wallet.points,
      boostPoints: isFounderSubmission ? 999999 : usedPts,
      boostQuota: units,
      orderCost: usedPts,
      orderQuota: units,
      orderStartSupports: 0,
      orderFinished: false,
      isVip200: Boolean(wallet.hasVip200),
      createdAt: new Date().toISOString(),
      boostedAt: isFounderSubmission || usedPts > 0 ? new Date().toISOString() : "",
      supportsReceived: 0,
    };

    els.btnSubmitChannel.disabled = true;
    els.btnSubmitChannel.textContent = "Verificando y publicando...";
    const apiResult = await syncApiAction({
      action: "submit_creator",
      creator: newEntry,
      accessToken: state.oauthToken || "",
      redeem: usedPts > 0 && units > 0 ? { cost: usedPts, quota: units, rewardLabel: boostLabel } : null,
    });
    updateFounderGateUi();

    if (state.creatorsApiUrl && state.apiAvailable && (!apiResult || !apiResult.ok)) {
      showBoxStatus(
        els.founderGateStatus,
        (apiResult && apiResult.error) || "El servidor no confirmó la verificación de suscripción.",
        true
      );
      return;
    }

    if (apiResult && apiResult.id) {
      newEntry.id = apiResult.id;
    }

    if (apiResult && typeof apiResult.balance === "number") {
      setWalletBalanceFromServer(apiResult.balance);
    } else if (!founderBypass && usedPts > 0) {
      const updatedWallet = loadWallet();
      updatedWallet.points = Math.max(0, updatedWallet.points - usedPts);
      updatedWallet.redemptions.push({
        date: todayKey(),
        creatorId: newEntry.id,
        cost: usedPts,
        rewardLabel: boostLabel,
        quota: units,
      });
      saveWallet(updatedWallet, handle);
    }

    // Reemplaza solo si subió exactamente el mismo video, permitiendo múltiples fichas activas
    const normVideo = String(newEntry.videoUrl).trim().toLowerCase();
    state.creators = state.creators.filter(
      (c) => !(normalizeHandle(c.handle) === normalizeHandle(handle) && String(c.videoUrl || "").trim().toLowerCase() === normVideo)
    );

    addLocalCreator(newEntry);
    state.creators.unshift({ ...newEntry, isLocalPreview: true });
    state.lastSubmittedHandle = handle;

    // Registrar conversión de referido para el socio si aplica
    if (newEntry.invitedBy) {
      recordLocalAffiliateRegistration(newEntry.invitedBy);
    }

    renderWalletAndStats();
    renderCategories();
    renderCreators();
    renderMyChannelPanel();
    renderAffiliateSection();

    const qInfo = getQueueInfo(newEntry);
    const queueMsg = isFounderSubmission
      ? "Prioridad fija #1."
      : qInfo.isVip
        ? `Posición en cola: #${qInfo.pos} VIP (arriba sin límite de 30 min).`
        : qInfo.inActiveWindow
          ? `Posición en cola: #${qInfo.pos} de ${qInfo.total} (visible en el bloque activo).`
          : `Posición en espera: #${qInfo.pos} de ${qInfo.total} (entrará al rotar el bloque de 10).`;

    els.submissionStatusText.textContent =
      usedPts > 0
        ? `✓ ¡Ficha activa con ${units} ${label} (-${usedPts} pts)! ${queueMsg}`
        : `✓ ¡Ficha publicada! ${queueMsg}`;

    if (state.submitFormUrl) {
      els.btnExternalSubmit.href = safeHttpUrl(state.submitFormUrl);
      els.btnExternalSubmit.classList.remove("hidden");
    }
    els.submissionResult.classList.remove("hidden");
    els.formThumbPreview.classList.add("hidden");
    els.joinForm.reset();
    updateFounderGateUi();
    updateFormRedeemPreview();
  });

  if (els.btnShareOwnCard) {
    els.btnShareOwnCard.addEventListener("click", async () => {
      const link = buildReferralUrl(state.lastSubmittedHandle || "@JeydedMusic");
      try {
        await navigator.clipboard.writeText(
          `Acabo de publicar mi canal en ImpulsaCreadores (100% gratis, apoyo verificado en YouTube). Súmate aquí: ${link}`
        );
        showToast("✓ Tu enlace personal fue copiado al portapapeles.");
      } catch {
        showToast(`Comparte este enlace: ${link}`);
      }
    });
  }

  els.btnGenerateRefLink.addEventListener("click", async () => {
    const link = buildReferralUrl(els.myHandleInput.value);
    const inviteMsg = `Estoy usando ImpulsaCreadores (100% gratis y con verificación real en YouTube) para crecer entre creadores. Entra con mi link: ${link}`;

    els.generatedLinkPreview.textContent = link;
    els.generatedLinkPreview.classList.remove("hidden");

    try {
      await navigator.clipboard.writeText(inviteMsg);
      els.copyFeedback.textContent = "✓ Invitación copiada al portapapeles.";
    } catch {
      els.copyFeedback.textContent = "Copia tu enlace de arriba.";
    }
  });

  document.querySelectorAll(".btn-pay-pack").forEach((btn) => {
    btn.addEventListener("click", () => {
      openPaymentModal({
        id: btn.getAttribute("data-pack-id") || "pack-20",
        usdt: Number(btn.getAttribute("data-usdt") || 20),
        points: Number(btn.getAttribute("data-pts") || 500),
        subsEq: Number(btn.getAttribute("data-subs") || 50),
        vip: btn.getAttribute("data-vip") === "true",
      });
    });
  });

  if (els.tabPayBep20) {
    els.tabPayBep20.addEventListener("click", () => setPaymentMethod("BEP20"));
  }
  if (els.tabPayBinance) {
    els.tabPayBinance.addEventListener("click", () => setPaymentMethod("BINANCE_PAY"));
  }
  if (els.btnCopyPayWallet) {
    els.btnCopyPayWallet.addEventListener("click", async () => {
      const addr = state.paymentConfig?.bep20Wallet || DEFAULT_BEP20_WALLET;
      try {
        await navigator.clipboard.writeText(addr);
        showToast("✓ Billetera USDT BEP-20 copiada.");
      } catch {
        showToast(addr);
      }
    });
  }
  if (els.btnCopyPayOrder) {
    els.btnCopyPayOrder.addEventListener("click", async () => {
      const orderId = state.activePaymentOrder?.orderId || "";
      try {
        await navigator.clipboard.writeText(orderId);
        showToast(`✓ Código de orden ${orderId} copiado.`);
      } catch {
        showToast(orderId);
      }
    });
  }
  if (els.btnCheckWebhook) {
    els.btnCheckWebhook.addEventListener("click", checkPaymentWebhook);
  }
  if (els.paymentVerifyForm) {
    els.paymentVerifyForm.addEventListener("submit", handlePaymentSubmit);
  }

  if (els.affJoinForm) {
    els.affJoinForm.addEventListener("submit", handleAffiliateJoin);
  }
  if (els.btnCopyAffLink) {
    els.btnCopyAffLink.addEventListener("click", async () => {
      const url = els.affUniqueLink?.textContent || "";
      try {
        await navigator.clipboard.writeText(url);
        showToast("✓ Tu enlace único de socio fue copiado.");
      } catch {
        showToast(url);
      }
    });
  }
  if (els.btnCopyAffScript) {
    els.btnCopyAffScript.addEventListener("click", async () => {
      const scriptText = els.affScriptPreview?.textContent || "";
      try {
        await navigator.clipboard.writeText(scriptText);
        showToast("✓ Guion de redes sociales copiado.");
      } catch {
        showToast("Copia el guion directamente del cuadro.");
      }
    });
  }
  if (els.affBinanceForm) {
    els.affBinanceForm.addEventListener("submit", handleSaveAffiliateBinance);
  }
  if (els.btnAffRequestPayout) {
    els.btnAffRequestPayout.addEventListener("click", handleRequestAffiliatePayout);
  }
  if (els.btnAdminSaveCap) {
    els.btnAdminSaveCap.addEventListener("click", handleAdminSaveCap);
  }
  if (els.btnAdminRefresh) {
    els.btnAdminRefresh.addEventListener("click", refreshAdminFromServer);
  }
}

/* ==================== PASARELA DE PAGO USDT BEP-20 / BINANCE PAY ==================== */

function loadLocalPayments() {
  try {
    const raw = localStorage.getItem(PAYMENTS_LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalPayments(list) {
  try {
    localStorage.setItem(PAYMENTS_LOCAL_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // Ignorar
  }
}

function setPaymentMethod(method) {
  state.paymentMethod = method;
  if (els.tabPayBep20) els.tabPayBep20.classList.toggle("active", method === "BEP20");
  if (els.tabPayBinance) els.tabPayBinance.classList.toggle("active", method === "BINANCE_PAY");
  if (els.payBep20Info) els.payBep20Info.classList.toggle("hidden", method !== "BEP20");
  if (els.payBinanceInfo) els.payBinanceInfo.classList.toggle("hidden", method !== "BINANCE_PAY");
}

function openPaymentModal(pack) {
  const walletAddr = state.paymentConfig?.bep20Wallet || DEFAULT_BEP20_WALLET;
  const orderId = `ORD-${pack.usdt}-${Date.now().toString().slice(-6)}`;
  state.activePaymentOrder = {
    orderId,
    packId: pack.id,
    usdt: pack.usdt,
    points: pack.points,
    subsEq: pack.subsEq,
    vip: Boolean(pack.vip),
    status: "pending",
  };

  if (els.payPackLabel) {
    els.payPackLabel.textContent = `${pack.usdt} USDT → ${pack.points.toLocaleString("es")} puntos${pack.vip ? " (VIP)" : ""}`;
  }
  if (els.payOrderId) els.payOrderId.textContent = orderId;
  if (els.payOrderNote) els.payOrderNote.textContent = orderId;
  if (els.payExactAmount) els.payExactAmount.textContent = `${pack.usdt} USDT`;
  if (els.payExactAmountBinance) els.payExactAmountBinance.textContent = `${pack.usdt} USDT`;
  if (els.payWalletAddress) els.payWalletAddress.textContent = walletAddr;
  if (els.payTxInput) els.payTxInput.value = "";
  if (els.payFeedback) els.payFeedback.classList.add("hidden");
  if (els.payStatusBadge) {
    els.payStatusBadge.textContent = "⏳ Esperando pago";
    els.payStatusBadge.className = "pay-status-badge";
  }

  const viewsEq = Math.floor(pack.points / 2);
  const likesEq = Math.floor(pack.points / 3);
  const commentsEq = Math.floor(pack.points / 5);
  const permanencyRule = pack.vip
    ? "Privilegio VIP (200 USDT): exento del límite de 30 minutos y rotación; permanece prioritario arriba hasta completar sus 5.000 pts."
    : "Regla de cola: con ≤10 fichas activas permanece indefinida. Con >10 fichas entra en ventana FIFO de 30 min (solo se descuentan puntos consumidos; si consume 0 pts se retira y conservas tu saldo).";

  if (els.payBreakdownBox) {
    els.payBreakdownBox.innerHTML = `
      <div><strong>Desglose de ${pack.points.toLocaleString("es")} puntos:</strong></div>
      <div>• Suscriptores (10 pts c/u): hasta <strong>${pack.subsEq.toLocaleString("es")} suscriptores</strong></div>
      <div>• Comentarios (5 pts c/u): hasta <strong>${commentsEq.toLocaleString("es")} comentarios</strong></div>
      <div>• Likes (3 pts c/u): hasta <strong>${likesEq.toLocaleString("es")} likes</strong> · Vistas (2 pts c/u): hasta <strong>${viewsEq.toLocaleString("es")} vistas</strong></div>
      <div style="margin-top:0.25rem;color:var(--text);">${permanencyRule}</div>
    `;
  }

  setPaymentMethod("BEP20");
  if (els.paymentModal) els.paymentModal.classList.remove("hidden");
}

function finalizeApprovedPayment(order, txHash, method, serverRes = null) {
  const activeHandle = state.ytUser?.handle || loadUserHandle() || formatHandle(els.gateUserHandle?.value) || "@creador";
  const wallet = loadWallet();
  if (typeof serverRes?.balance === "number") {
    wallet.points = Math.max(0, serverRes.balance);
  } else {
    wallet.points += Number(order.points || 0);
  }
  if (order.vip) {
    wallet.hasVip200 = true;
  }
  saveWallet(wallet, activeHandle);

  const payments = loadLocalPayments();
  if (!payments.some((p) => p.txHash === txHash || p.orderId === order.orderId)) {
    payments.unshift({
      date: new Date().toISOString(),
      orderId: order.orderId,
      handle: activeHandle,
      usdt: order.usdt,
      points: order.points,
      method,
      txHash,
      referredBy: state.referredBy || "",
      status: "Pago aprobado",
    });
    saveLocalPayments(payments);
  }

  if (state.referredBy && !serverRes) {
    recordLocalAffiliatePayment(state.referredBy, order.usdt);
  }

  if (els.payStatusBadge) {
    els.payStatusBadge.textContent = "✓ Pago aprobado";
    els.payStatusBadge.className = "pay-status-badge is-approved";
  }
  showBoxStatus(
    els.payFeedback,
    `✓ Pago aprobado. Se acreditaron +${order.points.toLocaleString("es")} puntos a ${activeHandle}${order.vip ? " (Nivel VIP 200 USDT activado)" : ""}.`
  );
  renderWalletAndStats();
  renderMyChannelPanel();
  renderAffiliateSection();
  renderAdminSection();
}

async function handlePaymentSubmit(e) {
  e.preventDefault();
  const order = state.activePaymentOrder;
  if (!order) return;
  const txHash = String(els.payTxInput?.value || "").trim();
  const activeHandle = state.ytUser?.handle || loadUserHandle();
  if (!activeHandle) {
    showBoxStatus(els.payFeedback, "Conecta primero tu canal de YouTube arriba para acreditar los puntos a tu cuenta.", true);
    return;
  }

  if (!txHash) {
    showBoxStatus(els.payFeedback, "Pega el Hash de transacción BEP-20 (0x...) o ID de orden Binance Pay.", true);
    return;
  }

  if (state.paymentMethod === "BEP20" && !/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
    showBoxStatus(els.payFeedback, "El hash BEP-20 debe empezar por 0x y tener 64 caracteres hexadecimales.", true);
    return;
  }

  if (els.btnConfirmPayment) {
    els.btnConfirmPayment.disabled = true;
    els.btnConfirmPayment.textContent = "Validando en red...";
  }

  const apiRes = state.creatorsApiUrl && state.apiAvailable
    ? await syncApiAction({
        action: "verify_payment",
        orderId: order.orderId,
        packId: order.packId,
        usdt: order.usdt,
        points: order.points,
        vip: order.vip,
        method: state.paymentMethod,
        txHash,
        handle: activeHandle,
        referredBy: state.referredBy || "",
      })
    : null;

  if (els.btnConfirmPayment) {
    els.btnConfirmPayment.disabled = false;
    els.btnConfirmPayment.textContent = "Verificar y Aprobar Pago";
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    if (apiRes && apiRes.ok && apiRes.approved) {
      finalizeApprovedPayment(order, txHash, state.paymentMethod, apiRes);
    } else {
      showBoxStatus(
        els.payFeedback,
        (apiRes && apiRes.error) || "No se detectó aún una transferencia USDT BEP-20 válida para esta orden.",
        true
      );
    }
    return;
  }

  showBoxStatus(
    els.payFeedback,
    "Conecta y publica el backend de Apps Script (acceso 'Cualquier usuario') para validar hashes BEP-20 y webhooks Binance Pay en vivo.",
    true
  );
}

async function checkPaymentWebhook() {
  const order = state.activePaymentOrder;
  if (!order) return;
  const activeHandle = state.ytUser?.handle || loadUserHandle();
  if (!state.creatorsApiUrl || !state.apiAvailable) {
    showBoxStatus(
      els.payFeedback,
      "El webhook requiere el backend Apps Script público activo. También puedes pegar el hash BEP-20 (0x...) una vez enviado.",
      true
    );
    return;
  }
  const res = await syncApiAction({
    action: "check_payment_status",
    orderId: order.orderId,
    handle: activeHandle,
    txHash: String(els.payTxInput?.value || "").trim(),
  });
  if (res && res.ok && res.approved) {
    finalizeApprovedPayment(order, res.txHash || order.orderId, res.method || "WEBHOOK", res);
  } else {
    showBoxStatus(
      els.payFeedback,
      (res && res.message) || "Webhook consultado: pago aún pendiente de confirmación.",
      true
    );
  }
}

/* ==================== PROGRAMA DE SOCIOS DE MARKETING (CUPO INICIAL 2) ==================== */

function loadAffiliateConfigLocal() {
  try {
    const raw = localStorage.getItem(AFFILIATE_CONFIG_KEY);
    if (raw) return { ...state.affiliateConfig, ...JSON.parse(raw) };
  } catch {
    // Ignorar
  }
  return { ...state.affiliateConfig };
}

function saveAffiliateConfigLocal(cfg) {
  try {
    localStorage.setItem(AFFILIATE_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // Ignorar
  }
}

function loadAffiliatesLocal() {
  try {
    const raw = localStorage.getItem(AFFILIATES_LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAffiliatesLocal(list) {
  try {
    localStorage.setItem(AFFILIATES_LOCAL_KEY, JSON.stringify(list));
  } catch {
    // Ignorar
  }
}

function pruneInactiveAffiliates(list) {
  const daysMs = Number(state.affiliateConfig?.inactivityDays || 30) * 24 * 60 * 60 * 1000;
  const now = Date.now();
  let changed = false;
  const next = list.map((aff) => {
    if (aff.status !== "active") return aff;
    const lastMs = Date.parse(aff.lastActivityAt || aff.createdAt || "") || now;
    if (now - lastMs >= daysMs && Number(aff.registrations || 0) === 0 && Number(aff.paidCount || 0) === 0) {
      changed = true;
      return { ...aff, status: "inactive_released", updatedAt: new Date().toISOString() };
    }
    return aff;
  });
  if (changed) saveAffiliatesLocal(next);
  return next;
}

function recordLocalAffiliateRegistration(inviterHandle) {
  const clean = normalizeHandle(inviterHandle);
  if (!clean) return;
  const list = loadAffiliatesLocal();
  const idx = list.findIndex((a) => normalizeHandle(a.handle) === clean && a.status === "active");
  if (idx !== -1) {
    list[idx].registrations = Number(list[idx].registrations || 0) + 1;
    list[idx].lastActivityAt = new Date().toISOString();
    saveAffiliatesLocal(list);
  }
}

function recordLocalAffiliatePayment(inviterHandle, usdtAmount) {
  const clean = normalizeHandle(inviterHandle);
  if (!clean) return;
  const list = loadAffiliatesLocal();
  const idx = list.findIndex((a) => normalizeHandle(a.handle) === clean && a.status === "active");
  if (idx !== -1) {
    const rate = Number(state.affiliateConfig?.commissionRate || 0.2);
    list[idx].paidCount = Number(list[idx].paidCount || 0) + 1;
    list[idx].volumeUsdt = Number(list[idx].volumeUsdt || 0) + Number(usdtAmount || 0);
    list[idx].balanceUsdt = Number(list[idx].balanceUsdt || 0) + Number(usdtAmount || 0) * rate;
    list[idx].lastActivityAt = new Date().toISOString();
    saveAffiliatesLocal(list);
  }
}

function buildPartnerSocialScript(refLink) {
  return [
    "🚀 ¿Acabas de empezar en YouTube y quieres crecer con creadores reales?",
    "",
    "Te presento ImpulsaCreadores: una red de apoyo gratuita para creadores donde todos nos ayudamos con vistas, likes, comentarios y suscriptores reales.",
    "• Úsala 100% gratis ganando puntos al ver contenido, dar likes y apoyar a otros canales.",
    "• Y si quieres crecer más rápido y evitar esperas en cola, puedes usar los planes acelerados (con el nivel VIP de 200 USDT como máxima prioridad sin límite de tiempo).",
    "",
    `Entra gratis aquí: ${refLink}`,
  ].join("\n");
}

function renderAffiliateSection() {
  const cfg = loadAffiliateConfigLocal();
  const list = pruneInactiveAffiliates(loadAffiliatesLocal());
  const activeCount = list.filter((a) => a.status === "active").length;
  const cap = Number(cfg.initialCap || 2);

  if (els.affSlotsStatus) {
    els.affSlotsStatus.innerHTML = `Cupo actual limitado a <strong>${cap} socios activos</strong> (<strong>${activeCount}/${cap}</strong> ocupados). Comisión automática del 20% en USDT por pago referido y liberación tras 30 días de inactividad.`;
  }

  const activeHandle = normalizeHandle(state.ytUser?.handle || loadUserHandle());
  const myAff = activeHandle ? list.find((a) => normalizeHandle(a.handle) === activeHandle && a.status === "active") : null;
  const refUrl = myAff ? buildReferralUrl(myAff.handle) : `${window.location.origin}${window.location.pathname}?ref=@tuusuario`;

  if (els.affScriptPreview) {
    els.affScriptPreview.textContent = buildPartnerSocialScript(refUrl);
  }

  if (myAff && els.affJoinBox && els.affDashboard) {
    els.affJoinBox.classList.add("hidden");
    els.affDashboard.classList.remove("hidden");
    if (els.affUniqueLink) els.affUniqueLink.textContent = refUrl;
    if (els.affMetricRegs) els.affMetricRegs.textContent = String(myAff.registrations || 0);
    if (els.affMetricPays) els.affMetricPays.textContent = String(myAff.paidCount || 0);
    if (els.affMetricVol) els.affMetricVol.textContent = `$${Number(myAff.volumeUsdt || 0).toFixed(0)}`;
    if (els.affMetricBal) els.affMetricBal.textContent = `$${Number(myAff.balanceUsdt || 0).toFixed(2)}`;
    if (els.affEditBep20 && !els.affEditBep20.value) els.affEditBep20.value = myAff.bep20Wallet || "";
    if (els.affEditPayId && !els.affEditPayId.value) els.affEditPayId.value = myAff.binancePayId || "";
  } else if (els.affJoinBox && els.affDashboard) {
    els.affJoinBox.classList.remove("hidden");
    els.affDashboard.classList.add("hidden");
    if (els.btnAffJoin) {
      const full = activeCount >= cap;
      els.btnAffJoin.disabled = full;
      els.btnAffJoin.textContent = full
        ? `Cupo completo (${activeCount}/${cap} socios activos)`
        : "Activar Cupo de Socio (20% Comisión)";
    }
    if (els.affHandle && activeHandle && !els.affHandle.value) {
      els.affHandle.value = `@${activeHandle}`;
    }
  }
}

async function handleAffiliateJoin(e) {
  e.preventDefault();
  const cfg = loadAffiliateConfigLocal();
  const list = pruneInactiveAffiliates(loadAffiliatesLocal());
  const cap = Number(cfg.initialCap || 2);
  const activeCount = list.filter((a) => a.status === "active").length;

  const name = String(els.affName?.value || "").trim();
  const handle = formatHandle(els.affHandle?.value || state.ytUser?.handle || "");
  const bep20Wallet = String(els.affBep20?.value || "").trim();
  const binancePayId = String(els.affBinancePay?.value || "").trim();

  if (!name || !handle || !/^0x[a-fA-F0-9]{40}$/.test(bep20Wallet)) {
    showToast("Ingresa tu nombre, @usuario y una billetera BEP-20 válida (0x + 40 caracteres).");
    return;
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    const res = await syncApiAction({
      action: "register_affiliate",
      name,
      handle,
      bep20Wallet,
      binancePayId,
    });
    if (res && !res.ok) {
      showToast(res.error || "No se pudo activar el cupo de socio.");
      return;
    }
  } else if (activeCount >= cap) {
    showToast(`Cupo inicial completo (${activeCount}/${cap} socios activos).`);
    return;
  }

  const next = list.filter((a) => normalizeHandle(a.handle) !== normalizeHandle(handle));
  next.unshift({
    name,
    handle,
    bep20Wallet,
    binancePayId,
    registrations: 0,
    paidCount: 0,
    volumeUsdt: 0,
    balanceUsdt: 0,
    status: "active",
    createdAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
  });
  saveAffiliatesLocal(next);
  saveUserHandle(handle);
  renderAffiliateSection();
  renderAdminSection();
  showToast(`✓ Cupo de socio activado para ${handle} (20% comisión USDT).`);
}

async function handleSaveAffiliateBinance(e) {
  e.preventDefault();
  const activeHandle = normalizeHandle(state.ytUser?.handle || loadUserHandle());
  const bep20Wallet = String(els.affEditBep20?.value || "").trim();
  const binancePayId = String(els.affEditPayId?.value || "").trim();
  if (!activeHandle) return;
  if (bep20Wallet && !/^0x[a-fA-F0-9]{40}$/.test(bep20Wallet)) {
    showBoxStatus(els.affPayoutStatus, "La billetera BEP-20 debe empezar por 0x y tener 40 caracteres hexadecimales.", true);
    return;
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    await syncApiAction({
      action: "update_affiliate_binance",
      handle: `@${activeHandle}`,
      bep20Wallet,
      binancePayId,
    });
  }

  const list = loadAffiliatesLocal();
  const idx = list.findIndex((a) => normalizeHandle(a.handle) === activeHandle);
  if (idx !== -1) {
    list[idx].bep20Wallet = bep20Wallet;
    list[idx].binancePayId = binancePayId;
    saveAffiliatesLocal(list);
  }
  showBoxStatus(els.affPayoutStatus, "✓ Datos de Binance guardados para tus liquidaciones semanales.");
  renderAdminSection();
}

async function handleRequestAffiliatePayout() {
  const activeHandle = normalizeHandle(state.ytUser?.handle || loadUserHandle());
  const list = loadAffiliatesLocal();
  const myAff = list.find((a) => normalizeHandle(a.handle) === activeHandle && a.status === "active");
  const minUsdt = Number(state.affiliateConfig?.minWithdrawUsdt || 20);
  if (!myAff) return;

  if (Number(myAff.balanceUsdt || 0) < minUsdt) {
    showBoxStatus(
      els.affPayoutStatus,
      `Tu saldo actual es $${Number(myAff.balanceUsdt || 0).toFixed(2)} USDT. El mínimo para liquidación semanal es ${minUsdt} USDT.`,
      true
    );
    return;
  }
  if (!myAff.bep20Wallet && !myAff.binancePayId) {
    showBoxStatus(els.affPayoutStatus, "Registra primero tu billetera BEP-20 o Binance Pay ID arriba.", true);
    return;
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    await syncApiAction({ action: "request_affiliate_payout", handle: myAff.handle });
  }
  myAff.payoutRequestedAt = new Date().toISOString();
  saveAffiliatesLocal(list);
  showBoxStatus(
    els.affPayoutStatus,
    `✓ Solicitud de liquidación semanal por $${Number(myAff.balanceUsdt || 0).toFixed(2)} USDT enviada al administrador.`
  );
  renderAdminSection();
}

/* ==================== PANEL ADMINISTRADOR (EXCLUSIVO jeydedmusic@gmail.com) ==================== */

function isAdminUser() {
  const email = String(state.ytUser?.email || "").trim().toLowerCase();
  return Boolean(email && email === String(state.adminEmail || ADMIN_EMAIL).toLowerCase());
}

function renderAdminSection() {
  const allowed = isAdminUser();
  if (els.navAdminLink) els.navAdminLink.classList.toggle("hidden", !allowed);
  if (els.adminSection) els.adminSection.classList.toggle("hidden", !allowed);
  if (!allowed) return;

  const cfg = loadAffiliateConfigLocal();
  const cap = Number(cfg.initialCap || 2);
  if (els.adminCapLabel) els.adminCapLabel.textContent = `${cap} cupos habilitados`;
  if (els.adminCapInput) els.adminCapInput.value = String(cap);

  const affiliates = loadAffiliatesLocal();
  if (els.adminAffiliatesBody) {
    els.adminAffiliatesBody.innerHTML = affiliates.length === 0
      ? '<tr><td colspan="7" class="muted">Sin socios registrados todavía.</td></tr>'
      : "";
    affiliates.forEach((aff) => {
      const tr = document.createElement("tr");
      const statusLabel = aff.status === "active" ? "Activo" : aff.status === "suspended" ? "Suspendido" : "Liberado (30d)";
      tr.innerHTML = `
        <td><strong>${escapeHtml(aff.name)}</strong><br><span class="muted">${escapeHtml(aff.handle)}</span></td>
        <td><span class="badge ${aff.status === "active" ? "badge-vip" : ""}">${statusLabel}</span></td>
        <td>${Number(aff.registrations || 0)} reg / ${Number(aff.paidCount || 0)} pagos</td>
        <td>$${Number(aff.volumeUsdt || 0).toFixed(0)}</td>
        <td>$${Number(aff.balanceUsdt || 0).toFixed(2)} ${aff.payoutRequestedAt ? "<br><small style='color:var(--gold);'>Liquidación solicitada</small>" : ""}</td>
        <td><small>${escapeHtml(aff.bep20Wallet || "—")}<br>${escapeHtml(aff.binancePayId || "")}</small></td>
        <td>
          <button type="button" class="btn btn-secondary btn-admin-toggle" style="padding:0.35rem 0.6rem;font-size:0.75rem;">
            ${aff.status === "active" ? "Suspender / Baja" : "Reactivar"}
          </button>
        </td>
      `;
      tr.querySelector(".btn-admin-toggle").addEventListener("click", () => handleAdminToggleAffiliate(aff));
      els.adminAffiliatesBody.appendChild(tr);
    });
  }

  const payments = loadLocalPayments();
  if (els.adminPaymentsBody) {
    els.adminPaymentsBody.innerHTML = payments.length === 0
      ? '<tr><td colspan="6" class="muted">Sin pagos registrados en esta sesión.</td></tr>'
      : "";
    payments.slice(0, 20).forEach((p) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><small>${escapeHtml(String(p.date || "").slice(0, 16).replace("T", " "))}</small></td>
        <td>${escapeHtml(p.handle)}</td>
        <td><strong>${Number(p.usdt || 0)} USDT</strong> (${Number(p.points || 0)} pts)</td>
        <td>${escapeHtml(p.method || "BEP20")}</td>
        <td>${escapeHtml(p.referredBy || "Directo")}</td>
        <td><span class="badge badge-collab">${escapeHtml(p.status || "Pago aprobado")}</span></td>
      `;
      els.adminPaymentsBody.appendChild(tr);
    });
  }
}

async function handleAdminSaveCap() {
  if (!isAdminUser()) return;
  const newCap = Math.max(1, Math.min(100, Math.floor(Number(els.adminCapInput?.value || 2))));
  const cfg = loadAffiliateConfigLocal();
  cfg.initialCap = newCap;
  saveAffiliateConfigLocal(cfg);
  state.affiliateConfig.initialCap = newCap;

  if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
    await syncApiAction({
      action: "admin_set_affiliate_cap",
      cap: newCap,
      accessToken: state.oauthToken,
    });
  }
  renderAffiliateSection();
  renderAdminSection();
  showToast(`✓ Cupo de socios actualizado a ${newCap}.`);
}

async function handleAdminToggleAffiliate(aff) {
  if (!isAdminUser()) return;
  const nextStatus = aff.status === "active" ? "suspended" : "active";
  if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
    await syncApiAction({
      action: "admin_set_affiliate_status",
      handle: aff.handle,
      status: nextStatus,
      accessToken: state.oauthToken,
    });
  }
  const list = loadAffiliatesLocal();
  const idx = list.findIndex((a) => normalizeHandle(a.handle) === normalizeHandle(aff.handle));
  if (idx !== -1) {
    list[idx].status = nextStatus;
    saveAffiliatesLocal(list);
  }
  renderAffiliateSection();
  renderAdminSection();
  showToast(`Socio ${aff.handle} marcado como ${nextStatus === "active" ? "activo" : "suspendido"}.`);
}

async function refreshAdminFromServer() {
  if (!isAdminUser() || !state.creatorsApiUrl || !state.apiAvailable || !state.oauthToken) {
    renderAdminSection();
    return;
  }
  const res = await syncApiAction({
    action: "admin_get_dashboard",
    accessToken: state.oauthToken,
  });
  if (res && res.ok) {
    if (Array.isArray(res.affiliates)) saveAffiliatesLocal(res.affiliates);
    if (Array.isArray(res.payments)) saveLocalPayments(res.payments);
    if (typeof res.affiliateCap === "number") {
      const cfg = loadAffiliateConfigLocal();
      cfg.initialCap = res.affiliateCap;
      saveAffiliateConfigLocal(cfg);
      state.affiliateConfig.initialCap = res.affiliateCap;
    }
    renderAffiliateSection();
    renderAdminSection();
    showToast("✓ Datos del panel administrativo sincronizados.");
  }
}

init();
