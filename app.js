const STORAGE_KEY = "impulsacreadores_local_entries_v5";
const WALLET_KEY = "impulsacreadores_wallet_v3";
const WALLETS_BY_HANDLE_KEY = "impulsacreadores_wallets_by_handle_v2";
const YT_PROFILE_KEY = "impulsacreadores_yt_profile_v1";
const FOUNDER_SUB_KEY = "impulsacreadores_founder_sub_v2";
const USER_HANDLE_KEY = "impulsacreadores_user_handle_v1";
const SUPPORT_COUNTS_KEY = "impulsacreadores_support_counts_v1";
const API_CACHE_KEY = "impulsacreadores_api_cache_v1";
const PAYMENTS_LOCAL_KEY = "impulsacreadores_payments_v2";
const AFFILIATES_LOCAL_KEY = "impulsacreadores_affiliates_v2";
const AFFILIATE_CONFIG_KEY = "impulsacreadores_affiliate_cfg_v2";
const REFERRALS_LOCAL_KEY = "impulsacreadores_referrals_v1";
const AFFILIATE_PAYOUTS_LOCAL_KEY = "impulsacreadores_aff_payouts_v1";
const PENDING_REFERRAL_KEY = "impulsacreadores_pending_ref_v1";

const API_CACHE_TTL_MS = 60 * 1000;
const API_STALE_MAX_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 12000;
const OWNER_HANDLE_PROTECTED = "jeydedmusic";
const MAX_LOCAL_ENTRIES = 50;
const PAGE_SIZE = 9;
const WATCH_SECONDS = 15;
const VIEW_REWARD_PTS = 4;
const HIGH_TRAFFIC_THRESHOLD = 10;
const ORDER_MAX_MS = 30 * 60 * 1000;
const OWN_POINTS_UNLOCK_TARGET = 20;
const LOCKED_REFERRAL_BONUS_FIRST = 50;
const LOCKED_REFERRAL_BONUS_REPEAT = 20;
const LOCKED_REFERRAL_BONUS = LOCKED_REFERRAL_BONUS_FIRST;
const WELCOME_LOGIN_BONUS = 20;
const NEW_INVITE_REG_BONUS = 0;
const LOCAL_RESET_EPOCH_KEY = "impulsacreadores_reset_epoch_20261229_v3";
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
    estimatedNetworkFeeUsdt: 0.29,
    buyerPaysFee: true,
  },
  packages: [
    { id: "pack-20", usdt: 20, networkFee: 0.29, totalToSend: 20.29, minNetUsdt: 19.95, points: 500, subsEq: 50, vip: false },
    { id: "pack-50", usdt: 50, networkFee: 0.29, totalToSend: 50.29, minNetUsdt: 49.95, points: 1250, subsEq: 125, vip: false },
    { id: "pack-100", usdt: 100, networkFee: 0.29, totalToSend: 100.29, minNetUsdt: 99.95, points: 2500, subsEq: 250, vip: false },
    { id: "pack-200", usdt: 200, networkFee: 0.29, totalToSend: 200.29, minNetUsdt: 199.95, points: 5000, subsEq: 500, vip: true },
  ],
  affiliateConfig: {
    initialCap: 2,
    commissionRate: 0.3,
    minWithdrawUsdt: 20,
    payoutCycleDays: 7,
    inactivityDays: 30,
  },
  activeView: "user",
  oauthToken: "",
  ytUser: null,
  selectedCategory: "Todos",
  selectedPlatform: "all",
  search: "",
  visibleLimit: PAGE_SIZE,
  activeVideoCreator: null,
  activeVideoPlatform: "youtube",
  activePaymentOrder: null,
  activePayoutTarget: null,
  selectedAdminPayoutId: "",
  isPayingOut: false,
  adminUsers: [],
  dailyStats: null,
  activeUsersCount: 1,
  lastCleanupMonth: "",
  isSyncingWallet: false,
  isPingingPresence: false,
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
  statLockedPointsUser: document.getElementById("statLockedPointsUser"),
  heroAvailBadge: document.getElementById("heroAvailBadge"),
  heroLockedBadge: document.getElementById("heroLockedBadge"),
  activeUsersCount: document.getElementById("activeUsersCount"),
  activeUsersDailyMeta: document.getElementById("activeUsersDailyMeta"),
  heroOwnProgressCount: document.getElementById("heroOwnProgressCount"),
  heroUnlockProgressFill: document.getElementById("heroUnlockProgressFill"),
  heroUnlockProgressNote: document.getElementById("heroUnlockProgressNote"),
  btnHeroShareTask: document.getElementById("btnHeroShareTask"),
  btnYouTubeLogin: document.getElementById("btnYouTubeLogin"),
  btnHeroYouTubeLogin: document.getElementById("btnHeroYouTubeLogin"),
  ytUserChip: document.getElementById("ytUserChip"),
  ytUserAvatar: document.getElementById("ytUserAvatar"),
  ytUserHandleLabel: document.getElementById("ytUserHandleLabel"),
  btnSwitchYouTubeAccount: document.getElementById("btnSwitchYouTubeAccount"),
  btnYouTubeLogout: document.getElementById("btnYouTubeLogout"),
  tabViewUser: document.getElementById("tabViewUser"),
  tabViewPartner: document.getElementById("tabViewPartner"),
  tabViewAdmin: document.getElementById("tabViewAdmin"),
  userView: document.getElementById("userView"),
  partnerView: document.getElementById("partnerView"),
  adminView: document.getElementById("adminView"),
  partnerSlotNoticeWrap: document.getElementById("partnerSlotNoticeWrap"),
  btnOpenPartnerApplyModal: document.getElementById("btnOpenPartnerApplyModal"),
  publicPartnerSlotDesc: document.getElementById("publicPartnerSlotDesc"),
  publicPartnerFullBanner: document.getElementById("publicPartnerFullBanner"),
  btnPublicPartnerApply: document.getElementById("btnPublicPartnerApply"),
  btnPublicOpenPartnerPanel: document.getElementById("btnPublicOpenPartnerPanel"),
  btnHeroPartnerApply: document.getElementById("btnHeroPartnerApply"),
  grid: document.getElementById("creatorsGrid"),
  loadMoreWrap: document.getElementById("loadMoreWrap"),
  btnLoadMore: document.getElementById("btnLoadMore"),
  showingCount: document.getElementById("showingCount"),
  firstMembersPrompt: document.getElementById("firstMembersPrompt"),
  btnFirstMemberJoin: document.getElementById("btnFirstMemberJoin"),
  btnHeroJoin: document.getElementById("btnHeroJoin"),
  emptyState: document.getElementById("emptyState"),
  platformFilters: document.getElementById("platformFilters"),
  categoryFilters: document.getElementById("categoryFilters"),
  searchInput: document.getElementById("searchInput"),
  btnResetFilters: document.getElementById("btnResetFilters"),
  videoModal: document.getElementById("videoModal"),
  videoModalTitle: document.getElementById("videoModalTitle"),
  videoModalSubtitle: document.getElementById("videoModalSubtitle"),
  videoPlayerWrap: document.getElementById("videoPlayerWrap"),
  ytPlayerMount: document.getElementById("ytPlayerMount"),
  retentionBox: document.getElementById("retentionBox"),
  retentionLabel: document.getElementById("retentionLabel"),
  retentionTimerText: document.getElementById("retentionTimerText"),
  retentionBarFill: document.getElementById("retentionBarFill"),
  verifyActionHandle: document.getElementById("verifyActionHandle"),
  btnVerifySubAction: document.getElementById("btnVerifySubAction"),
  btnVerifyComment: document.getElementById("btnVerifyComment"),
  btnVerifyLike: document.getElementById("btnVerifyLike"),
  videoVerifyStatus: document.getElementById("videoVerifyStatus"),
  btnMarkSupported: document.getElementById("btnMarkSupported"),
  videoYoutubeLink: document.getElementById("videoYoutubeLink"),
  joinModal: document.getElementById("joinModal"),
  joinForm: document.getElementById("joinForm"),
  ownPointsGateBox: document.getElementById("ownPointsGateBox"),
  ownPointsBadge: document.getElementById("ownPointsBadge"),
  ownPointsGateMsg: document.getElementById("ownPointsGateMsg"),
  modalUnlockProgressFill: document.getElementById("modalUnlockProgressFill"),
  fName: document.getElementById("fName"),
  fPlatform: document.getElementById("fPlatform"),
  fHandleLabel: document.getElementById("fHandleLabel"),
  fHandle: document.getElementById("fHandle"),
  fChannelUrlLabel: document.getElementById("fChannelUrlLabel"),
  fChannelUrl: document.getElementById("fChannelUrl"),
  fVideoUrlLabel: document.getElementById("fVideoUrlLabel"),
  fVideoUrl: document.getElementById("fVideoUrl"),
  formThumbPreview: document.getElementById("formThumbPreview"),
  formThumbImg: document.getElementById("formThumbImg"),
  formThumbLabel: document.getElementById("formThumbLabel"),
  fTikTokCompensateNote: document.getElementById("fTikTokCompensateNote"),
  fInvitedBy: document.getElementById("fInvitedBy"),
  fRedeemType: document.getElementById("fRedeemType"),
  fRedeemPoints: document.getElementById("fRedeemPoints"),
  formWalletBalance: document.getElementById("formWalletBalance"),
  fRedeemEquivalence: document.getElementById("fRedeemEquivalence"),
  formZeroPointsNotice: document.getElementById("formZeroPointsNotice"),
  btnGoEarnFreeFromModal: document.getElementById("btnGoEarnFreeFromModal"),
  btnGoBuyPackFromModal: document.getElementById("btnGoBuyPackFromModal"),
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
  myChannelPanel: document.getElementById("myChannelPanel"),
  myChannelStatusBadge: document.getElementById("myChannelStatusBadge"),
  myChannelTitle: document.getElementById("myChannelTitle"),
  myChannelMeta: document.getElementById("myChannelMeta"),
  myAvailPoints: document.getElementById("myAvailPoints"),
  myLockedPoints: document.getElementById("myLockedPoints"),
  unlockProgressRatio: document.getElementById("unlockProgressRatio"),
  unlockProgressBarFill: document.getElementById("unlockProgressBarFill"),
  unlockProgressText: document.getElementById("unlockProgressText"),
  myChannelTurns: document.getElementById("myChannelTurns"),
  myChannelSupports: document.getElementById("myChannelSupports"),
  myChannelRefs: document.getElementById("myChannelRefs"),
  myCardsList: document.getElementById("myCardsList"),
  btnCopyMyRefLink: document.getElementById("btnCopyMyRefLink"),
  btnPanelAddCard: document.getElementById("btnPanelAddCard"),
  queueModeNotice: document.getElementById("queueModeNotice"),
  formVideoError: document.getElementById("formVideoError"),
  partnerRestrictedNotice: document.getElementById("partnerRestrictedNotice"),
  partnerDashboardContent: document.getElementById("partnerDashboardContent"),
  affPartnerBadgeInfo: document.getElementById("affPartnerBadgeInfo"),
  affWeeklyTimer: document.getElementById("affWeeklyTimer"),
  btnRefreshPartnerPanel: document.getElementById("btnRefreshPartnerPanel"),
  affUniqueLink: document.getElementById("affUniqueLink"),
  btnCopyAffLink: document.getElementById("btnCopyAffLink"),
  affMetricRegs: document.getElementById("affMetricRegs"),
  affMetricInProcess: document.getElementById("affMetricInProcess"),
  affMetricCompleted: document.getElementById("affMetricCompleted"),
  affMetricPays: document.getElementById("affMetricPays"),
  affMetricVol: document.getElementById("affMetricVol"),
  affMetricBal: document.getElementById("affMetricBal"),
  affBinanceForm: document.getElementById("affBinanceForm"),
  affEditBep20: document.getElementById("affEditBep20"),
  affPayoutAmount: document.getElementById("affPayoutAmount"),
  btnAffRequestPayout: document.getElementById("btnAffRequestPayout"),
  affPayoutStatus: document.getElementById("affPayoutStatus"),
  partnerPayoutBanner: document.getElementById("partnerPayoutBanner"),
  partnerPayoutsBody: document.getElementById("partnerPayoutsBody"),
  partnerPayoutModal: document.getElementById("partnerPayoutModal"),
  partnerPayoutSummary: document.getElementById("partnerPayoutSummary"),
  partnerPayoutForm: document.getElementById("partnerPayoutForm"),
  partnerModalWallet: document.getElementById("partnerModalWallet"),
  partnerModalAmount: document.getElementById("partnerModalAmount"),
  partnerModalFeedback: document.getElementById("partnerModalFeedback"),
  btnSubmitPartnerPayout: document.getElementById("btnSubmitPartnerPayout"),
  partnerReferralsCountBadge: document.getElementById("partnerReferralsCountBadge"),
  partnerReferralsBody: document.getElementById("partnerReferralsBody"),
  partnerScriptsList: document.getElementById("partnerScriptsList"),
  adminSection: document.getElementById("adminSection"),
  adminAuthSyncNotice: document.getElementById("adminAuthSyncNotice"),
  btnAdminAuthSync: document.getElementById("btnAdminAuthSync"),
  adminPayoutAlert: document.getElementById("adminPayoutAlert"),
  adminCapLabel: document.getElementById("adminCapLabel"),
  adminCapInput: document.getElementById("adminCapInput"),
  btnAdminSaveCap: document.getElementById("btnAdminSaveCap"),
  btnAdminRefresh: document.getElementById("btnAdminRefresh"),
  adminAddPartnerForm: document.getElementById("adminAddPartnerForm"),
  adminPartnerName: document.getElementById("adminPartnerName"),
  adminPartnerHandle: document.getElementById("adminPartnerHandle"),
  adminPartnerBep20: document.getElementById("adminPartnerBep20"),
  adminAffiliatesBody: document.getElementById("adminAffiliatesBody"),
  adminPendingCountBadge: document.getElementById("adminPendingCountBadge"),
  btnAdminPaySelected: document.getElementById("btnAdminPaySelected"),
  adminPendingPayoutsBody: document.getElementById("adminPendingPayoutsBody"),
  adminPaidPayoutsBody: document.getElementById("adminPaidPayoutsBody"),
  adminPaymentsBody: document.getElementById("adminPaymentsBody"),
  btnPartnerResign: document.getElementById("btnPartnerResign"),
  adminDailyLimitLabel: document.getElementById("adminDailyLimitLabel"),
  adminCleanupLabel: document.getElementById("adminCleanupLabel"),
  btnAdminMonthlyCleanup: document.getElementById("btnAdminMonthlyCleanup"),
  btnAdminResetAllUsers: document.getElementById("btnAdminResetAllUsers"),
  adminUsersBody: document.getElementById("adminUsersBody"),
  adminMarkPaidModal: document.getElementById("adminMarkPaidModal"),
  adminPaidPartnerSummary: document.getElementById("adminPaidPartnerSummary"),
  adminMarkPaidForm: document.getElementById("adminMarkPaidForm"),
  adminPaidAmount: document.getElementById("adminPaidAmount"),
  adminPaidTxHash: document.getElementById("adminPaidTxHash"),
  adminPaidNote: document.getElementById("adminPaidNote"),
  adminMarkPaidFeedback: document.getElementById("adminMarkPaidFeedback"),
  btnAdminConfirmPaid: document.getElementById("btnAdminConfirmPaid"),
  partnerApplyModal: document.getElementById("partnerApplyModal"),
  partnerApplySlotText: document.getElementById("partnerApplySlotText"),
  partnerFullNotice: document.getElementById("partnerFullNotice"),
  affJoinForm: document.getElementById("affJoinForm"),
  affName: document.getElementById("affName"),
  affHandle: document.getElementById("affHandle"),
  affBep20: document.getElementById("affBep20"),
  affApplyStatus: document.getElementById("affApplyStatus"),
  btnAffJoin: document.getElementById("btnAffJoin"),
  paymentModal: document.getElementById("paymentModal"),
  payPackLabel: document.getElementById("payPackLabel"),
  payOrderId: document.getElementById("payOrderId"),
  payStatusBadge: document.getElementById("payStatusBadge"),
  payExactAmount: document.getElementById("payExactAmount"),
  payWalletAddress: document.getElementById("payWalletAddress"),
  btnCopyPayWallet: document.getElementById("btnCopyPayWallet"),
  payFeeToleranceBox: document.getElementById("payFeeToleranceBox"),
  payBreakdownBox: document.getElementById("payBreakdownBox"),
  paymentVerifyForm: document.getElementById("paymentVerifyForm"),
  payTxInput: document.getElementById("payTxInput"),
  payFeedback: document.getElementById("payFeedback"),
  btnCheckWebhook: document.getElementById("btnCheckWebhook"),
  btnConfirmPayment: document.getElementById("btnConfirmPayment"),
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

function extractTikTokId(url) {
  try {
    const raw = String(url || "").trim();
    const parsed = new URL(raw);
    if (!parsed.hostname.toLowerCase().includes("tiktok.com")) return "";
    const match = parsed.pathname.match(/\/(?:video|photo)\/(\d{10,25})/i);
    if (match) return match[1];
    return "";
  } catch {
    return "";
  }
}

function isTikTokUrl(url) {
  try {
    return new URL(String(url || "").trim()).hostname.toLowerCase().includes("tiktok.com");
  } catch {
    return String(url || "").toLowerCase().includes("tiktok.com");
  }
}

function getCreatorPlatform(c) {
  if (!c) return "youtube";
  const raw = String(c.platform || "").trim().toLowerCase();
  if (raw === "tiktok" || isTikTokUrl(c.videoUrl) || isTikTokUrl(c.channelUrl)) return "tiktok";
  return "youtube";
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
  }, 4000);
}

function showBoxStatus(el, msg, isError = false) {
  if (!el) return;
  el.textContent = msg;
  el.className = `api-verify-status ${isError ? "is-error" : ""}`;
  el.classList.remove("hidden");
}

function saveUserHandle(h) {
  const formatted = formatHandle(h);
  if (!formatted) return;
  localStorage.setItem(USER_HANDLE_KEY, formatted);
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

function getActiveIdentityHandle() {
  return normalizeHandle(state.ytUser?.handle || loadUserHandle());
}

function isCurrentUserFounder() {
  return isAdminUser();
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
    // Ignorar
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

function createEmptyWallet() {
  return {
    points: 0,
    lockedPoints: 0,
    ownEarnedPoints: 0,
    referralBonusUnlocked: false,
    welcomeBonusClaimed: false,
    first50ReferralClaimed: false,
    firstInviteBonusClaimed: false,
    referredBy: "",
    founderSubVerified: false,
    hasVip200: false,
    supportedIdsToday: [],
    redemptions: [],
  };
}

function sanitizeWallet(parsed) {
  return {
    points: Math.max(0, Number(parsed?.points || 0)),
    lockedPoints: Math.max(0, Number(parsed?.lockedPoints || 0)),
    ownEarnedPoints: Math.max(0, Number(parsed?.ownEarnedPoints || 0)),
    referralBonusUnlocked: Boolean(parsed?.referralBonusUnlocked),
    welcomeBonusClaimed: Boolean(parsed?.welcomeBonusClaimed),
    first50ReferralClaimed: Boolean(parsed?.first50ReferralClaimed),
    firstInviteBonusClaimed: Boolean(parsed?.firstInviteBonusClaimed || parsed?.shareLinkBonusClaimed),
    referredBy: String(parsed?.referredBy || ""),
    founderSubVerified: Boolean(parsed?.founderSubVerified),
    hasVip200: Boolean(parsed?.hasVip200),
    hasPaidPackage: Boolean(parsed?.hasPaidPackage || parsed?.hasVip200),
    supportedIdsToday: Array.isArray(parsed?.supportedIdsToday) ? parsed.supportedIdsToday : [],
    redemptions: Array.isArray(parsed?.redemptions) ? parsed.redemptions : [],
  };
}

function loadWallet() {
  try {
    const activeH = getActiveIdentityHandle();
    const raw = localStorage.getItem(WALLET_KEY);
    if (raw) {
      const wallet = sanitizeWallet(JSON.parse(raw));
      if (wallet.points === 0 && wallet.ownEarnedPoints === 0 && activeH) {
        const byHandle = loadWalletsByHandleMap()[activeH];
        if (byHandle && (Number(byHandle.points || 0) > 0 || Number(byHandle.ownEarnedPoints || 0) > 0)) {
          return sanitizeWallet(byHandle);
        }
      }
      return wallet;
    }
    if (activeH) {
      const byHandle = loadWalletsByHandleMap()[activeH];
      if (byHandle) return sanitizeWallet(byHandle);
    }
    return createEmptyWallet();
  } catch {
    return createEmptyWallet();
  }
}

function saveWallet(wallet, explicitHandle = "") {
  const clean = sanitizeWallet(wallet);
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
    const restored = sanitizeWallet(savedForNext);
    localStorage.setItem(WALLET_KEY, JSON.stringify(restored));
    saveFounderSubState({ verified: Boolean(restored.founderSubVerified), handle: formatHandle(nextKey), method: "Perfil guardado" });
    return restored;
  }
  const fresh = prevKey && prevKey !== nextKey ? createEmptyWallet() : current;
  saveWallet(fresh, nextKey);
  saveFounderSubState({ verified: Boolean(fresh.founderSubVerified), handle: formatHandle(nextKey), method: "" });
  return fresh;
}

function isPublishingUnlocked(wallet = loadWallet()) {
  if (isAdminUser()) return true;
  const ownPts = Number(wallet.ownEarnedPoints || 0);
  const availPts = Number(wallet.points || 0);
  const metRequirement = ownPts >= OWN_POINTS_UNLOCK_TARGET || Boolean(wallet.hasPaidPackage || wallet.hasVip200);
  return metRequirement && availPts >= 1;
}

function loadReferralsLocal() {
  try {
    const raw = localStorage.getItem(REFERRALS_LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReferralsLocal(list) {
  try {
    localStorage.setItem(REFERRALS_LOCAL_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    // Ignorar
  }
}

function registerPendingReferralLocal(inviterHandle, invitedHandle = "", opts = {}) {
  const invClean = normalizeHandle(inviterHandle);
  if (!invClean) return;
  const userClean = normalizeHandle(invitedHandle || getActiveIdentityHandle() || "invitado");
  if (userClean === invClean) return;

  const list = loadReferralsLocal();
  const exists = list.some(
    (r) => normalizeHandle(r.inviter) === invClean && normalizeHandle(r.invited) === userClean
  );
  if (!exists) {
    list.unshift({
      inviter: formatHandle(invClean),
      invited: formatHandle(userClean),
      status: "in_process",
      points: 0,
      pointsGenerated: 0,
      spentUsdt: 0,
      commissionUsdt: 0,
      createdAt: new Date().toISOString(),
    });
    saveReferralsLocal(list);
  }

  const affList = loadAffiliatesLocal();
  const aIdx = affList.findIndex((a) => normalizeHandle(a.handle) === invClean && a.status === "active");
  if (aIdx !== -1 && !exists) {
    affList[aIdx].registrations = Number(affList[aIdx].registrations || 0) + 1;
    affList[aIdx].inProcessCount = Number(affList[aIdx].inProcessCount || 0) + 1;
    affList[aIdx].lastActivityAt = new Date().toISOString();
    saveAffiliatesLocal(affList);
  }

  if (!opts.skipRemote && state.creatorsApiUrl && state.apiAvailable) {
    syncApiAction({
      action: "register_referral",
      inviter: formatHandle(invClean),
      invited: formatHandle(userClean),
    });
  }
}

function getExpectedReferralTierLocal(inviterHandle) {
  const invClean = normalizeHandle(inviterHandle);
  if (!invClean) return LOCKED_REFERRAL_BONUS_FIRST;
  const map = loadWalletsByHandleMap();
  const invW = map[invClean];
  if (invW && (invW.first50ReferralClaimed || (Array.isArray(invW.supportedIdsToday) && invW.supportedIdsToday.includes("FIRST_50_REF_BONUS")))) {
    return LOCKED_REFERRAL_BONUS_REPEAT;
  }
  return LOCKED_REFERRAL_BONUS_FIRST;
}

function grantFirstInviteBonusLocal() {
  return false;
}

function syncLocalReferralPoints(invitedHandle, ownPoints) {
  const cleanInvited = normalizeHandle(invitedHandle);
  if (!cleanInvited) return;
  const refs = loadReferralsLocal();
  let changed = false;
  refs.forEach((r) => {
    if (normalizeHandle(r.invited) === cleanInvited) {
      const nextPts = Math.max(Number(r.points || 0), Number(ownPoints || 0));
      if (nextPts !== Number(r.points || 0)) {
        r.points = nextPts;
        changed = true;
      }
    }
  });
  if (changed) saveReferralsLocal(refs);
}

function processDoubleReferralReleaseOnPublishLocal(handle, explicitInviter = "") {
  let wallet = loadWallet();
  if (wallet.referralBonusUnlocked) {
    return { unlockedNow: false, bonusAdded: 0, wallet };
  }

  const inviterClean = normalizeHandle(wallet.referredBy || explicitInviter || state.referredBy);
  const activeClean = normalizeHandle(handle || getActiveIdentityHandle());
  if (!inviterClean || (activeClean && inviterClean === activeClean)) {
    return { unlockedNow: false, bonusAdded: 0, wallet };
  }

  const map = loadWalletsByHandleMap();
  const invWallet = sanitizeWallet(map[inviterClean] || createEmptyWallet());
  const inviterUsedFirst50 = Boolean(
    invWallet.first50ReferralClaimed ||
    (Array.isArray(invWallet.supportedIdsToday) && invWallet.supportedIdsToday.includes("FIRST_50_REF_BONUS"))
  );
  const tierAward = inviterUsedFirst50 ? LOCKED_REFERRAL_BONUS_REPEAT : LOCKED_REFERRAL_BONUS_FIRST;

  wallet.referredBy = formatHandle(inviterClean);
  wallet.points += tierAward;
  wallet.lockedPoints = 0;
  wallet.referralBonusUnlocked = true;
  saveWallet(wallet, activeClean);

  invWallet.points += tierAward;
  if (!inviterUsedFirst50) {
    invWallet.first50ReferralClaimed = true;
    if (!invWallet.supportedIdsToday.includes("FIRST_50_REF_BONUS")) {
      invWallet.supportedIdsToday.push("FIRST_50_REF_BONUS");
    }
  }
  map[inviterClean] = invWallet;
  saveWalletsByHandleMap(map);

  const refs = loadReferralsLocal();
  let updatedRef = false;
  refs.forEach((r) => {
    if (
      normalizeHandle(r.inviter) === inviterClean &&
      (normalizeHandle(r.invited) === activeClean || r.status === "in_process") &&
      !updatedRef
    ) {
      r.status = "completed";
      r.points = Math.max(Number(r.points || 0), Number(wallet.ownEarnedPoints || OWN_POINTS_UNLOCK_TARGET));
      r.pointsGenerated = tierAward;
      r.unlockedAt = new Date().toISOString();
      updatedRef = true;
    }
  });
  if (!updatedRef) {
    refs.unshift({
      inviter: formatHandle(inviterClean),
      invited: formatHandle(activeClean || "creador"),
      status: "completed",
      points: Math.max(Number(wallet.ownEarnedPoints || 0), OWN_POINTS_UNLOCK_TARGET),
      pointsGenerated: tierAward,
      spentUsdt: 0,
      commissionUsdt: 0,
      createdAt: new Date().toISOString(),
      unlockedAt: new Date().toISOString(),
    });
  }
  saveReferralsLocal(refs);

  const affList = loadAffiliatesLocal();
  const aIdx = affList.findIndex((a) => normalizeHandle(a.handle) === inviterClean);
  if (aIdx !== -1) {
    affList[aIdx].inProcessCount = Math.max(0, Number(affList[aIdx].inProcessCount || 1) - 1);
    affList[aIdx].completedCount = Number(affList[aIdx].completedCount || 0) + 1;
    affList[aIdx].pointsGenerated = Number(affList[aIdx].pointsGenerated || 0) + tierAward;
    affList[aIdx].lastActivityAt = new Date().toISOString();
    saveAffiliatesLocal(affList);
  }

  return { unlockedNow: true, bonusAdded: tierAward, inviterClean, wallet };
}

function updateOwnPointsGateUi() {
  const wallet = loadWallet();
  const ownPts = Number(wallet.ownEarnedPoints || 0);
  const pct = Math.min(100, Math.round((ownPts / OWN_POINTS_UNLOCK_TARGET) * 100));
  const unlocked = isPublishingUnlocked(wallet);
  const isAdmin = isAdminUser();
  const availPts = Number(wallet.points || 0);

  if (els.ownPointsGateBox) {
    els.ownPointsGateBox.classList.toggle("is-unlocked", unlocked);
  }
  if (els.ownPointsBadge) {
    els.ownPointsBadge.textContent = isAdmin
      ? `👑 Admin (${availPts} pts · Sin restricción)`
      : unlocked
        ? `✓ Habilitado (${ownPts}/${OWN_POINTS_UNLOCK_TARGET} pts)`
        : `${ownPts} / ${OWN_POINTS_UNLOCK_TARGET} pts`;
    els.ownPointsBadge.className = unlocked ? "badge badge-collab" : "badge badge-founder";
  }
  if (els.modalUnlockProgressFill) {
    els.modalUnlockProgressFill.style.width = `${isAdmin ? 100 : pct}%`;
  }
  if (els.ownPointsGateMsg) {
    if (isAdmin) {
      els.ownPointsGateMsg.textContent =
        "Modo Administrador (jeydedmusic@gmail.com): puedes publicar fichas sin puntos y siempre tendrán prioridad #1.";
    } else if (ownPts >= OWN_POINTS_UNLOCK_TARGET && availPts < 1) {
      els.ownPointsGateMsg.textContent =
        "Ya gastaste tus puntos disponibles (0 pts). Reúne o recarga puntos en la vitrina antes de subir otra ficha; solo el Admin publica sin puntos.";
    } else {
      els.ownPointsGateMsg.textContent = unlocked
        ? `¡Listo! Tienes ${availPts} pts disponibles para aplicar y publicar tu ficha gratis.`
        : `Solo usuarios nuevos: +20 pts de bienvenida al conectar tu YouTube para publicar tu primera ficha. Te faltan ${Math.max(0, OWN_POINTS_UNLOCK_TARGET - ownPts)} pts.`;
    }
  }
  if (els.btnSubmitChannel) {
    els.btnSubmitChannel.disabled = !unlocked;
    els.btnSubmitChannel.textContent = isAdmin
      ? "Publicar Ficha (Prioridad Admin #1)"
      : unlocked
        ? "Publicar mi Ficha Gratis"
        : ownPts >= OWN_POINTS_UNLOCK_TARGET && availPts < 1
          ? "🔒 Sin puntos disponibles (0 pts) para Publicar"
          : `🔒 Reúne ${Math.max(0, OWN_POINTS_UNLOCK_TARGET - ownPts)} pts propios más para Publicar`;
  }
}

function updateFounderGateUi() {
  updateOwnPointsGateUi();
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
  const act = String(payload?.action || "");
  const readOnlyActions = new Set(["get_wallet", "presence_ping", "admin_get_dashboard", "check_bep20_order"]);
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timerId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;
  try {
    if (!readOnlyActions.has(act)) {
      localStorage.removeItem(API_CACHE_KEY);
    }
    const res = await fetch(state.creatorsApiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    });
    return await res.json();
  } catch (err) {
    console.warn("No se pudo sincronizar con creatorsApiUrl:", err);
    return null;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

function setWalletBalanceFromServer(newBalance) {
  if (typeof newBalance !== "number" || Number.isNaN(newBalance)) return;
  const wallet = loadWallet();
  wallet.points = Math.max(0, newBalance);
  saveWallet(wallet);
}

function creditVerifiedPoints(creatorId, amount, markTodaySupport = true, authoritativeBalance = null, isOwnAction = true) {
  let wallet = loadWallet();
  if (markTodaySupport && creatorId) {
    if (wallet.supportedIdsToday.includes(creatorId)) {
      return { added: false, wallet };
    }
    wallet.supportedIdsToday.push(creatorId);
    incrementSupportCount(creatorId);
  }

  const ptsNum = Number(amount || 0);
  if (isOwnAction && ptsNum > 0) {
    wallet.ownEarnedPoints = Number(wallet.ownEarnedPoints || 0) + ptsNum;
  }

  if (typeof authoritativeBalance === "number" && !Number.isNaN(authoritativeBalance)) {
    wallet.points = Math.max(0, authoritativeBalance);
  } else {
    wallet.points += ptsNum;
  }

  saveWallet(wallet);
  if (wallet.referredBy || state.referredBy) {
    syncLocalReferralPoints(getActiveIdentityHandle(), wallet.ownEarnedPoints);
  }

  renderWalletAndStats();
  renderCreators();
  renderMyChannelPanel();
  renderPartnerSection();
  updateOwnPointsGateUi();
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
  renderWalletAndStats();
  renderCategories();
  renderCreators();
  renderMyChannelPanel();
  showToast("✓ Tu ficha fue eliminada.");
}

function loadPendingReferralLocal() {
  try {
    return String(localStorage.getItem(PENDING_REFERRAL_KEY) || "").trim();
  } catch {
    return "";
  }
}

function savePendingReferralLocal(handle) {
  try {
    const clean = formatHandle(handle);
    if (clean) localStorage.setItem(PENDING_REFERRAL_KEY, clean);
  } catch {
    // Ignorar
  }
}

function clearPendingReferralLocal() {
  try {
    localStorage.removeItem(PENDING_REFERRAL_KEY);
  } catch {
    // Ignorar
  }
}

function detectReferralParam() {
  const params = new URLSearchParams(window.location.search);
  const urlRef = (params.get("ref") || "").trim();
  const savedPendingRef = loadPendingReferralLocal();
  const rawRef = urlRef || savedPendingRef;
  if (!rawRef) return;
  const normalized = formatHandle(rawRef);
  if (!normalized) return;
  if (urlRef) {
    savePendingReferralLocal(normalized);
  }
  state.referredBy = normalized;
  if (els.refInviterHandle) els.refInviterHandle.textContent = normalized;
  if (els.referralBanner) els.referralBanner.classList.remove("hidden");
  if (els.fInvitedBy) els.fInvitedBy.value = normalized;

  const wallet = loadWallet();
  const isNewLocalPreview = !wallet.welcomeBonusClaimed && Number(wallet.ownEarnedPoints || 0) === 0;
  if (isNewLocalPreview && !wallet.referredBy && !wallet.referralBonusUnlocked && Number(wallet.ownEarnedPoints || 0) < OWN_POINTS_UNLOCK_TARGET) {
    wallet.referredBy = normalized;
    if (Number(wallet.lockedPoints || 0) === 0) {
      wallet.lockedPoints = getExpectedReferralTierLocal(normalized);
    }
    saveWallet(wallet);
  }
}

function applyServerAffiliateStats(stats) {
  if (!stats || typeof stats !== "object") return;
  const normalized = {
    cap: Number(stats.cap || 2),
    activeCount: Math.max(0, Number(stats.activeCount || 0)),
    availableCount:
      typeof stats.availableCount === "number"
        ? Math.max(0, stats.availableCount)
        : Math.max(0, Number(stats.cap || 2) - Number(stats.activeCount || 0)),
  };
  state.serverAffiliateStats = normalized;
  if (normalized.cap > 0) {
    const cfg = loadAffiliateConfigLocal();
    cfg.initialCap = normalized.cap;
    saveAffiliateConfigLocal(cfg);
    state.affiliateConfig.initialCap = normalized.cap;
  }
}

function getPartnerSlotSnapshot() {
  const cfg = loadAffiliateConfigLocal();
  const list = pruneInactiveAffiliates(loadAffiliatesLocal());
  const cap = Number(
    state.serverAffiliateStats?.cap > 0 ? state.serverAffiliateStats.cap : cfg.initialCap || 2
  );
  const localActiveCount = list.filter((a) => a.status === "active").length;
  const hasServerStats = Boolean(
    state.apiAvailable && state.serverAffiliateStats && typeof state.serverAffiliateStats.activeCount === "number"
  );
  const activeCount = hasServerStats ? Math.max(0, state.serverAffiliateStats.activeCount) : localActiveCount;
  const availableCount = Math.max(0, cap - activeCount);
  return {
    cap,
    activeCount,
    availableCount,
    isFull: activeCount >= cap,
  };
}

function readApiCacheEntry(maxAgeMs = API_CACHE_TTL_MS) {
  try {
    const cachedRaw = localStorage.getItem(API_CACHE_KEY);
    if (!cachedRaw) return null;
    const cached = JSON.parse(cachedRaw);
    if (Date.now() - Number(cached.ts || 0) < maxAgeMs && Array.isArray(cached.creators)) {
      return cached;
    }
  } catch {
    // Ignorar error de caché
  }
  return null;
}

async function fetchRemoteCreatorsWithCache(apiUrl, bypassCache = false) {
  if (!bypassCache) {
    const cached = readApiCacheEntry(API_CACHE_TTL_MS);
    if (cached) {
      if (cached.affiliateStats) applyServerAffiliateStats(cached.affiliateStats);
      if (cached.dailyStats) state.dailyStats = cached.dailyStats;
      if (typeof cached.activeUsers === "number") state.activeUsersCount = Math.max(1, cached.activeUsers);
      return cached.creators;
    }
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timerId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;
  try {
    const res = await fetch(apiUrl, { signal: controller ? controller.signal : undefined });
    const data = await res.json();
    if (data.affiliateStats) applyServerAffiliateStats(data.affiliateStats);
    if (data.dailyStats) state.dailyStats = data.dailyStats;
    if (typeof data.activeUsers === "number") state.activeUsersCount = Math.max(1, data.activeUsers);
    const list = Array.isArray(data.creators) ? data.creators : [];
    try {
      localStorage.setItem(
        API_CACHE_KEY,
        JSON.stringify({
          ts: Date.now(),
          creators: list,
          affiliateStats: data.affiliateStats || null,
          dailyStats: data.dailyStats || null,
          activeUsers: state.activeUsersCount,
        })
      );
    } catch {
      // Ignorar
    }
    return list;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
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
  return null;
}

function getActivePartnerRecord(handle = "") {
  const clean = normalizeHandle(handle || state.ytUser?.handle || loadUserHandle());
  if (!clean) return null;
  const list = pruneInactiveAffiliates(loadAffiliatesLocal());
  return list.find((a) => normalizeHandle(a.handle) === clean && a.status === "active") || null;
}

function isPartnerUser() {
  return Boolean(getActivePartnerRecord());
}

function isAdminUser() {
  const email = String(state.ytUser?.email || "").trim().toLowerCase();
  return Boolean(email && email === String(state.adminEmail || ADMIN_EMAIL).toLowerCase());
}

function switchView(viewName) {
  let target = viewName;
  if (target === "partner" && !isPartnerUser()) {
    target = "user";
    showToast("Acceso restringido: el panel es exclusivo para Socios / Marketing activos.");
  }
  if (target === "admin" && !isAdminUser()) {
    target = "user";
    showToast("Acceso restringido: exclusivo para el administrador.");
  }

  state.activeView = target;
  if (els.userView) els.userView.classList.toggle("hidden", target !== "user");
  if (els.partnerView) els.partnerView.classList.toggle("hidden", target !== "partner");
  if (els.adminView) els.adminView.classList.toggle("hidden", target !== "admin");

  [els.tabViewUser, els.tabViewPartner, els.tabViewAdmin].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle("active", btn.getAttribute("data-view") === target);
  });

  if (target === "partner") {
    renderPartnerSection();
    const myHandle = formatHandle(state.ytUser?.handle || loadUserHandle() || "");
    if (normalizeHandle(myHandle)) syncWalletFromServer(myHandle, state.oauthToken || "");
  }
  if (target === "admin") {
    renderAdminSection();
    if (typeof refreshAdminFromServer === "function") refreshAdminFromServer({ silent: true });
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateRoleTabsUi() {
  const isPartner = isPartnerUser();
  const isAdmin = isAdminUser();
  if (els.tabViewPartner) els.tabViewPartner.classList.toggle("hidden", !isPartner);
  if (els.tabViewAdmin) els.tabViewAdmin.classList.toggle("hidden", !isAdmin);
  if (els.partnerSlotNoticeWrap) els.partnerSlotNoticeWrap.classList.toggle("hidden", isPartner);

  const { cap, activeCount, availableCount, isFull } = getPartnerSlotSnapshot();

  if (els.publicPartnerSlotDesc) {
    els.publicPartnerSlotDesc.innerHTML = isFull
      ? `Gana <strong>30% en USDT BEP-20</strong> por cada paquete que compren tus referidos (retiros desde 20 USDT). <strong>0 de ${cap} cupos disponibles</strong> (${activeCount}/${cap} ocupados).`
      : `Gana <strong>30% en USDT BEP-20</strong> por cada paquete que compren tus referidos (retiros desde 20 USDT). <strong>${availableCount} de ${cap} cupos disponibles</strong> (${activeCount}/${cap} ocupados).`;
  }
  if (els.publicPartnerFullBanner) {
    els.publicPartnerFullBanner.classList.toggle("hidden", isPartner || !isFull);
  }
  if (els.btnPublicPartnerApply) {
    els.btnPublicPartnerApply.classList.toggle("hidden", isPartner);
    els.btnPublicPartnerApply.textContent = isFull
      ? "🔥 Programa de Socios · Ver Beneficios"
      : "🔥 Programa de Socios · Beneficios y Cupo";
  }
  if (els.btnPublicOpenPartnerPanel) {
    els.btnPublicOpenPartnerPanel.classList.toggle("hidden", !isPartner);
  }

  if (state.activeView === "partner" && !isPartner) switchView("user");
  if (state.activeView === "admin" && !isAdmin) switchView("user");
}

function applyOneTimeLocalResetIfNeeded() {
  try {
    if (localStorage.getItem(LOCAL_RESET_EPOCH_KEY) === "done") return;
    [
      STORAGE_KEY,
      WALLET_KEY,
      WALLETS_BY_HANDLE_KEY,
      FOUNDER_SUB_KEY,
      SUPPORT_COUNTS_KEY,
      API_CACHE_KEY,
      PAYMENTS_LOCAL_KEY,
      REFERRALS_LOCAL_KEY,
      PENDING_REFERRAL_KEY,
    ].forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(LOCAL_RESET_EPOCH_KEY, "done");
  } catch {
    // Ignorar
  }
}

function mergeCreatorsWithLocal(remoteCreators) {
  const localEntries = loadLocalCreators().map((c) => ({ ...c, isLocalPreview: true }));
  const seenIds = new Set(localEntries.map((c) => String(c.id)));
  const seenVideos = new Set(
    localEntries.map((c) => `${normalizeHandle(c.handle)}|${String(c.videoUrl || "").trim().toLowerCase()}`)
  );
  const dedupedRemote = (Array.isArray(remoteCreators) ? remoteCreators : []).filter((c) => {
    const key = `${normalizeHandle(c.handle)}|${String(c.videoUrl || "").trim().toLowerCase()}`;
    return !seenIds.has(String(c.id)) && !seenVideos.has(key);
  });
  return [...localEntries, ...dedupedRemote];
}

async function init() {
  applyOneTimeLocalResetIfNeeded();
  loadGoogleOAuthScript().catch(() => {});
  const savedProfile = loadSavedYtProfile();
  if (savedProfile && savedProfile.handle) {
    state.ytUser = savedProfile;
  }
  const savedHandle = savedProfile?.handle || loadUserHandle();
  if (savedHandle) {
    saveUserHandle(savedHandle);
    switchWalletToHandle(savedHandle);
    if (els.verifyActionHandle) els.verifyActionHandle.value = savedHandle;
  }
  detectReferralParam();

  // Arranque instantáneo con caché local (<50ms) para que la página responda al instante sin congelarse
  const staleCache = readApiCacheEntry(API_STALE_MAX_MS);
  if (staleCache) {
    if (staleCache.affiliateStats) applyServerAffiliateStats(staleCache.affiliateStats);
    if (staleCache.dailyStats) state.dailyStats = staleCache.dailyStats;
    if (typeof staleCache.activeUsers === "number") state.activeUsersCount = Math.max(1, staleCache.activeUsers);
    state.creators = mergeCreatorsWithLocal(staleCache.creators);
  } else {
    state.creators = mergeCreatorsWithLocal([]);
  }

  settleLocalExpiredOrders();
  renderWalletAndStats();
  renderCategories();
  renderCreators();
  renderMyChannelPanel();
  updateOwnPointsGateUi();
  updateYouTubeAuthUi();
  refreshAutoInviteLink(true);
  updateRoleTabsUi();
  renderPartnerSection();
  renderAdminSection();
  bindEvents();

  // Sincronización en segundo plano sin bloquear la interacción del usuario
  (async () => {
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
          console.warn("No se pudo cargar manifestUrl:", err);
        }
      } else if (state.creatorsApiUrl) {
        try {
          const cachedOrFresh = await fetchRemoteCreatorsWithCache(state.creatorsApiUrl, false);
          state.apiAvailable = true;
          if (cachedOrFresh.length > 0 || !staleCache) {
            remoteCreators = cachedOrFresh;
          } else {
            remoteCreators = staleCache.creators;
          }
        } catch (err) {
          state.apiAvailable = false;
          console.warn("Modo local activo (Apps Script aún no público):", err);
        }
      }

      state.creators = mergeCreatorsWithLocal(remoteCreators);
      settleLocalExpiredOrders();
      renderWalletAndStats();
      renderCategories();
      renderCreators();
      renderMyChannelPanel();
      updateRoleTabsUi();
      renderPartnerSection();
      renderAdminSection();

      if (savedHandle && state.creatorsApiUrl && state.apiAvailable) {
        syncWalletFromServer(savedHandle, "");
      } else {
        pingActivePresence();
      }
    } catch (err) {
      console.error("No se pudo cargar creators.json:", err);
    }
  })();

  setInterval(() => {
    if (settleLocalExpiredOrders()) {
      renderWalletAndStats();
      renderCreators();
      renderMyChannelPanel();
    }
    updateWeeklyCountdownUi();
  }, 30000);

  setInterval(() => {
    if (document.visibilityState === "visible") {
      const h = normalizeHandle(state.ytUser?.handle || loadUserHandle() || "");
      if (h && state.creatorsApiUrl && state.apiAvailable) {
        syncWalletFromServer(h, state.oauthToken || "");
      } else {
        pingActivePresence();
      }
    }
  }, 45000);

  // Actualización en tiempo real del panel de Socios (compras y comisiones de referidos al instante)
  setInterval(() => {
    if (
      document.visibilityState === "visible" &&
      state.activeView === "partner" &&
      isPartnerUser() &&
      state.creatorsApiUrl &&
      state.apiAvailable
    ) {
      const h = normalizeHandle(state.ytUser?.handle || loadUserHandle() || "");
      if (h) syncWalletFromServer(h, state.oauthToken || "");
    }
  }, 15000);

  document.addEventListener("visibilitychange", () => {
    saveWallet(loadWallet());
    if (document.visibilityState === "visible") {
      const h = normalizeHandle(state.ytUser?.handle || loadUserHandle() || "");
      if (h && state.creatorsApiUrl && state.apiAvailable) {
        syncWalletFromServer(h, state.oauthToken || "");
      } else {
        pingActivePresence();
      }
    }
  });

  window.addEventListener("beforeunload", () => {
    saveWallet(loadWallet());
    if (state.ytUser && state.ytUser.handle) {
      saveYtProfile(state.ytUser);
    }
  });
}

function getUserActiveCards(handle) {
  const clean = normalizeHandle(handle);
  if (!clean) return [];
  return state.creators.filter((c) => normalizeHandle(c.handle) === clean);
}

function renderMyChannelPanel() {
  if (!els.myChannelPanel) return;
  const activeHandle = state.ytUser?.handle || loadUserHandle();
  if (!activeHandle) {
    els.myChannelPanel.classList.add("hidden");
    return;
  }

  const wallet = loadWallet();
  const ownPts = Number(wallet.ownEarnedPoints || 0);
  const pct = Math.min(100, Math.round((ownPts / OWN_POINTS_UNLOCK_TARGET) * 100));
  const unlocked = isPublishingUnlocked(wallet);
  const myCards = getUserActiveCards(activeHandle);

  if (els.myAvailPoints) els.myAvailPoints.textContent = `${wallet.points} pts`;
  if (els.myLockedPoints) els.myLockedPoints.textContent = `${wallet.lockedPoints} pts`;
  if (els.unlockProgressRatio) els.unlockProgressRatio.textContent = `${ownPts} / ${OWN_POINTS_UNLOCK_TARGET} puntos propios`;
  if (els.unlockProgressBarFill) els.unlockProgressBarFill.style.width = `${pct}%`;
  if (els.unlockProgressText) {
    els.unlockProgressText.textContent = unlocked
      ? wallet.referralBonusUnlocked
        ? "✓ Bono liberado. Invita usuarios nuevos: ganan +20 pts ambos cuando el referido publique su ficha."
        : "✓ Tienes tus 20 pts de bienvenida: publica tu primera ficha para liberar +50 pts ambos (1ra vez) o +20 pts ambos."
      : `${ownPts} / ${OWN_POINTS_UNLOCK_TARGET} puntos propios para publicar tu ficha.`;
  }

  if (els.myCardsList) {
    els.myCardsList.innerHTML = "";
    if (myCards.length === 0) {
      els.myCardsList.innerHTML = `<p class="muted" style="margin:0;font-size:0.83rem;">${
        unlocked
          ? 'Ya alcanzaste tus 20 puntos propios. Pulsa "+ Nueva Ficha" para publicar tu canal.'
          : "Reúne tus 20 puntos propios en la vitrina para habilitar la subida de tu ficha."
      }</p>`;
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
              : `En espera #${qInfo.pos} (bloque FIFO de 10)`
          : "";
        const item = document.createElement("div");
        item.className = "my-card-item";
        item.innerHTML = `
          <div class="my-card-item-info">
            <strong>${escapeHtml(card.name)} · ${escapeHtml(card.boostGoal || "Video #" + (idx + 1))}</strong>
            <span class="muted">${
              finished
                ? `✓ Finalizada (${supportsNow} apoyos recibidos · terminó su límite o consumió sus puntos)`
                : quota > 0
                  ? `⚡ ${queueLabel} · ${rem} turno(s) restante(s) (${supportsNow}/${quota} apoyos)`
                  : `${queueLabel} (${supportsNow} apoyos recibidos)`
            }</span>
          </div>
          <div class="my-card-item-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-panel-boost">${finished ? "Crear Ficha Nueva" : "+ Nueva Ficha"}</button>
            ${isOwnCard(card) ? '<button type="button" class="link-btn link-btn-danger btn-panel-delete">✕ Eliminar</button>' : ""}
          </div>
        `;
        const boostLink = item.querySelector(".btn-panel-boost");
        if (boostLink) {
          boostLink.addEventListener("click", () => {
            openJoinModal();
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
        ? `Tienes ${activeCards.length} ficha(s) activa(s) en vitrina.`
        : "Tus fichas anteriores ya terminaron su orden. Puedes volver a impulsarlas abajo.";
    els.myChannelTurns.textContent = String(totalTurns);
    els.myChannelSupports.textContent = String(totalSupports);
    els.myChannelRefs.textContent = String(totalRefs);
  } else {
    els.myChannelStatusBadge.textContent = unlocked ? "Listo para publicar" : `Faltan ${Math.max(0, OWN_POINTS_UNLOCK_TARGET - ownPts)} pts propios`;
    els.myChannelStatusBadge.className = unlocked ? "badge badge-collab" : "badge badge-locked-pts";
    els.myChannelTitle.textContent = state.ytUser?.title ? `${state.ytUser.title} (${activeHandle})` : activeHandle;
    els.myChannelMeta.textContent = unlocked
      ? "Ya puedes subir y publicar tu ficha gratis."
      : "Conecta tu YouTube por primera vez (+20 pts) o apoya en la vitrina para llegar a 20 pts y publicar tu ficha.";
    els.myChannelTurns.textContent = "0";
    els.myChannelSupports.textContent = "0";
    els.myChannelRefs.textContent = "0";
  }
}

async function syncWalletFromServer(handle, accessToken) {
  if (!state.creatorsApiUrl || state.isSyncingWallet) return;
  state.isSyncingWallet = true;
  try {
    const localBefore = loadWallet();
    const prevBalance = Number(localBefore.points || 0);
    const res = await syncApiAction({
      action: "get_wallet",
      handle,
      accessToken,
      referredBy: state.referredBy || localBefore.referredBy || loadPendingReferralLocal() || "",
    });
    if (res && res.dailyLimitReached) {
      showToast(res.error || "Límite diario de 10.000 usuarios alcanzado. Intenta mañana.");
    }
    if (res && res.ok) {
      const wallet = loadWallet();
      if (typeof res.balance === "number") {
        if (res.hasWallet) {
          wallet.points = Math.max(0, Number(res.balance || 0));
          if (typeof res.ownEarnedPoints === "number") {
            wallet.ownEarnedPoints = Math.max(0, Number(res.ownEarnedPoints || 0));
          }
        } else {
          if (res.balance > wallet.points) wallet.points = res.balance;
          if (typeof res.ownEarnedPoints === "number" && res.ownEarnedPoints > wallet.ownEarnedPoints) {
            wallet.ownEarnedPoints = res.ownEarnedPoints;
          }
        }
        if (res.referredBy && !wallet.referredBy) {
          wallet.referredBy = res.referredBy;
        }
        if (typeof res.lockedPoints === "number" && !wallet.referralBonusUnlocked) {
          wallet.lockedPoints = res.lockedPoints;
        }
        wallet.welcomeBonusClaimed = Boolean(res.welcomeBonusClaimed || res.welcomeGranted);
        if (res.first50ReferralClaimed) wallet.first50ReferralClaimed = true;
        if (res.firstInviteBonusClaimed || res.shareLinkBonusClaimed) wallet.firstInviteBonusClaimed = true;
        if (res.bonusUnlocked) {
          wallet.referralBonusUnlocked = true;
          wallet.lockedPoints = 0;
        }
        if (res.hasVip200) wallet.hasVip200 = true;
        if (res.hasPaidPackage) wallet.hasPaidPackage = true;
        if (res.founderSubVerified) {
          wallet.founderSubVerified = true;
          saveFounderSubState({ verified: true, handle: formatHandle(handle), method: "Google Sheets" });
        }
        if (Array.isArray(res.claimedKeys) && res.claimedKeys.length > 0) {
          const mergedSet = new Set([...(wallet.supportedIdsToday || []), ...res.claimedKeys]);
          wallet.supportedIdsToday = Array.from(mergedSet);
          if (res.claimedKeys.includes("WELCOME_LOGIN")) wallet.welcomeBonusClaimed = true;
          if (res.claimedKeys.includes("FIRST_50_REF_BONUS")) wallet.first50ReferralClaimed = true;
          if (res.claimedKeys.includes("FIRST_REF_REG")) wallet.firstInviteBonusClaimed = true;
        }
        if (wallet.welcomeBonusClaimed || Number(wallet.ownEarnedPoints || 0) > 0) {
          clearPendingReferralLocal();
        }
        saveWallet(wallet, handle);
        const gainedFromServer = Number(wallet.points || 0) - prevBalance;
        if (res.welcomeGranted) {
          showToast(`🎁 ¡Bienvenido/a ${formatHandle(handle)}! Recibiste +${WELCOME_LOGIN_BONUS} pts de regalo (listos para subir tu ficha).`);
        } else if (gainedFromServer > 0 && prevBalance > 0) {
          showToast(`⚡ ¡Se acreditaron +${gainedFromServer} pts nuevos a tu saldo! Total: ${wallet.points} pts.`);
        }
      }
      if (res.partnerRecord) {
        const list = loadAffiliatesLocal().filter((a) => normalizeHandle(a.handle) !== normalizeHandle(handle));
        list.unshift(res.partnerRecord);
        saveAffiliatesLocal(list);
      } else if (res.hasWallet !== undefined || res.affiliateStats) {
        const cleanH = normalizeHandle(handle);
        saveAffiliatesLocal(loadAffiliatesLocal().filter((a) => normalizeHandle(a.handle) !== cleanH));
        saveAffiliatePayoutsLocal(loadAffiliatePayoutsLocal().filter((p) => normalizeHandle(p.handle) !== cleanH));
      }
      if (Array.isArray(res.partnerReferrals)) {
        const cleanH = normalizeHandle(handle);
        const others = loadReferralsLocal().filter((r) => normalizeHandle(r.inviter) !== cleanH);
        saveReferralsLocal([...res.partnerReferrals, ...others]);
      }
      if (Array.isArray(res.partnerPayouts)) {
        const cleanH = normalizeHandle(handle);
        const othersPo = loadAffiliatePayoutsLocal().filter((p) => normalizeHandle(p.handle) !== cleanH);
        saveAffiliatePayoutsLocal([...res.partnerPayouts, ...othersPo]);
      }
      if (res.affiliateStats) applyServerAffiliateStats(res.affiliateStats);
      if (res.dailyStats) state.dailyStats = res.dailyStats;
      if (typeof res.activeUsers === "number") state.activeUsersCount = Math.max(1, res.activeUsers);
      renderWalletAndStats();
      renderCreators();
      renderMyChannelPanel();
      updateOwnPointsGateUi();
      updateRoleTabsUi();
      renderPartnerSection();
      renderAdminSection();
      if (state.activeVideoCreator) syncVideoActionButtonsState(state.activeVideoCreator);
    }
  } finally {
    state.isSyncingWallet = false;
  }
}

function refreshAutoInviteLink(forceSync = false) {
  if (!els.myHandleInput || !els.generatedLinkPreview) return;
  const activeHandle = state.ytUser?.handle || loadUserHandle() || "";
  const wasCustom = els.myHandleInput.dataset.customEdited === "true";

  if (activeHandle && (forceSync || !wasCustom || !els.myHandleInput.value.trim())) {
    els.myHandleInput.value = formatHandle(activeHandle);
    els.myHandleInput.dataset.customEdited = "";
  } else if (!activeHandle && forceSync && !wasCustom) {
    els.myHandleInput.value = "";
  }

  const currentVal = els.myHandleInput.value.trim();
  if (currentVal && normalizeHandle(currentVal)) {
    const formatted = formatHandle(currentVal);
    els.generatedLinkPreview.textContent = buildReferralUrl(formatted);
    els.generatedLinkPreview.classList.remove("hidden");
  } else {
    els.generatedLinkPreview.textContent = "";
    els.generatedLinkPreview.classList.add("hidden");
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
    els.btnHeroYouTubeLogin.textContent = "1. Conectar mi YouTube";
    els.btnHeroYouTubeLogin.className = "btn btn-primary btn-lg";
  }
  refreshAutoInviteLink(false);
}

async function connectYouTubeAccount(opts = {}) {
  if (!state.googleClientId) {
    showToast("Falta configurar 'googleClientId' en creators.json.");
    return null;
  }
  const forceSelect = Boolean(opts && opts.forceSelect);
  if (els.btnYouTubeLogin) els.btnYouTubeLogin.disabled = true;
  if (els.btnHeroYouTubeLogin) els.btnHeroYouTubeLogin.disabled = true;

  let acquiredToken = "";
  try {
    acquiredToken = await requestYouTubeOAuthToken(forceSelect);
    const res = await fetch(
      "https://www.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true",
      { headers: { Authorization: `Bearer ${acquiredToken}` } }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || "No se pudo leer tu canal de YouTube.");
    }
    const ch = data.items && data.items[0];
    if (!ch) {
      // Limpia el token sin canal para permitir elegir otra cuenta inmediatamente
      state.oauthToken = "";
      try {
        window.google?.accounts?.oauth2?.revoke?.(acquiredToken, () => {});
      } catch {
        // Ignorar
      }
      updateYouTubeAuthUi();
      showToast("Esta cuenta de Google no tiene un canal de YouTube creado. Pulsa 'Conectar YouTube' de nuevo para elegir otra cuenta.");
      return null;
    }

    let userEmail = "";
    try {
      const uiRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${acquiredToken}` },
      });
      if (uiRes.ok) {
        const uiData = await uiRes.json();
        userEmail = String(uiData.email || "").trim().toLowerCase();
      }
    } catch {
      // Ignorar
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

    const effectiveRef = state.referredBy || loadPendingReferralLocal();
    if (effectiveRef && !state.referredBy) {
      state.referredBy = effectiveRef;
    }

    const wBeforeConnect = loadWallet();
    const isBrandNewUserLocal = !wBeforeConnect.welcomeBonusClaimed && Number(wBeforeConnect.ownEarnedPoints || 0) === 0 && !wBeforeConnect.supportedIdsToday.includes("WELCOME_LOGIN");

    if (effectiveRef && isBrandNewUserLocal) {
      if (!wBeforeConnect.referredBy && !wBeforeConnect.referralBonusUnlocked) {
        wBeforeConnect.referredBy = effectiveRef;
        if (wBeforeConnect.lockedPoints === 0) {
          wBeforeConnect.lockedPoints = getExpectedReferralTierLocal(effectiveRef);
        }
        saveWallet(wBeforeConnect, handle);
      }
      registerPendingReferralLocal(effectiveRef, handle, { skipRemote: true });
    }

    const wWelcome = loadWallet();
    let grantedWelcomeLocal = false;
    const isOfflineOnly = !(state.creatorsApiUrl && state.apiAvailable);
    if (isBrandNewUserLocal && isOfflineOnly) {
      wWelcome.welcomeBonusClaimed = true;
      wWelcome.points += WELCOME_LOGIN_BONUS;
      wWelcome.ownEarnedPoints += WELCOME_LOGIN_BONUS;
      wWelcome.supportedIdsToday.push("WELCOME_LOGIN");
      saveWallet(wWelcome, handle);
      grantedWelcomeLocal = true;
    }

    updateYouTubeAuthUi();
    refreshAutoInviteLink(true);
    updateOwnPointsGateUi();
    updateRoleTabsUi();
    renderWalletAndStats();
    renderCreators();
    renderMyChannelPanel();
    renderPartnerSection();
    renderAdminSection();
    if (grantedWelcomeLocal) {
      showToast(`🎁 ¡Bienvenido/a ${handle}! Recibiste +${WELCOME_LOGIN_BONUS} pts de regalo (listos para subir tu ficha).`);
    }
    await syncWalletFromServer(handle, acquiredToken);
    if (isAdminUser()) {
      await refreshAdminFromServer({ silent: true });
    }
    showToast(`✓ Conectado con YouTube: ${handle}`);
    return acquiredToken;
  } catch (err) {
    state.oauthToken = "";
    showToast(err.message || "No se pudo conectar con YouTube. Intenta elegir otra cuenta.");
    return null;
  } finally {
    if (els.btnYouTubeLogin) els.btnYouTubeLogin.disabled = false;
    if (els.btnHeroYouTubeLogin) els.btnHeroYouTubeLogin.disabled = false;
    updateYouTubeAuthUi();
  }
}

function disconnectYouTubeAccount() {
  const prevHandle = getActiveIdentityHandle();
  let savedPts = 0;
  if (prevHandle) {
    const currentW = loadWallet();
    savedPts = Number(currentW.points || 0);
    saveWallet(currentW, prevHandle);
  }
  state.oauthToken = "";
  state.ytUser = null;
  saveYtProfile(null);
  saveFounderSubState({ verified: false, handle: "", method: "" });
  localStorage.removeItem(USER_HANDLE_KEY);
  localStorage.setItem(WALLET_KEY, JSON.stringify(createEmptyWallet()));
  if (els.myHandleInput) {
    els.myHandleInput.dataset.customEdited = "";
    els.myHandleInput.value = "";
  }
  updateYouTubeAuthUi();
  refreshAutoInviteLink(true);
  updateOwnPointsGateUi();
  updateRoleTabsUi();
  renderWalletAndStats();
  renderCreators();
  renderMyChannelPanel();
  renderPartnerSection();
  renderAdminSection();
  showToast(
    prevHandle
      ? `Sesión cerrada. Tus ${savedPts} pts y progreso de ${formatHandle(prevHandle)} quedaron guardados para cuando vuelvas a entrar.`
      : "Sesión desconectada. Tus puntos quedaron guardados."
  );
}

function getPresenceSessionId() {
  try {
    let sid = sessionStorage.getItem("ic_presence_sid");
    if (!sid) {
      sid = `s-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem("ic_presence_sid", sid);
    }
    return sid;
  } catch {
    return `s-${Date.now()}`;
  }
}

function renderActiveUsersCounter() {
  const count = Math.max(1, Number(state.activeUsersCount || 1));
  if (els.activeUsersCount) {
    const dotHtml = '<span class="live-dot-green is-mini" aria-hidden="true"></span>';
    els.activeUsersCount.innerHTML = `${dotHtml}${count.toLocaleString("es-ES")}`;
  }
  if (els.activeUsersDailyMeta) {
    if (state.dailyStats && typeof state.dailyStats.limit === "number") {
      const dCount = Number(state.dailyStats.count || 0);
      const dLimit = Number(state.dailyStats.limit || 10000);
      els.activeUsersDailyMeta.textContent = `Hoy: ${dCount.toLocaleString("es-ES")} / ${dLimit.toLocaleString("es-ES")}`;
    }
  }
}

async function pingActivePresence() {
  renderActiveUsersCounter();
  if (!state.creatorsApiUrl || !state.apiAvailable || state.isPingingPresence) return;
  state.isPingingPresence = true;
  try {
    const sid = getPresenceSessionId();
    const handle = state.ytUser?.handle || loadUserHandle() || "";
    const res = await syncApiAction({ action: "presence_ping", sid, handle });
    if (res && res.ok) {
      if (typeof res.activeUsers === "number") {
        state.activeUsersCount = Math.max(1, res.activeUsers);
      }
      if (res.dailyStats) {
        state.dailyStats = res.dailyStats;
      }
      renderActiveUsersCounter();
    }
  } finally {
    state.isPingingPresence = false;
  }
}

function renderWalletAndStats() {
  renderActiveUsersCounter();
  const wallet = loadWallet();
  const totalSupportsDone = wallet.supportedIdsToday.length;
  const ownPts = Number(wallet.ownEarnedPoints || 0);
  const pct = Math.min(100, Math.round((ownPts / OWN_POINTS_UNLOCK_TARGET) * 100));
  const unlocked = isPublishingUnlocked(wallet);

  if (els.headerPoints) els.headerPoints.textContent = wallet.points;
  if (els.statPointsUser) els.statPointsUser.textContent = `${wallet.points} pts`;
  if (els.statLockedPointsUser) els.statLockedPointsUser.textContent = `${wallet.lockedPoints} pts`;

  if (els.heroAvailBadge) els.heroAvailBadge.textContent = `${wallet.points} pts`;
  if (els.heroLockedBadge) els.heroLockedBadge.textContent = `${wallet.lockedPoints} pts`;
  if (els.heroOwnProgressCount) els.heroOwnProgressCount.textContent = `${ownPts} / ${OWN_POINTS_UNLOCK_TARGET} pts`;
  if (els.heroUnlockProgressFill) els.heroUnlockProgressFill.style.width = `${pct}%`;
  const hasConnected = Boolean(state.ytUser?.handle || loadUserHandle());
  const firstInviteDone = Boolean(wallet.firstInviteBonusClaimed || wallet.supportedIdsToday.some((k) => String(k).startsWith("REF_NEW_REG:") || k === "FIRST_REF_REG"));
  if (els.heroUnlockProgressNote) {
    if (!hasConnected) {
      els.heroUnlockProgressNote.textContent = `Usuario nuevo: +${WELCOME_LOGIN_BONUS} pts de bienvenida al iniciar por 1ra vez.`;
    } else if (unlocked) {
      els.heroUnlockProgressNote.textContent = wallet.first50ReferralClaimed
        ? "✓ Referido nuevo que publique su ficha: +20 pts para ambos."
        : "✓ 1ra ficha de referido: +50 pts ambos (luego +20 pts ambos al publicar).";
    } else {
      els.heroUnlockProgressNote.textContent = `${ownPts} / ${OWN_POINTS_UNLOCK_TARGET} pts propios para publicar tu ficha.`;
    }
  }
  if (els.btnHeroShareTask) {
    els.btnHeroShareTask.textContent = !hasConnected
      ? `Conectar (+${WELCOME_LOGIN_BONUS} pts)`
      : !unlocked
        ? "Ver Vitrina ↓"
        : "+ Subir Ficha Gratis";
  }

  const totalCount = state.manifest?.totalCreators || state.creators.length;
  if (els.statCreators) els.statCreators.textContent = totalCount.toLocaleString("es");
  if (els.statBoosted) {
    els.statBoosted.textContent = state.creators.filter(
      (c) => !isCardFinished(c) && (Number(c.boostQuota || 0) > 0 || Number(c.boostPoints || 0) > 0 || isFounderEntry(c))
    ).length;
  }

  updateOwnPointsGateUi();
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
        state.creators = [...loadLocalCreators().map((c) => ({ ...c, isLocalPreview: true })), ...chunk];
      }
      renderCategories();
      renderCreators();
    });
    els.categoryFilters.appendChild(btn);
  });
}

function isVip200Card(c) {
  if (!c || isFounderEntry(c)) return false;
  return Boolean(c.isVip200 || Number(c.vipTier || 0) >= 200);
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
  const combined = [...vipCards, ...regularCards];
  const combinedPosMap = new Map(combined.map((c, idx) => [String(c.id), idx + 1]));
  const regularPosMap = new Map(regularCards.map((c, idx) => [String(c.id), idx]));
  return { vipCards, regularCards, combined, combinedPosMap, regularPosMap };
}

function getQueueInfo(creator, precomputedOrder = null) {
  if (!creator || isFounderEntry(creator)) return { pos: 0, total: 0, isVip: false, inActiveWindow: true };
  const order = precomputedOrder || getOrderedActiveNonFounderCards();
  const { regularCards, combined, combinedPosMap, regularPosMap } = order;
  const key = String(creator.id);
  const pos = combinedPosMap.get(key);
  const regIdx = regularPosMap.has(key) ? regularPosMap.get(key) : -1;
  const isVip = isVip200Card(creator);
  const inActiveWindow = isVip || regularCards.length <= HIGH_TRAFFIC_THRESHOLD || (regIdx !== -1 && regIdx < HIGH_TRAFFIC_THRESHOLD);
  return {
    pos: pos || combined.length + 1,
    regPos: regIdx === -1 ? regularCards.length + 1 : regIdx + 1,
    total: combined.length,
    isVip,
    inActiveWindow,
  };
}

function computePriorityScore(c) {
  if (isFounderEntry(c)) return 100;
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

function getFilteredCreators(precomputedOrder = null) {
  const q = state.search.trim().toLowerCase();
  const order = precomputedOrder || getOrderedActiveNonFounderCards();
  const orderedIds = order.combinedPosMap || new Map(order.combined.map((c, idx) => [String(c.id), idx + 1]));

  const filtered = state.creators.filter((c) => {
    if (isCardFinished(c)) return false;
    if (state.selectedPlatform !== "all" && getCreatorPlatform(c) !== state.selectedPlatform) return false;
    if (state.selectedCategory !== "Todos" && c.category !== state.selectedCategory) return false;
    if (!q) return true;
    const haystack = `${c.name} ${c.handle} ${c.category} ${c.pitch} ${c.boostGoal || ""} ${getCreatorPlatform(c)}`.toLowerCase();
    return haystack.includes(q);
  });

  // Prioridad #1 para fichas publicadas por el Admin, VIP/Cola en medio, y ficha base del fundador como opción fija
  return [...filtered].sort((a, b) => {
    const aAdminCard = (Boolean(a.isAdminPriority) || isFounderEntry(a));
    const bAdminCard = (Boolean(b.isAdminPriority) || isFounderEntry(b));
    if (aAdminCard && !bAdminCard) return -1;
    if (!aAdminCard && bAdminCard) return 1;
    const posA = orderedIds.get(String(a.id)) || 999999;
    const posB = orderedIds.get(String(b.id)) || 999999;
    return posA - posB;
  });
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
          const ownerWallet = sanitizeWallet(map[ownerH] || createEmptyWallet());
          ownerWallet.points += refundPts;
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
  const orderedData = getOrderedActiveNonFounderCards();
  const activeRegular = orderedData.regularCards.length;
  const highTraffic = activeRegular > HIGH_TRAFFIC_THRESHOLD;
  if (els.queueModeNotice) {
    els.queueModeNotice.className = `queue-mode-notice ${highTraffic ? "is-high-traffic" : ""}`;
    els.queueModeNotice.textContent = highTraffic
      ? `Rotación FIFO activa (${activeRegular} fichas en cola · >10): las 10 más antiguas tienen límite de 30 min (excepto VIP 200 USDT, que permanece fija arriba sin expulsión).`
      : `Cola sin saturación (${activeRegular}/10 fichas activas): permanecen visibles de forma indefinida hasta completar sus objetivos.`;
  }

  const allFiltered = getFilteredCreators(orderedData);
  const visible = allFiltered.slice(0, state.visibleLimit);
  const supportedIds = new Set(loadWallet().supportedIdsToday);
  const founderVerified = loadFounderSubState().verified;

  els.grid.innerHTML = "";

  if (allFiltered.length === 0) {
    els.emptyState.classList.remove("hidden");
    els.loadMoreWrap.classList.add("hidden");
    if (els.firstMembersPrompt) {
      els.firstMembersPrompt.classList.toggle("hidden", state.creators.length > 0);
    }
    return;
  }
  els.emptyState.classList.add("hidden");

  const fragment = document.createDocumentFragment();
  visible.forEach((creator) => {
    const founder = isFounderEntry(creator);
    const vip200 = isVip200Card(creator);
    const qInfo = founder ? null : getQueueInfo(creator, orderedData);
    const isAmbassador = !founder && (creator.tier === "embajador" || Number(creator.referrals || 0) >= 2);
    const supportsReceived = getEffectiveSupports(creator);
    const remainingQuota = Math.max(0, Number(creator.boostQuota || 0) - supportsReceived);
    const isBoosted = !founder && (remainingQuota > 0 || Number(creator.boostPoints || 0) > 0);
    const isSupported = founder ? founderVerified : supportedIds.has(creator.id);
    const platform = getCreatorPlatform(creator);
    const isTikTok = platform === "tiktok";
    const hasVideoId = !isTikTok && Boolean(extractYouTubeId(creator.videoUrl || ""));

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
      founder ? "is-boosted" : vip200 ? "is-vip-200" : isBoosted || isAmbassador ? "is-boosted" : ""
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
    } else if (isTikTok) {
      const ttStage = document.createElement("div");
      ttStage.className = "card-founder-stage is-tiktok-stage";
      ttStage.innerHTML = `
        <div>
          <span>🎵 TIKTOK · REPRODUCTOR 15s (+4 PTS)</span>
          <strong>${escapeHtml(creator.handle)}</strong>
          <small class="muted" style="display:block;margin-top:0.25rem;">▶ Clic para cargar video de TikTok</small>
        </div>
      `;
      ttStage.style.cursor = "pointer";
      ttStage.addEventListener("click", () => openVideoModal(creator));
      card.appendChild(ttStage);
    } else {
      const stage = document.createElement("div");
      stage.className = "card-founder-stage";
      stage.innerHTML = `
        <div>
          <span>PERFIL DE MÚSICA · GANA PUNTOS AQUÍ</span>
          <strong>${escapeHtml(creator.handle)}</strong>
        </div>
      `;
      stage.style.cursor = "pointer";
      stage.addEventListener("click", () => openVideoModal(creator));
      card.appendChild(stage);
    }

    const body = document.createElement("div");
    body.className = "card-body";
    body.innerHTML = `
      <div class="card-badges">
        ${founder ? '<span class="badge badge-collab">Canal Música · +20 Sub / Like / Com. / Vista</span>' : isTikTok ? '<span class="badge badge-tiktok">🎵 TikTok · Solo Vistas 15s</span>' : '<span class="badge badge-yt">▶ YouTube</span>'}
        ${vip200 ? '<span class="badge badge-vip">VIP 200 USDT · Sin Límite</span>' : ""}
        ${!founder && qInfo ? `<span class="badge badge-queue-pos">Cola #${qInfo.pos}</span>` : ""}
        ${remainingQuota > 0 ? `<span class="badge badge-founder">⚡ ${remainingQuota} turnos activos</span>` : isBoosted ? '<span class="badge badge-founder">⚡ Impulsado</span>' : ""}
        ${minsLeftBadge}
        <span class="badge">${escapeHtml(creator.category)}</span>
      </div>
      <div class="card-title-row">
        <div>
          <h3>${escapeHtml(creator.name)}</h3>
          <span class="card-handle">${escapeHtml(creator.handle)}</span>
        </div>
        <span class="karma-pill">${founder ? "Tareas 20+ pts" : `${supportsReceived} apoyos`}</span>
      </div>
      ${creator.boostGoal ? `<p class="boost-goal-tag">${escapeHtml(creator.boostGoal)}</p>` : ""}
      <p class="card-pitch">${escapeHtml(creator.pitch)}</p>
      <div class="card-actions">
        <button type="button" class="btn ${isSupported ? "btn-supported" : "btn-secondary"} btn-watch">
          ${founder
            ? isSupported
              ? "✓ Acciones en @JeydedMusic"
              : "⚡ Ganar Puntos (+20 Sub / +6 / +4)"
            : isSupported
              ? "✓ Vista verificada"
              : isTikTok
                ? "🎵 Ver TikTok 15s (+4 pts)"
                : "▶ Ver y Ganar (+4/+6/+4)"}
        </button>
        <a href="${escapeAttr(isTikTok ? (creator.channelUrl || creator.videoUrl) : buildSubscribeUrl(creator.channelUrl))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-channel-sub">
          ${founder ? "Ir / Suscribirme ↗" : isTikTok ? "Abrir TikTok ↗" : "Ir al Canal ↗"}
        </a>
      </div>
      <div class="card-utility-row">
        <button type="button" class="link-btn btn-copy-share">🔗 Compartir ficha</button>
        ${creator.openToCollab && !founder ? '<button type="button" class="link-btn btn-collab-msg">🤝 Idea colab</button>' : ""}
        ${isOwnCard(creator) ? '<button type="button" class="link-btn link-btn-danger btn-remove-local">✕ Quitar</button>' : ""}
      </div>
    `;

    body.querySelector(".btn-watch").addEventListener("click", () => openVideoModal(creator));

    body.querySelector(".btn-copy-share").addEventListener("click", async () => {
      const shareUrl = buildReferralUrl(creator.handle);
      try {
        await navigator.clipboard.writeText(
          `Mira el canal ${creator.name} (${creator.handle}) en ImpulsaCreadores: ${shareUrl}`
        );
        showToast(`✓ Enlace de ${creator.handle} copiado.`);
      } catch {
        showToast(`Link: ${shareUrl}`);
      }
    });

    const collabBtn = body.querySelector(".btn-collab-msg");
    if (collabBtn) {
      collabBtn.addEventListener("click", async () => {
        const msg = `Hola ${creator.name}, te vi en ImpulsaCreadores. Vi tu video y me gustaría proponer una colaboración de ${creator.category}.`;
        try {
          await navigator.clipboard.writeText(msg);
          showToast("✓ Mensaje de colaboración copiado.");
        } catch {
          showToast("Abre su canal y déjale un comentario.");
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
    els.showingCount.textContent = `Mostrando ${visible.length} de ${totalLabel.toLocaleString("es")} canales`;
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
  if (state.gsiLoadPromise) return state.gsiLoadPromise;
  state.gsiLoadPromise = new Promise((resolve, reject) => {
    const existingTag = document.querySelector('script[src^="https://accounts.google.com/gsi/client"]');
    if (existingTag) {
      const started = Date.now();
      const poll = () => {
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          resolve(window.google.accounts.oauth2);
          return;
        }
        if (Date.now() - started > 8000) {
          state.gsiLoadPromise = null;
          reject(new Error("Tiempo de espera agotado cargando Google Identity Services."));
          return;
        }
        setTimeout(poll, 80);
      };
      poll();
      return;
    }
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client";
    tag.async = true;
    tag.defer = true;
    tag.onload = () => resolve(window.google.accounts.oauth2);
    tag.onerror = () => {
      state.gsiLoadPromise = null;
      reject(new Error("No se pudo cargar Google Identity Services (revisa tu bloqueador o conexión)."));
    };
    document.head.appendChild(tag);
  });
  return state.gsiLoadPromise;
}

function requestYouTubeOAuthToken(forceSelect = false) {
  if (!forceSelect && state.oauthToken) return Promise.resolve(state.oauthToken);
  if (forceSelect) state.oauthToken = "";
  if (!state.googleClientId) {
    return Promise.reject(new Error("Falta configurar googleClientId en creators.json."));
  }

  const runTokenPopup = (oauth2) =>
    new Promise((resolve, reject) => {
      let settled = false;
      const client = oauth2.initTokenClient({
        client_id: state.googleClientId,
        scope: "https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/userinfo.email",
        callback: (resp) => {
          if (settled) return;
          settled = true;
          if (resp && resp.access_token) {
            state.oauthToken = resp.access_token;
            resolve(resp.access_token);
          } else {
            state.oauthToken = "";
            reject(new Error("No se otorgó permiso de lectura en YouTube."));
          }
        },
        error_callback: (err) => {
          if (settled) return;
          settled = true;
          state.oauthToken = "";
          const errType = String(err?.type || "");
          if (errType === "popup_failed_to_open") {
            reject(
              new Error(
                `Tu navegador o bloqueador impidió abrir la ventana de Google en ${window.location.host}. Permite ventanas emergentes (popups) e inténtalo de nuevo.`
              )
            );
          } else if (errType === "popup_closed") {
            reject(
              new Error(
                `Ventana de Google cerrada antes de finalizar. Si Google mostró error de origen o acceso bloqueado, agrega ${window.location.origin} en Orígenes autorizados de Google Cloud Console.`
              )
            );
          } else {
            reject(
              new Error(
                `No se pudo completar el inicio con Google (${errType || "cancelado"}). Verifica que ${window.location.origin} esté autorizado.`
              )
            );
          }
        },
      });
      // En móviles/Chrome la apertura del popup debe ejecutarse inmediatamente dentro del evento de clic
      client.requestAccessToken({ prompt: forceSelect ? "select_account" : "" });
    });

  const readyOauth2 = window.google && window.google.accounts && window.google.accounts.oauth2;
  if (readyOauth2) {
    return runTokenPopup(readyOauth2);
  }
  return loadGoogleOAuthScript().then((oauth2) => runTokenPopup(oauth2));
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
    els.retentionLabel.innerHTML = "✓ Vista de 15s+ verificada para este video.";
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

  const isTikTokMode = state.activeVideoPlatform === "tiktok";
  const isExternalActive = Boolean(
    state.externalOpenedAt > 0 &&
      state.activeVideoCreator &&
      String(state.externalCreatorId) === String(state.activeVideoCreator.id)
  );
  const isPlaying =
    (isTikTokMode && !document.hidden) ||
    (state.ytPlayer &&
      typeof state.ytPlayer.getPlayerState === "function" &&
      state.ytPlayer.getPlayerState() === 1 &&
      !document.hidden) ||
    isExternalActive;

  els.retentionTimerText.textContent = isPlaying ? `▶ ${remaining}s` : `⏸ ${remaining}s`;
  if (isExternalActive) {
    els.retentionLabel.innerHTML = isTikTokMode
      ? `🎵 Viendo en TikTok: faltan <strong>${remaining}s</strong>`
      : `🎧 Escuchando en tu YouTube conectado: faltan <strong>${remaining}s</strong>`;
  } else if (isTikTokMode) {
    els.retentionLabel.innerHTML = `🎵 Reproductor TikTok activo (límite 15s): faltan <strong>${remaining}s</strong>`;
  } else {
    els.retentionLabel.innerHTML = isPlaying
      ? `▶ Reproduciendo en vivo: faltan <strong>${remaining}s</strong>`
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
    } else if (state.activeVideoPlatform === "tiktok") {
      if (!document.hidden) {
        state.watchElapsed = Math.min(WATCH_SECONDS, state.watchElapsed + 1);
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

async function startVerifiedVideoPlayer(videoId, alreadySupported, platform = "youtube", creator = null) {
  stopWatchTimer();
  state.activeVideoPlatform = platform;
  state.watchElapsed = 0;
  state.lastMediaTime = 0;
  state.externalOpenedAt = 0;
  state.externalCreatorId = "";
  els.ytPlayerMount.innerHTML = "";
  if (els.videoPlayerWrap) {
    els.videoPlayerWrap.classList.toggle("is-tiktok-frame", platform === "tiktok");
  }
  updateRetentionUi(alreadySupported);

  if (platform === "tiktok") {
    const ttId = extractTikTokId(creator?.videoUrl || "");
    if (ttId) {
      if (els.videoPlayerWrap) els.videoPlayerWrap.classList.remove("hidden");
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.tiktok.com/embed/v2/${ttId}?lang=es`;
      iframe.allow = "autoplay; encrypted-media; fullscreen";
      iframe.allowFullscreen = true;
      iframe.title = `Video de TikTok de ${creator?.name || ""}`;
      els.ytPlayerMount.appendChild(iframe);
    } else {
      if (els.videoPlayerWrap) els.videoPlayerWrap.classList.add("hidden");
      els.retentionLabel.textContent = "🎵 Abre el enlace corto en TikTok para reproducir 15s y volver a reclamar.";
    }
    ensureWatchLoopRunning(alreadySupported);
    return;
  }

  if (!videoId) {
    if (els.videoPlayerWrap) els.videoPlayerWrap.classList.add("hidden");
    els.retentionLabel.textContent = "🎧 Abre el canal en YouTube (botón derecho) para sumar 15s, suscribirte (+20), dar Like (+4) o comentar (+6).";
    return;
  }

  if (els.videoPlayerWrap) els.videoPlayerWrap.classList.remove("hidden");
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
    els.retentionLabel.textContent = "🎧 Si no reproduce aquí, abre en YouTube con tu cuenta conectada para contar los 15s afuera.";
  }
}

function getCreatorChannelId(creator) {
  if (!creator) return "";
  if (creator.channelId) return String(creator.channelId).trim();
  const url = String(creator.channelUrl || "").trim();
  const chMatch = url.match(/\/channel\/(UC[a-zA-Z0-9_-]+)/);
  if (chMatch) return chMatch[1];
  if (isFounderEntry(creator) && state.founder?.channelId) return String(state.founder.channelId).trim();
  return "";
}

function getCreatorActionTargetKey(creator) {
  if (!creator) return "";
  const videoId = extractYouTubeId(creator.videoUrl || "");
  if (videoId) return videoId;
  const chId = getCreatorChannelId(creator);
  if (chId) return `CH_${chId}`;
  return `ID_${creator.id}`;
}

function syncVideoActionButtonsState(creator) {
  if (!creator) return;
  const platform = getCreatorPlatform(creator);
  const isTikTok = platform === "tiktok";
  const supported = loadWallet().supportedIdsToday || [];
  const targetKey = getCreatorActionTargetKey(creator);
  const commentDone = supported.includes(`COMMENT:${targetKey}`);
  const likeDone = supported.includes(`LIKE:${targetKey}`);

  if (els.btnVerifyComment) {
    els.btnVerifyComment.classList.toggle("hidden", isTikTok);
    els.btnVerifyComment.disabled = commentDone;
    els.btnVerifyComment.textContent = commentDone
      ? "✓ Comentario Verificado (+6 pts)"
      : "💬 Comprobar Comentario (+6 pts)";
  }
  if (els.btnVerifyLike) {
    els.btnVerifyLike.classList.toggle("hidden", isTikTok);
    els.btnVerifyLike.disabled = likeDone;
    els.btnVerifyLike.textContent = likeDone
      ? "✓ Like Verificado (+4 pts)"
      : "👍 Comprobar Like (+4 pts)";
  }
}

function openVideoModal(creator) {
  state.activeVideoCreator = creator;
  const platform = getCreatorPlatform(creator);
  const isTikTok = platform === "tiktok";
  const videoId = isTikTok ? extractTikTokId(creator.videoUrl || "") : extractYouTubeId(creator.videoUrl || "");
  const isFounder = isFounderEntry(creator);
  const alreadySupported = loadWallet().supportedIdsToday.includes(creator.id);
  const verifyBox = document.getElementById("videoApiVerifyBox");

  els.videoModalTitle.textContent = `${creator.name} (${creator.handle})`;
  els.videoModalSubtitle.textContent = creator.pitch || "";
  els.videoYoutubeLink.href = safeHttpUrl(creator.videoUrl || creator.channelUrl);
  els.videoYoutubeLink.textContent = isTikTok
    ? "Abrir Video en TikTok ↗"
    : videoId
      ? "Abrir Video en YouTube ↗"
      : "Abrir Canal en YouTube ↗";
  if (els.videoVerifyStatus) els.videoVerifyStatus.classList.add("hidden");
  if (verifyBox) verifyBox.classList.toggle("hidden", isTikTok);

  if (els.btnVerifySubAction) {
    els.btnVerifySubAction.classList.toggle("hidden", isTikTok || !isFounder);
    const subOk = loadFounderSubState().verified;
    els.btnVerifySubAction.textContent = subOk ? "✓ Suscripción Verificada (+20 pts)" : "🔔 Verificar Suscripción (+20 pts)";
    els.btnVerifySubAction.disabled = subOk;
  }
  syncVideoActionButtonsState(creator);

  els.videoModal.classList.remove("hidden");
  startVerifiedVideoPlayer(videoId, alreadySupported, platform, creator);
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("hidden");
  if (modalId === "videoModal") {
    stopWatchTimer();
    els.ytPlayerMount.innerHTML = "";
    if (els.videoPlayerWrap) els.videoPlayerWrap.classList.remove("is-tiktok-frame");
    state.activeVideoCreator = null;
  }
}

function syncJoinPlatformUi() {
  const platform = String(els.fPlatform?.value || "youtube").toLowerCase();
  const isTikTok = platform === "tiktok";
  if (els.fHandleLabel) els.fHandleLabel.textContent = isTikTok ? "Usuario de TikTok (@usuario) *" : "Handle (@usuario) *";
  if (els.fHandle) els.fHandle.placeholder = isTikTok ? "@tutiktok" : "@tucanal";
  if (els.fChannelUrlLabel) els.fChannelUrlLabel.textContent = isTikTok ? "Enlace de tu perfil de TikTok *" : "Enlace de tu canal de YouTube *";
  if (els.fChannelUrl) els.fChannelUrl.placeholder = isTikTok ? "https://www.tiktok.com/@tutiktok" : "https://www.youtube.com/@tucanal";
  if (els.fVideoUrlLabel) els.fVideoUrlLabel.textContent = isTikTok ? "Enlace del video de TikTok *" : "Enlace de tu video destacado *";
  if (els.fVideoUrl) els.fVideoUrl.placeholder = isTikTok ? "https://www.tiktok.com/@usuario/video/741..." : "https://www.youtube.com/watch?v=...";
  if (els.formVideoError) {
    els.formVideoError.textContent = isTikTok
      ? "⚠ Pega un enlace válido de video de TikTok (ej. https://www.tiktok.com/@usuario/video/123... o vm.tiktok.com/...)."
      : "⚠ Pega el enlace de un video específico (watch?v=..., youtu.be/... o /shorts/...), no el enlace general del canal.";
  }
  if (els.fTikTokCompensateNote) els.fTikTokCompensateNote.classList.toggle("hidden", !isTikTok);
  if (els.fRedeemType) {
    els.fRedeemType.innerHTML = isTikTok
      ? '<option value="0.3333|Vistas TikTok 15s|3">🎵 Vistas TikTok 15s (1 pt = 3 vistas)</option>'
      : [
          '<option value="2|Vistas Reales">👁️ Vistas Reales YouTube (2 pts c/u)</option>',
          '<option value="3|Likes Reales">👍 Likes Reales YouTube (3 pts c/u)</option>',
          '<option value="5|Comentarios Reales">💬 Comentarios Reales YouTube (5 pts c/u)</option>',
          '<option value="10|Suscriptores Afines">🔔 Suscriptores Afines YouTube (10 pts c/u)</option>',
        ].join("");
  }
  updateFormRedeemPreview();
}

function getFormRedeemCalc() {
  const [unitStr, label, perPtStr] = String(els.fRedeemType?.value || "2|Vistas Reales").split("|");
  const perPt = Math.max(0, Number(perPtStr || 0));
  const requestedPts = Math.max(0, Math.floor(Number(els.fRedeemPoints?.value || 0)));
  if (perPt > 1) {
    return {
      unitCost: 1,
      perPt,
      label,
      requestedPts,
      units: requestedPts * perPt,
      usedPts: requestedPts,
      leftoverPts: 0,
    };
  }
  const unitCost = Math.max(1, Number(unitStr || 2));
  const units = Math.floor(requestedPts / unitCost);
  const usedPts = units * unitCost;
  const leftoverPts = requestedPts - usedPts;
  return { unitCost, perPt: 1, label, requestedPts, units, usedPts, leftoverPts };
}

function updateFormRedeemPreview() {
  const wallet = loadWallet();
  if (els.formWalletBalance) {
    els.formWalletBalance.textContent = `Disponibles: ${wallet.points} pts`;
  }
  const founderBypass = isAdminUser();
  const noPoints = !founderBypass && Number(wallet.points || 0) <= 0;

  if (els.fRedeemType) els.fRedeemType.disabled = noPoints;
  if (els.fRedeemPoints) {
    els.fRedeemPoints.disabled = noPoints;
    if (noPoints) els.fRedeemPoints.value = "0";
  }
  document.querySelectorAll(".btn-chip-pts").forEach((chip) => {
    chip.disabled = noPoints;
  });
  if (els.formZeroPointsNotice) {
    els.formZeroPointsNotice.classList.toggle("hidden", !noPoints);
  }

  if (!els.fRedeemEquivalence) return;

  if (noPoints) {
    els.fRedeemEquivalence.className = "form-eq-preview is-error";
    els.fRedeemEquivalence.innerHTML =
      "🔒 Canje bloqueado: tu saldo disponible es <strong>0 pts</strong>. Gana puntos gratis o adquiere un paquete para poder canjear al crear tu ficha.";
    return;
  }

  const { unitCost, perPt, label, requestedPts, units, usedPts, leftoverPts } = getFormRedeemCalc();
  const minPts = String(els.fPlatform?.value || "youtube").toLowerCase() === "tiktok" ? 1 : 2;

  if (requestedPts === 0) {
    if (!founderBypass) {
      els.fRedeemEquivalence.className = "form-eq-preview is-error";
      els.fRedeemEquivalence.innerHTML =
        `⚠ Para publicar tu ficha debes aplicar al menos <strong>${minPts} punto${minPts > 1 ? "s" : ""}</strong> (ej. 10 o 20 pts). Solo el Administrador puede publicar sin puntos.`;
      return;
    }
    els.fRedeemEquivalence.className = "form-eq-preview";
    els.fRedeemEquivalence.innerHTML = "Modo Admin (<strong>0 pts</strong>): se publica sin costo y con prioridad #1.";
    return;
  }

  if (units === 0) {
    els.fRedeemEquivalence.className = "form-eq-preview is-error";
    els.fRedeemEquivalence.innerHTML = `Con <strong>${requestedPts} pts</strong> aún no alcanza para 1 unidad de ${escapeHtml(label)} (cuesta <strong>${unitCost} pts</strong> c/u).`;
    return;
  }

  const insufficient = !founderBypass && usedPts > wallet.points;
  els.fRedeemEquivalence.className = insufficient ? "form-eq-preview is-error" : "form-eq-preview";
  const leftoverNote =
    perPt > 1
      ? ` (${usedPts.toLocaleString("es")} pts exactos · ${perPt} vistas por punto)`
      : leftoverPts > 0
        ? ` (se usan <strong>${usedPts} pts</strong> y ${leftoverPts} pt${leftoverPts > 1 ? "s" : ""} queda${leftoverPts > 1 ? "n" : ""} en tu saldo)`
        : ` (${usedPts} pts exactos)`;

  els.fRedeemEquivalence.innerHTML = insufficient
    ? `⚠ <strong>${requestedPts} pts</strong> equivalen a <strong>${units} ${escapeHtml(label)}</strong>, pero tienes <strong>${wallet.points} pts disponibles</strong>.`
    : `⚡ <strong>${requestedPts} puntos</strong> equivalen a <strong>${units} ${escapeHtml(label)}</strong>${leftoverNote}.`;
}

function openJoinModal() {
  const activeH = state.ytUser?.handle || loadUserHandle() || "";
  if (activeH && state.creatorsApiUrl && state.apiAvailable) {
    syncWalletFromServer(activeH, state.oauthToken || "");
  }
  els.submissionResult.classList.add("hidden");
  els.formThumbPreview.classList.add("hidden");
  if (state.referredBy && els.fInvitedBy && !els.fInvitedBy.value) {
    els.fInvitedBy.value = state.referredBy;
  }
  const wallet = loadWallet();
  if (els.fRedeemPoints) {
    const defaultPts = wallet.points >= 20 ? 20 : wallet.points;
    els.fRedeemPoints.value = String(defaultPts);
  }
  updateOwnPointsGateUi();
  syncJoinPlatformUi();
  updateFormRedeemPreview();
  els.joinModal.classList.remove("hidden");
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
    return { ok: false, error: "No se pudo localizar el canal en YouTube." };
  }

  const subData = await ytDirectGet(
    `subscriptions?part=snippet&mine=true&forChannelId=${encodeURIComponent(founderId)}`,
    accessToken
  );
  if (!subData.items || subData.items.length === 0) {
    return {
      ok: false,
      error: `Tu cuenta (${state.ytUser?.handle || "YouTube"}) aún no está suscrita a @JeydedMusic. Suscríbete primero y reintenta.`,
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

async function getRecentChannelVideoIdsDirect(channelId, accessToken) {
  if (!channelId) return [];
  let uploadsId = /^UC[a-zA-Z0-9_-]+$/.test(channelId) ? `UU${channelId.slice(2)}` : "";
  try {
    const chData = await ytDirectGet(`channels?part=contentDetails&id=${encodeURIComponent(channelId)}`, accessToken);
    const foundUploads = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (foundUploads) uploadsId = foundUploads;
  } catch {
    // Usar fallback UU
  }
  if (!uploadsId) return [];
  try {
    const plData = await ytDirectGet(
      `playlistItems?part=contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=15`,
      accessToken
    );
    return (plData.items || [])
      .map((it) => it?.contentDetails?.videoId || "")
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function verifyVideoActionsDirectOAuth({ accessToken, videoId, channelId, targetChannelHandle, targetKey, checkComment, checkLike }) {
  const wallet = loadWallet();
  let awarded = 0;
  const verifiedActions = [];
  const errors = [];
  const claimIdKey = targetKey || videoId || `CH_${channelId}`;

  let resolvedChannelId = channelId || "";
  if (!videoId && !resolvedChannelId && targetChannelHandle) {
    try {
      const chRes = await ytDirectGet(`channels?part=id&forHandle=${encodeURIComponent(targetChannelHandle)}`, accessToken);
      resolvedChannelId = chRes.items?.[0]?.id || "";
    } catch {
      // Ignorar
    }
  }

  const recentIdsPromise = !videoId && resolvedChannelId
    ? getRecentChannelVideoIdsDirect(resolvedChannelId, accessToken)
    : Promise.resolve(videoId ? [videoId] : []);

  if (checkComment) {
    const claimKey = `COMMENT:${claimIdKey}`;
    if (wallet.supportedIdsToday.includes(claimKey)) {
      errors.push("Ya reclamaste el comentario de este canal/video.");
    } else {
      try {
        const myId = state.ytUser?.id || "";
        const myHandleNorm = normalizeHandle(state.ytUser?.handle || "");
        const inspectThreads = (items) => {
          let foundValid = false;
          let tooShort = false;
          for (const item of items || []) {
            const top = item?.snippet?.topLevelComment?.snippet;
            if (!top) continue;
            const authorId = top.authorChannelId?.value || "";
            const authorName = normalizeHandle(top.authorDisplayName || "");
            if ((myId && authorId === myId) || (myHandleNorm && authorName === myHandleNorm)) {
              const text = String(top.textOriginal || top.textDisplay || "").trim();
              if (text.split(/\s+/).length >= 3) {
                foundValid = true;
                break;
              }
              tooShort = true;
            }
          }
          return { foundValid, tooShort };
        };

        let result = { foundValid: false, tooShort: false };
        if (videoId) {
          const data = await ytDirectGet(
            `commentThreads?part=snippet&videoId=${encodeURIComponent(videoId)}&maxResults=100&order=time`,
            accessToken
          );
          result = inspectThreads(data.items);
        } else if (resolvedChannelId) {
          try {
            const data = await ytDirectGet(
              `commentThreads?part=snippet&allThreadsRelatedToChannelId=${encodeURIComponent(resolvedChannelId)}&maxResults=100`,
              accessToken
            );
            result = inspectThreads(data.items);
          } catch {
            // Continuar con videos recientes
          }
          if (!result.foundValid && !result.tooShort) {
            const recentIds = await recentIdsPromise;
            for (const vid of recentIds.slice(0, 3)) {
              const vData = await ytDirectGet(
                `commentThreads?part=snippet&videoId=${encodeURIComponent(vid)}&maxResults=100&order=time`,
                accessToken
              );
              result = inspectThreads(vData.items);
              if (result.foundValid || result.tooShort) break;
            }
          }
        }

        if (result.foundValid) {
          wallet.supportedIdsToday.push(claimKey);
          awarded += 6;
          verifiedActions.push("Comentario (+6 pts)");
        } else if (result.tooShort) {
          errors.push("Tu comentario es muy corto; escribe al menos 3 palabras.");
        } else {
          errors.push("Todavía no aparece tu comentario (mín. 3 palabras) en este canal/video.");
        }
      } catch (err) {
        errors.push(err.message || "No se pudo consultar comentarios.");
      }
    }
  }

  if (checkLike) {
    const claimKey = `LIKE:${claimIdKey}`;
    if (wallet.supportedIdsToday.includes(claimKey)) {
      errors.push("Ya reclamaste el Like de este canal/video.");
    } else {
      try {
        const idsToCheck = videoId ? [videoId] : (await recentIdsPromise).slice(0, 15);
        if (!idsToCheck.length) {
          errors.push("No se encontraron videos públicos recientes en el canal para comprobar el Like.");
        } else {
          const data = await ytDirectGet(`videos/getRating?id=${encodeURIComponent(idsToCheck.join(","))}`, accessToken);
          const liked = (data.items || []).some((it) => it?.rating === "like");
          if (liked) {
            wallet.supportedIdsToday.push(claimKey);
            awarded += 4;
            verifiedActions.push("Like (+4 pts)");
          } else {
            errors.push("Aún no diste Like a un video de este canal con tu cuenta conectada.");
          }
        }
      } catch (err) {
        errors.push(err.message || "No se pudo comprobar tu Like.");
      }
    }
  }

  if (awarded > 0) saveWallet(wallet);

  return {
    ok: awarded > 0,
    points: awarded,
    verifiedActions,
    error: errors.join(" "),
  };
}

async function runModalFounderSubVerification() {
  let accessToken = state.oauthToken || "";
  if (!accessToken) {
    accessToken = (await connectYouTubeAccount()) || "";
  }
  const rawHandle = String(els.verifyActionHandle?.value || state.ytUser?.handle || loadUserHandle() || "").trim();
  const effectiveHandle = formatHandle(rawHandle);

  if (!effectiveHandle && !accessToken) {
    showBoxStatus(els.videoVerifyStatus, "Conéctate con YouTube o escribe tu @usuario para verificar la suscripción.", true);
    return;
  }

  if (els.btnVerifySubAction) {
    els.btnVerifySubAction.disabled = true;
    els.btnVerifySubAction.textContent = "Verificando...";
  }

  let res = null;
  if (state.creatorsApiUrl && state.apiAvailable) {
    res = await syncApiAction({
      action: "verify_founder_sub",
      handle: effectiveHandle,
      accessToken,
    });
  }
  if (!res && accessToken) {
    try {
      res = await verifyFounderSubDirectOAuth(accessToken);
    } catch (err) {
      res = { ok: false, error: err.message || "Error verificando suscripción." };
    }
  }

  if (!res) {
    if (els.btnVerifySubAction) {
      els.btnVerifySubAction.disabled = false;
      els.btnVerifySubAction.textContent = "🔔 Verificar Suscripción (+20 pts)";
    }
    showBoxStatus(els.videoVerifyStatus, "Conéctate con YouTube arriba para verificar la suscripción directamente.", true);
    return;
  }

  if (!res.ok) {
    if (els.btnVerifySubAction) {
      els.btnVerifySubAction.disabled = false;
      els.btnVerifySubAction.textContent = "🔔 Verificar Suscripción (+20 pts)";
    }
    showBoxStatus(els.videoVerifyStatus, res.error || "Aún no aparece la suscripción a @JeydedMusic.", true);
    return;
  }

  const walletForSub = loadWallet();
  walletForSub.founderSubVerified = true;
  saveWallet(walletForSub, effectiveHandle);
  saveFounderSubState({ verified: true, handle: effectiveHandle, method: res.method || "YouTube API" });
  if (els.btnVerifySubAction) {
    els.btnVerifySubAction.disabled = true;
    els.btnVerifySubAction.textContent = "✓ Suscripción Verificada (+20 pts)";
  }
  if (Number(res.points || 0) > 0 || typeof res.balance === "number") {
    creditVerifiedPoints("founder-main", Number(res.points || 0), false, res.balance, true);
  }
  showBoxStatus(
    els.videoVerifyStatus,
    res.alreadyClaimed
      ? "✓ Suscripción ya reclamada previamente."
      : `✓ ¡Suscripción verificada! Ganaste +${res.points} puntos propios.`
  );
}

async function runVideoActionVerification({ checkComment, checkLike }) {
  if (!state.activeVideoCreator) return;
  const creator = state.activeVideoCreator;
  if (getCreatorPlatform(creator) === "tiktok") {
    showBoxStatus(els.videoVerifyStatus, "En TikTok solo se verifican vistas de 15s (3 vistas por punto).", true);
    return;
  }

  const videoId = extractYouTubeId(creator.videoUrl || "");
  const channelId = getCreatorChannelId(creator);
  const targetChannelHandle = creator.handle || "";
  const targetKey = getCreatorActionTargetKey(creator);
  if (!videoId && !channelId && !targetChannelHandle) {
    showBoxStatus(els.videoVerifyStatus, "Este perfil no tiene canal o video de YouTube configurado.", true);
    return;
  }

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
      showBoxStatus(els.videoVerifyStatus, "Inicia sesión con YouTube para comprobar acciones en tiempo real.", true);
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
      channelId,
      targetChannelHandle,
      creatorId: creator.id,
      handle: state.ytUser?.handle || handle,
      checkComment,
      checkLike,
      accessToken,
    });
  }

  if (!res && accessToken) {
    res = await verifyVideoActionsDirectOAuth({
      accessToken,
      videoId,
      channelId,
      targetChannelHandle,
      targetKey,
      checkComment,
      checkLike,
    });
  }

  if (!res) {
    showBoxStatus(els.videoVerifyStatus, "Conéctate con YouTube para comprobar esta acción.", true);
    return;
  }

  if (res.ok && Number(res.points || 0) > 0) {
    const wallet = loadWallet();
    if (checkComment && !wallet.supportedIdsToday.includes(`COMMENT:${targetKey}`)) {
      wallet.supportedIdsToday.push(`COMMENT:${targetKey}`);
      saveWallet(wallet);
    }
    if (checkLike && !wallet.supportedIdsToday.includes(`LIKE:${targetKey}`)) {
      wallet.supportedIdsToday.push(`LIKE:${targetKey}`);
      saveWallet(wallet);
    }
    creditVerifiedPoints(creator.id, Number(res.points), false, res.balance, true);
    syncVideoActionButtonsState(creator);
    showBoxStatus(
      els.videoVerifyStatus,
      `✓ ¡Verificado en YouTube! ${res.verifiedActions.join(", ")} acreditado a tus puntos propios.`
    );
  } else {
    showBoxStatus(els.videoVerifyStatus, res.error || "No se encontró la acción en YouTube.", true);
  }
}

/* ==================== PASARELA DE PAGO (SOLO RED BEP-20 + FEE TOLERANCE) ==================== */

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

function openPaymentModal(pack) {
  const walletAddr = state.paymentConfig?.bep20Wallet || DEFAULT_BEP20_WALLET;
  const estFee = Number(pack.networkFee || pack.estimatedFee || state.paymentConfig?.estimatedNetworkFeeUsdt || 0.29);
  const totalToSend = Number(pack.totalToSend || (pack.usdt + estFee));
  const minNet = Number(pack.minNetUsdt || Math.max(1, pack.usdt - 0.05));
  const orderId = `ORD-${pack.usdt}-${Date.now().toString().slice(-6)}`;

  state.activePaymentOrder = {
    orderId,
    packId: pack.id,
    usdt: pack.usdt,
    networkFee: estFee,
    totalToSend,
    minNetUsdt: minNet,
    points: pack.points,
    subsEq: pack.subsEq,
    vip: Boolean(pack.vip),
    status: "pending",
  };

  if (els.payPackLabel) {
    els.payPackLabel.textContent = `${pack.usdt} USDT netos → ${pack.points.toLocaleString("es")} puntos${pack.vip ? " (VIP)" : ""}`;
  }
  if (els.payOrderId) els.payOrderId.textContent = orderId;
  if (els.payExactAmount) els.payExactAmount.textContent = `${totalToSend.toFixed(2)} USDT`;
  if (els.payWalletAddress) els.payWalletAddress.textContent = walletAddr;
  if (els.payTxInput) els.payTxInput.value = "";
  if (els.payFeedback) els.payFeedback.classList.add("hidden");
  if (els.payStatusBadge) {
    els.payStatusBadge.textContent = "⏳ Esperando depósito BEP-20";
    els.payStatusBadge.className = "pay-status-badge";
  }

  if (els.payFeeToleranceBox) {
    els.payFeeToleranceBox.innerHTML = `
      <div><strong>Comisión BEP-20 cubierta por el comprador:</strong></div>
      <div>• Plan neto: <strong>${pack.usdt.toFixed(2)} USDT</strong> + Comisión red BEP-20 est.: <strong>${estFee.toFixed(2)} USDT</strong> = <strong>Total a enviar: ${totalToSend.toFixed(2)} USDT</strong>.</div>
      <div>• Deben llegar al menos <strong>${pack.usdt.toFixed(2)} USDT netos</strong> (margen mínimo técnico ${minNet.toFixed(2)} USDT) a la billetera para aprobar automáticamente y acreditar los ${pack.points.toLocaleString("es")} pts.</div>
    `;
  }

  const viewsEq = Math.floor(pack.points / 2);
  const tiktokViewsEq = pack.points * 3;
  const likesEq = Math.floor(pack.points / 3);
  const commentsEq = Math.floor(pack.points / 5);
  const permanencyRule = pack.vip
    ? "Privilegio VIP (200 USDT): exento del límite de 30 minutos y rotación; permanece prioritario arriba hasta completar sus 5.000 pts."
    : "Regla de cola: con ≤10 fichas activas permanece indefinida. Con >10 fichas entra en bloque FIFO de 30 min (solo se descuentan puntos consumidos; si consume 0 pts se retira con reembolso).";

  if (els.payBreakdownBox) {
    els.payBreakdownBox.innerHTML = `
      <div><strong>Desglose de ${pack.points.toLocaleString("es")} puntos (elige YouTube o TikTok al crear tu ficha):</strong></div>
      <div>• <strong>YouTube:</strong> hasta <strong>${pack.subsEq.toLocaleString("es")} suscriptores</strong> (10 pts) · <strong>${commentsEq.toLocaleString("es")} comentarios</strong> (5 pts) · <strong>${likesEq.toLocaleString("es")} likes</strong> (3 pts) · <strong>${viewsEq.toLocaleString("es")} vistas</strong> (2 pts)</div>
      <div>• <strong>TikTok (Solo Vistas 15s · 3 vistas/pt):</strong> hasta <strong>${tiktokViewsEq.toLocaleString("es")} vistas reales</strong> (1 pt = 3 vistas para compensar que no incluye likes ni comentarios)</div>
      <div style="margin-top:0.25rem;color:var(--text);">${permanencyRule}</div>
    `;
  }

  if (els.paymentModal) els.paymentModal.classList.remove("hidden");
}

function finalizeApprovedPayment(order, txHash, serverRes = null) {
  const activeHandle = state.ytUser?.handle || loadUserHandle() || "@creador";
  const wallet = loadWallet();
  if (typeof serverRes?.balance === "number") {
    wallet.points = Math.max(0, serverRes.balance);
  } else {
    wallet.points += Number(order.points || 0);
  }
  if (order.vip) wallet.hasVip200 = true;
  wallet.hasPaidPackage = true;
  saveWallet(wallet, activeHandle);

  const netReceived = Number(serverRes?.amountUsdt || (order.usdt - (order.estimatedFee || 0.29)));
  const payments = loadLocalPayments();
  if (!payments.some((p) => p.txHash === txHash || p.orderId === order.orderId)) {
    payments.unshift({
      date: new Date().toISOString(),
      orderId: order.orderId,
      handle: activeHandle,
      usdt: order.usdt,
      netReceivedUsdt: netReceived,
      points: order.points,
      method: "BEP-20",
      txHash,
      referredBy: wallet.referredBy || state.referredBy || "",
      status: "Pago aprobado",
    });
    saveLocalPayments(payments);
  }

  const refH = serverRes?.referredBy || wallet.referredBy || state.referredBy;
  if (refH && !serverRes) {
    recordLocalAffiliatePayment(refH, order.usdt, activeHandle);
  } else if (refH && serverRes) {
    // Asegura reflejo local inmediato del gasto del referido en el panel si se prueba en la misma sesión
    recordLocalAffiliatePayment(refH, order.usdt, activeHandle, false);
  }

  if (els.payStatusBadge) {
    els.payStatusBadge.textContent = "✓ Pago aprobado";
    els.payStatusBadge.className = "pay-status-badge is-approved";
  }
  showBoxStatus(
    els.payFeedback,
    `✓ Pago aprobado (recibidos ${netReceived.toFixed(2)} USDT netos en BEP-20). Se acreditaron +${order.points.toLocaleString("es")} puntos a ${activeHandle}${order.vip ? " (Nivel VIP 200 USDT activado)" : ""}.`
  );
  renderWalletAndStats();
  renderMyChannelPanel();
  renderPartnerSection();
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

  if (!/^0x[a-fA-F0-9]{64}$/.test(txHash)) {
    showBoxStatus(els.payFeedback, "Pega un Hash de transacción BEP-20 válido (empieza por 0x y tiene 64 caracteres hexadecimales).", true);
    return;
  }

  if (els.btnConfirmPayment) {
    els.btnConfirmPayment.disabled = true;
    els.btnConfirmPayment.textContent = "Validando en BSC BEP-20...";
  }

  const wallet = loadWallet();
  const apiRes = state.creatorsApiUrl && state.apiAvailable
    ? await syncApiAction({
        action: "verify_payment",
        orderId: order.orderId,
        packId: order.packId,
        usdt: order.usdt,
        minNetUsdt: order.minNetUsdt,
        points: order.points,
        vip: order.vip,
        method: "BEP20",
        txHash,
        handle: activeHandle,
        referredBy: wallet.referredBy || state.referredBy || "",
      })
    : null;

  if (els.btnConfirmPayment) {
    els.btnConfirmPayment.disabled = false;
    els.btnConfirmPayment.textContent = "Validar Hash BEP-20";
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    if (apiRes && apiRes.ok && apiRes.approved) {
      finalizeApprovedPayment(order, txHash, apiRes);
    } else {
      showBoxStatus(
        els.payFeedback,
        (apiRes && apiRes.error) || "No se detectó aún una transferencia USDT BEP-20 válida para esta dirección.",
        true
      );
    }
    return;
  }

  showBoxStatus(
    els.payFeedback,
    "Conecta tu backend Apps Script (acceso 'Cualquier usuario') para consultar la red BNB Smart Chain BEP-20 en vivo.",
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
      "La detección automática requiere el backend Apps Script público activo.",
      true
    );
    return;
  }
  const res = await syncApiAction({
    action: "check_payment_status",
    orderId: order.orderId,
    packId: order.packId,
    usdt: order.usdt,
    minNetUsdt: order.minNetUsdt,
    points: order.points,
    vip: order.vip,
    handle: activeHandle,
    txHash: String(els.payTxInput?.value || "").trim(),
  });
  if (res && res.ok && res.approved) {
    finalizeApprovedPayment(order, res.txHash || order.orderId, res);
  } else {
    showBoxStatus(
      els.payFeedback,
      (res && res.message) || "Aún no se detecta el depósito BEP-20 en blockchain para esta orden. También puedes pegar tu hash 0x...",
      true
    );
  }
}

/* ==================== SOCIOS DE MARKETING (VISTA PRIVADA EXCLUSIVA) ==================== */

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

function loadAffiliatePayoutsLocal() {
  try {
    const raw = localStorage.getItem(AFFILIATE_PAYOUTS_LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAffiliatePayoutsLocal(list) {
  try {
    localStorage.setItem(AFFILIATE_PAYOUTS_LOCAL_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    // Ignorar
  }
}

function pruneInactiveAffiliates(list) {
  // Los socios activos permanecen intactos hasta que se den de baja o los elimine el admin
  return Array.isArray(list) ? list : [];
}

function recordLocalAffiliatePayment(inviterHandle, usdtAmount, buyerHandle = "", referralOnly = false) {
  const clean = normalizeHandle(inviterHandle);
  if (!clean) return;
  const rate = Number(state.affiliateConfig?.commissionRate || 0.3);
  const amountNum = Number(usdtAmount || 0);
  const commissionNum = amountNum * rate;

  if (!referralOnly) {
    const list = loadAffiliatesLocal();
    const idx = list.findIndex((a) => normalizeHandle(a.handle) === clean && a.status === "active");
    if (idx !== -1) {
      list[idx].paidCount = Number(list[idx].paidCount || 0) + 1;
      list[idx].volumeUsdt = Number(list[idx].volumeUsdt || 0) + amountNum;
      list[idx].balanceUsdt = Number(list[idx].balanceUsdt || 0) + commissionNum;
      list[idx].lastActivityAt = new Date().toISOString();
      saveAffiliatesLocal(list);
    }
  }

  const buyerClean = normalizeHandle(buyerHandle);
  if (buyerClean && buyerClean !== clean) {
    const refs = loadReferralsLocal();
    let rIdx = refs.findIndex(
      (r) => normalizeHandle(r.inviter) === clean && normalizeHandle(r.invited) === buyerClean
    );
    if (rIdx === -1) {
      refs.unshift({
        inviter: formatHandle(clean),
        invited: formatHandle(buyerClean),
        status: "in_process",
        points: 0,
        pointsGenerated: 0,
        spentUsdt: amountNum,
        commissionUsdt: commissionNum,
        createdAt: new Date().toISOString(),
      });
    } else {
      refs[rIdx].spentUsdt = Number(refs[rIdx].spentUsdt || 0) + amountNum;
      refs[rIdx].commissionUsdt = Number(refs[rIdx].commissionUsdt || 0) + commissionNum;
    }
    saveReferralsLocal(refs);
  }
}

function getWeeklyPayoutCountdownText(partner) {
  const anchorIso = partner?.lastPaidAt || partner?.createdAt || new Date().toISOString();
  const anchorMs = Date.parse(anchorIso) || Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const elapsed = Math.max(0, Date.now() - anchorMs);
  const remMs = weekMs - (elapsed % weekMs);
  if (remMs <= 60 * 60 * 1000 || elapsed >= weekMs) {
    return "✓ Ventana semanal habilitada (Retiro mínimo: 20 USDT)";
  }
  const days = Math.floor(remMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((remMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  return `⏳ Próximo corte semanal: ${days}d ${hours}h (Mínimo 20 USDT)`;
}

function updateWeeklyCountdownUi() {
  const partner = getActivePartnerRecord();
  if (partner && els.affWeeklyTimer) {
    els.affWeeklyTimer.textContent = getWeeklyPayoutCountdownText(partner);
  }
}

function buildPartnerScripts(refLink) {
  return [
    {
      title: "Guion 1 · Para creadores que publican videos y nadie los ve (Reels / TikTok / Shorts)",
      text: [
        "¿Subes videos a YouTube y te quedas en 10 o 20 vistas aunque le pongas esfuerzo?",
        "No necesitas gastar en anuncios: entra a ImpulsaCreadores, una red donde creadores reales nos apoyamos con vistas de retención, likes, comentarios reales y suscriptores.",
        "Al conectar tu YouTube por primera vez te regalan 20 puntos de bienvenida para subir tu primera ficha gratis de inmediato.",
        `Además, solo para usuarios nuevos: cuando tu primer referido publique su primera ficha ganan +50 pts ambos, y luego +20 pts ambos cuando cada nuevo referido publique su ficha: ${refLink}`,
      ].join("\n"),
    },
    {
      title: "Guion 2 · Enfoque en monetización y primeros 1.000 suscriptores (Grupos / Comunidad)",
      text: [
        "Lo más difícil al empezar en YouTube no es grabar: es conseguir las primeras interacciones reales para que el algoritmo te empiece a recomendar.",
        "En ImpulsaCreadores puedes usar la comunidad 100% gratis (20 pts de bienvenida para publicar ya), y si quieres avanzar sin fila hay paquetes USDT (BEP-20) con vistas también para TikTok.",
        `Empieza aquí (+50 pts ambos al publicar la 1ra ficha, luego +20 pts ambos por cada referido que publique su ficha): ${refLink}`,
      ].join("\n"),
    },
    {
      title: "Guion 3 · Mensaje directo corto para otros YouTubers (WhatsApp / Telegram / Comentarios)",
      text: [
        "Hola colega creador, estoy probando ImpulsaCreadores para crecer gratis en YouTube y TikTok sin bots.",
        `Solo para usuarios nuevos: te regalan 20 pts al iniciar por primera vez para publicar tu ficha ya, y al publicar su ficha ganamos +50 pts ambos la 1ra vez (luego +20 pts ambos): ${refLink}`,
      ].join("\n"),
    },
  ];
}

function renderPartnerSection() {
  updateRoleTabsUi();
  const myPartner = getActivePartnerRecord();

  if (els.partnerRestrictedNotice) els.partnerRestrictedNotice.classList.toggle("hidden", Boolean(myPartner));
  if (els.partnerDashboardContent) els.partnerDashboardContent.classList.toggle("hidden", !myPartner);
  if (!myPartner) return;

  const refUrl = buildReferralUrl(myPartner.handle);
  if (els.affPartnerBadgeInfo) {
    els.affPartnerBadgeInfo.textContent = `Socio activo: ${myPartner.name} (${myPartner.handle}) · Comisión: 30%`;
  }
  updateWeeklyCountdownUi();
  if (els.affUniqueLink) els.affUniqueLink.textContent = refUrl;

  const allRefs = loadReferralsLocal().filter((r) => normalizeHandle(r.inviter) === normalizeHandle(myPartner.handle));
  const inProcess = allRefs.length > 0 ? allRefs.filter((r) => r.status === "in_process").length : Number(myPartner.inProcessCount || 0);
  const completed = allRefs.length > 0 ? allRefs.filter((r) => r.status === "completed").length : Number(myPartner.completedCount || 0);
  const totalRegs = Math.max(Number(myPartner.registrations || 0), allRefs.length);

  if (els.affMetricRegs) els.affMetricRegs.textContent = String(totalRegs);
  if (els.affMetricInProcess) els.affMetricInProcess.textContent = String(inProcess);
  if (els.affMetricCompleted) els.affMetricCompleted.textContent = String(completed);
  if (els.affMetricPays) els.affMetricPays.textContent = String(myPartner.paidCount || 0);
  if (els.affMetricVol) els.affMetricVol.textContent = `$${Number(myPartner.volumeUsdt || 0).toFixed(2)} USDT`;
  if (els.affMetricBal) els.affMetricBal.textContent = `$${Number(myPartner.balanceUsdt || 0).toFixed(2)} USDT`;
  if (els.affEditBep20 && !els.affEditBep20.value) els.affEditBep20.value = myPartner.bep20Wallet || "";
  if (els.affPayoutAmount && !els.affPayoutAmount.value && Number(myPartner.balanceUsdt || 0) >= 20) {
    els.affPayoutAmount.value = Number(myPartner.balanceUsdt || 0).toFixed(2);
  }

  const isPendingPayoutStatus = (st) => st === "pending_validation" || st === "processing";
  const myPayouts = loadAffiliatePayoutsLocal().filter(
    (p) => normalizeHandle(p.handle) === normalizeHandle(myPartner.handle)
  );
  if (myPayouts.length === 0 && (myPartner.payoutRequestedAt || myPartner.lastPayoutStatus)) {
    myPayouts.push({
      payoutId: "SYNC-LATEST",
      handle: myPartner.handle,
      name: myPartner.name,
      bep20Wallet: myPartner.bep20Wallet || "",
      amountUsdt: Number(myPartner.lastPayoutAmount || myPartner.balanceUsdt || myPartner.paidTotalUsdt || 0),
      status: myPartner.payoutRequestedAt ? "pending_validation" : (myPartner.lastPayoutStatus || "paid"),
      requestedAt: myPartner.payoutRequestedAt || myPartner.lastPaidAt || "",
      paidAt: myPartner.lastPaidAt || "",
      txHash: myPartner.lastPayoutTxHash || "",
      note: myPartner.lastPayoutNote || "",
    });
  }
  myPayouts.sort((a, b) =>
    String(b.paidAt || b.requestedAt || "").localeCompare(String(a.paidAt || a.requestedAt || ""))
  );

  const activePending = myPayouts.find((p) => isPendingPayoutStatus(p.status)) || (myPartner.payoutRequestedAt ? myPayouts[0] : null);
  const latestPaid = myPayouts.find((p) => p.status === "paid");

  if (els.btnAffRequestPayout) {
    els.btnAffRequestPayout.disabled = Boolean(activePending);
    els.btnAffRequestPayout.textContent = activePending
      ? "⏳ En espera de validación (mín. 24h)"
      : "Solicitar Pago (Mín. 20 USDT)";
  }

  if (els.partnerPayoutBanner) {
    if (activePending) {
      els.partnerPayoutBanner.className = "payout-status-banner is-processing";
      els.partnerPayoutBanner.classList.remove("hidden");
      const reqAmt = Number(activePending.amountUsdt || myPartner.lastPayoutAmount || myPartner.balanceUsdt || 0);
      els.partnerPayoutBanner.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <strong>Estado de tu solicitud: $${reqAmt.toFixed(2)} USDT</strong>
          <span class="badge badge-processing">⏳ En espera de validación</span>
        </div>
        <div>Tu solicitud fue enviada al administrador. Tu pago llegará a tu billetera BEP-20 en un <strong>plazo mínimo de 24 horas</strong>.</div>
      `;
    } else if (latestPaid) {
      els.partnerPayoutBanner.className = "payout-status-banner is-paid";
      els.partnerPayoutBanner.classList.remove("hidden");
      const paidAmt = Number(latestPaid.amountUsdt || myPartner.lastPayoutAmount || myPartner.paidTotalUsdt || 0);
      const paidDate = latestPaid.paidAt ? latestPaid.paidAt.slice(0, 16).replace("T", " ") : "Reciente";
      els.partnerPayoutBanner.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <strong>Pago recibido: $${paidAmt.toFixed(2)} USDT</strong>
          <span class="badge badge-paid"><span class="status-dot-green"></span>Pagado</span>
        </div>
        <div>¡Ya te llegó tu pago! Confirmado por el administrador (${escapeHtml(paidDate)}).</div>
        ${latestPaid.txHash ? `<div><strong>TX Hash / Comprobante:</strong> <code>${escapeHtml(latestPaid.txHash)}</code></div>` : ""}
        ${latestPaid.note ? `<div class="muted" style="color:#d1fae5;">Nota: ${escapeHtml(latestPaid.note)}</div>` : ""}
      `;
    } else {
      els.partnerPayoutBanner.classList.add("hidden");
    }
  }

  if (els.partnerPayoutsBody) {
    els.partnerPayoutsBody.innerHTML =
      myPayouts.length === 0
        ? '<tr><td colspan="4" class="muted">Aún no has solicitado retiros. Al llegar a 20 USDT podrás indicar el monto arriba.</td></tr>'
        : "";
    myPayouts.forEach((po) => {
      const tr = document.createElement("tr");
      const isPaid = po.status === "paid";
      const dateStr = String(po.paidAt || po.requestedAt || "").slice(0, 16).replace("T", " ") || "—";
      const proofHtml = isPaid
        ? `${po.txHash ? `<code>${escapeHtml(po.txHash)}</code>` : "<span class='muted'>Pago validado por admin</span>"}${
            po.note ? `<br><small class="muted">${escapeHtml(po.note)}</small>` : ""
          }`
        : `<small>${escapeHtml(po.bep20Wallet || "—")}</small><br><small class="muted">Entrega en mínimo 24h</small>`;
      tr.innerHTML = `
        <td><small>${escapeHtml(dateStr)}</small></td>
        <td><strong>$${Number(po.amountUsdt || 0).toFixed(2)} USDT</strong></td>
        <td>${proofHtml}</td>
        <td>${
          isPaid
            ? '<span class="badge badge-paid"><span class="status-dot-green"></span>Pagado</span>'
            : '<span class="badge badge-processing">⏳ En espera de validación</span>'
        }</td>
      `;
      els.partnerPayoutsBody.appendChild(tr);
    });
  }

  const sortedRefs = [...allRefs].sort((a, b) => {
    const spentDiff = Number(b.spentUsdt || 0) - Number(a.spentUsdt || 0);
    if (Math.abs(spentDiff) > 0.0001) return spentDiff;
    const ptsDiff = Number(b.points || b.pointsGenerated || 0) - Number(a.points || a.pointsGenerated || 0);
    if (ptsDiff !== 0) return ptsDiff;
    return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
  });

  if (els.partnerReferralsCountBadge) {
    els.partnerReferralsCountBadge.textContent = `${sortedRefs.length} referido${sortedRefs.length === 1 ? "" : "s"}`;
  }
  if (els.partnerReferralsBody) {
    els.partnerReferralsBody.innerHTML =
      sortedRefs.length === 0
        ? '<tr><td colspan="4" class="muted">Aún no tienes referidos registrados. Comparte tu enlace único arriba.</td></tr>'
        : "";
    sortedRefs.forEach((r) => {
      const tr = document.createElement("tr");
      const pts = Number(r.points || r.pointsGenerated || 0);
      const spent = Number(r.spentUsdt || 0);
      const comm = Number(r.commissionUsdt || (spent > 0 ? spent * Number(state.affiliateConfig?.commissionRate || 0.3) : 0));
      tr.innerHTML = `
        <td><strong>${escapeHtml(r.invited || "@creador")}</strong></td>
        <td>${pts.toLocaleString("es")} pts</td>
        <td>$${spent.toFixed(2)} USDT</td>
        <td style="${comm > 0 ? "color:var(--gold);font-weight:700;" : "color:var(--muted);"}">+$${comm.toFixed(2)} USDT</td>
      `;
      els.partnerReferralsBody.appendChild(tr);
    });
  }

  if (els.partnerScriptsList) {
    els.partnerScriptsList.innerHTML = "";
    buildPartnerScripts(refUrl).forEach((s) => {
      const box = document.createElement("div");
      box.className = "script-template-box";
      box.innerHTML = `
        <strong>${escapeHtml(s.title)}</strong>
        <pre class="script-preview">${escapeHtml(s.text)}</pre>
        <div>
          <button type="button" class="btn btn-primary btn-copy-script">Copiar guion con mi enlace de afiliado</button>
        </div>
      `;
      box.querySelector(".btn-copy-script").addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(s.text);
          showToast("✓ Guion copiado con tu enlace único de afiliado.");
        } catch {
          showToast("Copia el guion directamente del cuadro.");
        }
      });
      els.partnerScriptsList.appendChild(box);
    });
  }
}

function syncPartnerApplyModalUi() {
  const { cap, activeCount, availableCount, isFull } = getPartnerSlotSnapshot();

  if (els.partnerApplySlotText) {
    els.partnerApplySlotText.textContent = isFull
      ? `Cupos disponibles: 0 de ${cap} (${activeCount} / ${cap} ocupados)`
      : `Cupos disponibles: ${availableCount} de ${cap} (${activeCount} / ${cap} activos)`;
  }
  if (els.partnerFullNotice) {
    els.partnerFullNotice.classList.toggle("hidden", !isFull);
  }
  if (els.affJoinForm) {
    els.affJoinForm.classList.remove("hidden");
  }
  const btnJoin = document.getElementById("btnAffJoin");
  if (btnJoin) {
    btnJoin.textContent = isFull ? "Entrar en Lista de Espera" : "Activar Cupo de Socio ahora";
  }
}

async function openPartnerApplyModal() {
  syncPartnerApplyModalUi();
  if (els.affApplyStatus) els.affApplyStatus.classList.add("hidden");
  const activeHandle = getActiveIdentityHandle();
  if (els.affHandle && activeHandle && !els.affHandle.value) {
    els.affHandle.value = `@${activeHandle}`;
  }
  if (els.partnerApplyModal) els.partnerApplyModal.classList.remove("hidden");

  if (state.creatorsApiUrl) {
    try {
      await fetchRemoteCreatorsWithCache(state.creatorsApiUrl, true);
      state.apiAvailable = true;
      updateRoleTabsUi();
      syncPartnerApplyModalUi();
    } catch {
      // Ignorar si no hay red
    }
  }
}

async function handleAffiliateJoin(e) {
  e.preventDefault();
  const list = pruneInactiveAffiliates(loadAffiliatesLocal());
  const { cap, activeCount } = getPartnerSlotSnapshot();

  const name = String(els.affName?.value || "").trim();
  const handle = formatHandle(els.affHandle?.value || state.ytUser?.handle || "");
  const bep20Wallet = String(els.affBep20?.value || "").trim();

  if (!name || !handle || !/^0x[a-fA-F0-9]{40}$/.test(bep20Wallet)) {
    showBoxStatus(els.affApplyStatus, "Ingresa nombre, @usuario y una billetera BEP-20 válida (0x + 40 caracteres).", true);
    return;
  }

  let assignedStatus = activeCount < cap ? "active" : "waitlist";
  let serverRecord = null;

  if (state.creatorsApiUrl && state.apiAvailable) {
    const res = await syncApiAction({
      action: "register_affiliate",
      name,
      handle,
      bep20Wallet,
    });
    if (res && !res.ok) {
      showBoxStatus(els.affApplyStatus, res.error || "No se pudo registrar la solicitud de socio.", true);
      return;
    }
    if (res && res.status) assignedStatus = res.status;
    if (res && res.partnerRecord) serverRecord = res.partnerRecord;
    if (res && typeof res.cap === "number") {
      applyServerAffiliateStats({ cap: res.cap, activeCount: Number(res.activeCount || 0) });
    }
  }

  const next = list.filter((a) => normalizeHandle(a.handle) !== normalizeHandle(handle));
  next.unshift(
    serverRecord || {
      name,
      handle,
      bep20Wallet,
      registrations: 0,
      inProcessCount: 0,
      completedCount: 0,
      pointsGenerated: 0,
      paidCount: 0,
      volumeUsdt: 0,
      balanceUsdt: 0,
      paidTotalUsdt: 0,
      status: assignedStatus,
      createdAt: new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
      payoutRequestedAt: "",
    }
  );
  saveAffiliatesLocal(next);
  saveUserHandle(handle);
  updateRoleTabsUi();
  renderPartnerSection();
  renderAdminSection();

  if (assignedStatus === "active") {
    if (els.partnerApplyModal) els.partnerApplyModal.classList.add("hidden");
    switchView("partner");
    showToast("✓ ¡Cupo disponible asignado! Ya eres Socio activo y tu panel está habilitado.");
  } else {
    showBoxStatus(
      els.affApplyStatus,
      "⏳ Por los momentos no hay cupos disponibles. Quedaste en lista de espera hasta tener cupos disponibles."
    );
  }
}

async function handlePartnerResign() {
  const handle = formatHandle(state.ytUser?.handle || loadUserHandle() || "");
  if (!normalizeHandle(handle)) return;
  if (!window.confirm("¿Seguro que deseas darte de baja del Programa de Socios? Tu cupo quedará libre y deberás volver a postular si deseas entrar de nuevo.")) {
    return;
  }
  if (state.creatorsApiUrl && state.apiAvailable) {
    const res = await syncApiAction({
      action: "resign_affiliate",
      handle,
      accessToken: state.oauthToken || "",
    });
    if (res && res.affiliateStats) applyServerAffiliateStats(res.affiliateStats);
    if (res && !res.ok && res.error) {
      showToast(res.error);
      return;
    }
  }
  const cleanH = normalizeHandle(handle);
  const remaining = loadAffiliatesLocal().filter((a) => normalizeHandle(a.handle) !== cleanH);
  saveAffiliatesLocal(remaining);
  saveAffiliatePayoutsLocal(loadAffiliatePayoutsLocal().filter((p) => !(normalizeHandle(p.handle) === cleanH && isPendingPayoutStatus(p.status))));
  if (state.serverAffiliateStats) {
    state.serverAffiliateStats.activeCount = remaining.filter((a) => a.status === "active").length;
  }
  updateRoleTabsUi();
  renderPartnerSection();
  renderAdminSection();
  switchView("user");
  showToast("✓ Te diste de baja como Socio. Tu cupo fue liberado.");
}

async function handleSaveAffiliateBinance(e) {
  e.preventDefault();
  const myPartner = getActivePartnerRecord();
  const bep20Wallet = String(els.affEditBep20?.value || "").trim();
  if (!myPartner) return;
  if (!/^0x[a-fA-F0-9]{40}$/.test(bep20Wallet)) {
    showBoxStatus(els.affPayoutStatus, "La billetera BEP-20 debe empezar por 0x y tener 40 caracteres hexadecimales.", true);
    return;
  }

  if (state.creatorsApiUrl && state.apiAvailable) {
    await syncApiAction({
      action: "update_affiliate_binance",
      handle: myPartner.handle,
      bep20Wallet,
      binancePayId: "",
    });
  }

  const list = loadAffiliatesLocal();
  const idx = list.findIndex((a) => normalizeHandle(a.handle) === normalizeHandle(myPartner.handle));
  if (idx !== -1) {
    list[idx].bep20Wallet = bep20Wallet;
    saveAffiliatesLocal(list);
  }
  showBoxStatus(els.affPayoutStatus, "✓ Billetera USDT BEP-20 guardada para tus retiros semanales.");
  renderAdminSection();
}

function openPartnerPayoutModal() {
  const myPartner = getActivePartnerRecord();
  const minUsdt = Number(state.affiliateConfig?.minWithdrawUsdt || 20);
  if (!myPartner) return;

  if (myPartner.payoutRequestedAt || myPartner.lastPayoutStatus === "pending_validation" || myPartner.lastPayoutStatus === "processing") {
    showBoxStatus(
      els.affPayoutStatus,
      "⏳ Ya tienes una solicitud En espera de validación. Tu pago llegará en un plazo mínimo de 24 horas."
    );
    return;
  }

  if (!els.partnerPayoutModal) return;
  const availableBal = Number(myPartner.balanceUsdt || 0);
  const currentWallet = String(els.affEditBep20?.value || myPartner.bep20Wallet || "").trim();
  const inlineAmt = Number(els.affPayoutAmount?.value || availableBal || minUsdt);
  const defaultAmt = availableBal >= minUsdt
    ? Math.min(availableBal, Math.max(minUsdt, inlineAmt || availableBal))
    : minUsdt;

  if (els.partnerPayoutSummary) {
    els.partnerPayoutSummary.innerHTML = `
      <div><strong>Socio:</strong> ${escapeHtml(myPartner.name)} (${escapeHtml(myPartner.handle)})</div>
      <div><strong>Saldo disponible para retirar:</strong> <span style="color:var(--gold);font-weight:700;">$${availableBal.toFixed(2)} USDT</span> · <strong>Mínimo:</strong> ${minUsdt.toFixed(2)} USDT</div>
    `;
  }
  if (els.partnerModalWallet) els.partnerModalWallet.value = currentWallet;
  if (els.partnerModalAmount) {
    els.partnerModalAmount.value = defaultAmt.toFixed(2);
    els.partnerModalAmount.min = String(minUsdt);
  }
  if (els.partnerModalFeedback) {
    if (availableBal < minUsdt) {
      showBoxStatus(
        els.partnerModalFeedback,
        `Tu saldo disponible es $${availableBal.toFixed(2)} USDT. Al llegar a $${minUsdt.toFixed(2)} USDT podrás enviar tu solicitud al administrador.`,
        true
      );
    } else {
      els.partnerModalFeedback.classList.add("hidden");
    }
  }
  if (els.btnSubmitPartnerPayout) {
    els.btnSubmitPartnerPayout.disabled = availableBal < minUsdt;
  }
  els.partnerPayoutModal.classList.remove("hidden");
}

async function handleRequestAffiliatePayout(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();
  const myPartner = getActivePartnerRecord();
  const minUsdt = Number(state.affiliateConfig?.minWithdrawUsdt || 20);
  const feedbackEl = els.partnerPayoutModal && !els.partnerPayoutModal.classList.contains("hidden")
    ? els.partnerModalFeedback
    : els.affPayoutStatus;
  if (!myPartner) return;

  if (myPartner.payoutRequestedAt || myPartner.lastPayoutStatus === "pending_validation" || myPartner.lastPayoutStatus === "processing") {
    showBoxStatus(
      feedbackEl,
      "⏳ Ya tienes una solicitud En espera de validación. Tu pago llegará en un plazo mínimo de 24 horas."
    );
    return;
  }

  const availableBal = Number(myPartner.balanceUsdt || 0);
  if (availableBal < minUsdt) {
    showBoxStatus(
      feedbackEl,
      `Tu saldo disponible es $${availableBal.toFixed(2)} USDT. El mínimo para retirar es ${minUsdt} USDT (menos de ${minUsdt} USDT no se puede solicitar).`,
      true
    );
    return;
  }

  const modalOpen = Boolean(els.partnerPayoutModal && !els.partnerPayoutModal.classList.contains("hidden"));
  const inputBep20 = String(
    (modalOpen ? els.partnerModalWallet?.value : els.affEditBep20?.value) || myPartner.bep20Wallet || ""
  ).trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(inputBep20)) {
    showBoxStatus(feedbackEl, "Tu billetera BEP-20 es obligatoria. Ingresa una dirección 0x válida (42 caracteres).", true);
    return;
  }

  const rawAmt = Number((modalOpen ? els.partnerModalAmount?.value : els.affPayoutAmount?.value) || availableBal);
  const amountUsdt = Math.round(rawAmt * 100) / 100;
  if (!amountUsdt || Number.isNaN(amountUsdt) || amountUsdt < minUsdt) {
    showBoxStatus(
      feedbackEl,
      `El monto mínimo por retiro es ${minUsdt.toFixed(2)} USDT. No puedes solicitar menos de $${minUsdt}.`,
      true
    );
    return;
  }
  if (amountUsdt > availableBal + 0.001) {
    showBoxStatus(
      feedbackEl,
      `El monto solicitado ($${amountUsdt.toFixed(2)} USDT) supera tu saldo disponible ($${availableBal.toFixed(2)} USDT).`,
      true
    );
    return;
  }

  if (inputBep20 !== myPartner.bep20Wallet) {
    if (state.creatorsApiUrl && state.apiAvailable) {
      await syncApiAction({
        action: "update_affiliate_binance",
        handle: myPartner.handle,
        bep20Wallet: inputBep20,
      });
    }
    const affList = loadAffiliatesLocal();
    const aIdx = affList.findIndex((a) => normalizeHandle(a.handle) === normalizeHandle(myPartner.handle));
    if (aIdx !== -1) {
      affList[aIdx].bep20Wallet = inputBep20;
      saveAffiliatesLocal(affList);
    }
  }
  if (els.affEditBep20) els.affEditBep20.value = inputBep20;

  let serverRes = null;
  if (state.creatorsApiUrl && state.apiAvailable) {
    serverRes = await syncApiAction({
      action: "request_affiliate_payout",
      handle: myPartner.handle,
      amountUsdt,
    });
    if (serverRes && !serverRes.ok) {
      showBoxStatus(feedbackEl, serverRes.error || "No se pudo registrar la solicitud.", true);
      return;
    }
  }

  const nowIso = new Date().toISOString();
  const list = loadAffiliatesLocal();
  const idx = list.findIndex((a) => normalizeHandle(a.handle) === normalizeHandle(myPartner.handle));
  if (idx !== -1) {
    if (serverRes?.partnerRecord) {
      list[idx] = serverRes.partnerRecord;
    } else {
      list[idx].bep20Wallet = inputBep20;
      list[idx].payoutRequestedAt = nowIso;
      list[idx].lastPayoutStatus = "pending_validation";
      list[idx].lastPayoutAmount = amountUsdt;
    }
    saveAffiliatesLocal(list);
  }

  if (Array.isArray(serverRes?.partnerPayouts)) {
    const cleanH = normalizeHandle(myPartner.handle);
    const othersPo = loadAffiliatePayoutsLocal().filter((p) => normalizeHandle(p.handle) !== cleanH);
    saveAffiliatePayoutsLocal([...serverRes.partnerPayouts, ...othersPo]);
  } else {
    const poList = loadAffiliatePayoutsLocal();
    poList.unshift(
      serverRes?.payoutRecord || {
        payoutId: `PAYOUT-${Date.now()}`,
        handle: myPartner.handle,
        name: myPartner.name,
        bep20Wallet: inputBep20,
        amountUsdt,
        status: "pending_validation",
        requestedAt: nowIso,
        paidAt: "",
        txHash: "",
        note: "En espera de validación · Plazo mínimo 24 horas",
      }
    );
    saveAffiliatePayoutsLocal(poList);
  }

  if (els.partnerPayoutModal) els.partnerPayoutModal.classList.add("hidden");
  showBoxStatus(
    els.affPayoutStatus,
    `⏳ Solicitud por $${amountUsdt.toFixed(2)} USDT enviada (Estado: En espera de validación). Llegará en un plazo mínimo de 24 horas.`
  );
  renderPartnerSection();
  renderAdminSection();
}

/* ==================== PANEL ADMINISTRADOR (EXCLUSIVO jeydedmusic@gmail.com) ==================== */

function isPendingPayoutStatus(st) {
  return st === "pending_validation" || st === "processing";
}

function getAdminPendingPayoutsList(affiliates = pruneInactiveAffiliates(loadAffiliatesLocal())) {
  const allPayoutRequests = loadAffiliatePayoutsLocal();
  const pendingReqs = allPayoutRequests.filter((p) => isPendingPayoutStatus(p.status));
  affiliates.forEach((a) => {
    if (
      (a.payoutRequestedAt || isPendingPayoutStatus(a.lastPayoutStatus)) &&
      Number(a.lastPayoutAmount || a.balanceUsdt || 0) >= 20 &&
      !pendingReqs.some((p) => normalizeHandle(p.handle) === normalizeHandle(a.handle))
    ) {
      pendingReqs.push({
        payoutId: `REQ-${normalizeHandle(a.handle)}`,
        handle: a.handle,
        name: a.name,
        bep20Wallet: a.bep20Wallet || "",
        amountUsdt: Number(a.lastPayoutAmount || a.balanceUsdt || 0),
        status: "pending_validation",
        requestedAt: a.payoutRequestedAt || a.lastActivityAt || "",
        paidAt: "",
        txHash: "",
        note: a.lastPayoutNote || "En espera de validación",
      });
    }
  });
  return { pendingReqs, paidReqs: allPayoutRequests.filter((p) => p.status === "paid") };
}

function openSelectedAdminPayoutModal() {
  if (!isAdminUser() || !state.selectedAdminPayoutId || state.isPayingOut) return;
  const affiliates = pruneInactiveAffiliates(loadAffiliatesLocal());
  const { pendingReqs } = getAdminPendingPayoutsList(affiliates);
  const po = pendingReqs.find((p) => p.payoutId === state.selectedAdminPayoutId);
  if (!po) {
    state.selectedAdminPayoutId = "";
    renderAdminSection();
    return;
  }
  const matchedAff = affiliates.find((a) => normalizeHandle(a.handle) === normalizeHandle(po.handle)) || {
    handle: po.handle,
    name: po.name || po.handle,
    bep20Wallet: po.bep20Wallet,
    balanceUsdt: po.amountUsdt,
  };
  openAdminMarkPaidModal(matchedAff, po);
}

function renderAdminSection() {
  updateRoleTabsUi();
  if (!isAdminUser()) return;

  const affiliates = pruneInactiveAffiliates(loadAffiliatesLocal());
  const activeCount = affiliates.filter((a) => a.status === "active").length;
  const cfg = loadAffiliateConfigLocal();
  const cap = Number(cfg.initialCap || 2);
  const availableCount = Math.max(0, cap - activeCount);

  if (els.adminAuthSyncNotice) {
    const needsAuth = isAdminUser() && state.apiAvailable && !state.oauthToken;
    els.adminAuthSyncNotice.classList.toggle("hidden", !needsAuth);
  }

  if (els.adminCapLabel) {
    els.adminCapLabel.textContent = `${activeCount} / ${cap} cupos activos (${availableCount} disponibles)`;
  }
  if (els.adminCapInput) els.adminCapInput.value = String(cap);
  if (els.adminDailyLimitLabel) {
    const dCount = Number(state.dailyStats?.count || 0);
    const dLimit = Number(state.dailyStats?.limit || 10000);
    els.adminDailyLimitLabel.textContent = `${dCount.toLocaleString("es-ES")} / ${dLimit.toLocaleString("es-ES")} usuarios hoy`;
  }
  if (els.adminCleanupLabel) {
    els.adminCleanupLabel.textContent = state.lastCleanupMonth
      ? `Última limpieza: ${state.lastCleanupMonth} (usuarios y socios activos intactos)`
      : "Automática cada mes (preserva usuarios y socios activos)";
  }

  const { pendingReqs, paidReqs } = getAdminPendingPayoutsList(affiliates);

  if (!pendingReqs.some((p) => p.payoutId === state.selectedAdminPayoutId)) {
    state.selectedAdminPayoutId = "";
  }

  if (els.adminPendingCountBadge) {
    els.adminPendingCountBadge.textContent = `${pendingReqs.length} pendiente${pendingReqs.length === 1 ? "" : "s"}`;
  }
  if (els.btnAdminPaySelected) {
    els.btnAdminPaySelected.disabled = !state.selectedAdminPayoutId || state.isPayingOut;
  }

  if (els.adminPayoutAlert) {
    if (pendingReqs.length > 0) {
      els.adminPayoutAlert.classList.remove("hidden");
      els.adminPayoutAlert.textContent = `🔔 Bandeja de Retiros: ${pendingReqs.length} solicitud(es) En espera de validación: ${pendingReqs
        .map((p) => `${p.handle} ($${Number(p.amountUsdt || 0).toFixed(2)} USDT)`)
        .join(", ")}. Marca el checkbox izquierdo para activar el botón "Pagar".`;
    } else {
      els.adminPayoutAlert.classList.add("hidden");
    }
  }

  if (els.adminAffiliatesBody) {
    els.adminAffiliatesBody.innerHTML = affiliates.length === 0
      ? '<tr><td colspan="8" class="muted">Sin socios registrados todavía.</td></tr>'
      : "";
    affiliates.forEach((aff) => {
      const tr = document.createElement("tr");
      const statusMap = {
        active: "Activo",
        waitlist: "En espera",
        pending: "Pendiente",
        suspended: "Suspendido",
        inactive_released: "Liberado (30d)",
      };
      const statusLabel = statusMap[aff.status] || aff.status;
      const inProc = Number(aff.inProcessCount || 0);
      const comp = Number(aff.completedCount || 0);
      const hasPayoutReq = Boolean(aff.payoutRequestedAt || isPendingPayoutStatus(aff.lastPayoutStatus));

      tr.innerHTML = `
        <td><strong>${escapeHtml(aff.name)}</strong><br><span class="muted">${escapeHtml(aff.handle)}</span></td>
        <td><span class="badge ${aff.status === "active" ? "badge-vip" : ""}">${escapeHtml(statusLabel)}</span></td>
        <td>${Number(aff.registrations || 0)} tot (${inProc} proc / ${comp} comp)</td>
        <td>${Number(aff.pointsGenerated || 0)} pts</td>
        <td>$${Number(aff.volumeUsdt || 0).toFixed(2)}</td>
        <td><strong>$${Number(aff.balanceUsdt || 0).toFixed(2)}</strong>${
          hasPayoutReq ? '<br><span class="badge badge-processing" style="margin-top:0.2rem;">⏳ En espera de validación</span>' : ""
        }${Number(aff.paidTotalUsdt || 0) > 0 ? `<br><span class="badge badge-paid" style="margin-top:0.2rem;"><span class="status-dot-green"></span>Pagado: $${Number(aff.paidTotalUsdt).toFixed(2)}</span>` : ""}</td>
        <td><small>${escapeHtml(aff.bep20Wallet || "—")}</small></td>
        <td>
          <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
            ${
              aff.status === "active"
                ? '<button type="button" class="btn btn-secondary btn-admin-revoke" style="padding:0.3rem 0.55rem;font-size:0.74rem;">Revocar / Suspender</button>'
                : '<button type="button" class="btn btn-primary btn-admin-approve" style="padding:0.3rem 0.55rem;font-size:0.74rem;">Aprobar / Activar</button>'
            }
            <button type="button" class="link-btn link-btn-danger btn-admin-delete" style="font-size:0.74rem;">✕ Eliminar</button>
          </div>
        </td>
      `;

      const approveBtn = tr.querySelector(".btn-admin-approve");
      if (approveBtn) approveBtn.addEventListener("click", () => handleAdminSetAffiliateStatus(aff, "active"));
      const revokeBtn = tr.querySelector(".btn-admin-revoke");
      if (revokeBtn) revokeBtn.addEventListener("click", () => handleAdminSetAffiliateStatus(aff, "suspended"));
      const delBtn = tr.querySelector(".btn-admin-delete");
      if (delBtn) delBtn.addEventListener("click", () => handleAdminDeleteAffiliate(aff));

      els.adminAffiliatesBody.appendChild(tr);
    });
  }

  if (els.adminPendingPayoutsBody) {
    els.adminPendingPayoutsBody.innerHTML =
      pendingReqs.length === 0
        ? '<tr><td colspan="7" class="muted">No hay solicitudes de retiro pendientes de validación.</td></tr>'
        : "";
    pendingReqs.forEach((po) => {
      const tr = document.createElement("tr");
      const isSelected = state.selectedAdminPayoutId === po.payoutId;
      const dateStr = String(po.requestedAt || "").slice(0, 16).replace("T", " ") || "—";
      tr.innerHTML = `
        <td>
          <input type="checkbox" class="admin-payout-check" ${isSelected ? "checked" : ""} aria-label="Seleccionar solicitud de ${escapeHtml(po.handle)}" />
        </td>
        <td>
          <strong>${escapeHtml(po.name || po.handle)}</strong><br>
          <span class="muted">${escapeHtml(po.handle)} · <small>${escapeHtml(po.payoutId)}</small></span><br>
          <small class="muted">${escapeHtml(dateStr)}</small>
        </td>
        <td><strong>BNB Smart Chain (BEP-20)</strong></td>
        <td><code class="wallet-code">${escapeHtml(po.bep20Wallet || "—")}</code></td>
        <td><strong>$${Number(po.amountUsdt || 0).toFixed(2)} USDT</strong></td>
        <td><span class="badge badge-processing">⏳ En espera de validación</span></td>
        <td style="text-align:right;">
          <button type="button" class="btn btn-confirm-paid btn-admin-row-pay" ${isSelected && !state.isPayingOut ? "" : "disabled"} style="padding:0.35rem 0.75rem;font-size:0.78rem;">
            Pagar
          </button>
        </td>
      `;
      const chk = tr.querySelector(".admin-payout-check");
      const rowPayBtn = tr.querySelector(".btn-admin-row-pay");
      chk.addEventListener("change", () => {
        state.selectedAdminPayoutId = chk.checked ? po.payoutId : "";
        renderAdminSection();
      });
      rowPayBtn.addEventListener("click", () => {
        if (state.selectedAdminPayoutId !== po.payoutId || state.isPayingOut) return;
        openSelectedAdminPayoutModal();
      });
      els.adminPendingPayoutsBody.appendChild(tr);
    });
  }

  if (els.adminPaidPayoutsBody) {
    els.adminPaidPayoutsBody.innerHTML =
      paidReqs.length === 0
        ? '<tr><td colspan="6" class="muted">Sin pagos liquidados a socios todavía.</td></tr>'
        : "";
    paidReqs.slice(0, 30).forEach((po) => {
      const tr = document.createElement("tr");
      const dateStr = String(po.paidAt || po.requestedAt || "").slice(0, 16).replace("T", " ") || "—";
      tr.innerHTML = `
        <td><small>${escapeHtml(dateStr)}</small></td>
        <td><strong>${escapeHtml(po.name || po.handle)}</strong><br><span class="muted">${escapeHtml(po.handle)}</span></td>
        <td><strong>$${Number(po.amountUsdt || 0).toFixed(2)} USDT</strong></td>
        <td><small>${escapeHtml(po.bep20Wallet || "—")}</small></td>
        <td>${po.txHash ? `<code>${escapeHtml(po.txHash)}</code><br>` : ""}<small class="muted">${escapeHtml(po.note || "Pago confirmado")}</small></td>
        <td><span class="badge badge-paid"><span class="status-dot-green"></span>Pagado</span></td>
      `;
      els.adminPaidPayoutsBody.appendChild(tr);
    });
  }

  const payments = loadLocalPayments();
  if (els.adminPaymentsBody) {
    els.adminPaymentsBody.innerHTML = payments.length === 0
      ? '<tr><td colspan="6" class="muted">Sin pagos BEP-20 registrados en esta sesión.</td></tr>'
      : "";
    payments.slice(0, 20).forEach((p) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><small>${escapeHtml(String(p.date || "").slice(0, 16).replace("T", " "))}</small></td>
        <td>${escapeHtml(p.handle)}</td>
        <td><strong>${Number(p.usdt || 0)} USDT</strong> (${Number(p.points || 0)} pts)</td>
        <td>${Number(p.netReceivedUsdt || p.usdt || 0).toFixed(2)} USDT netos (BEP-20)</td>
        <td>${escapeHtml(p.referredBy || "Directo")}</td>
        <td><span class="badge badge-collab">${escapeHtml(p.status || "Pago aprobado")}</span></td>
      `;
      els.adminPaymentsBody.appendChild(tr);
    });
  }

  const users = Array.isArray(state.adminUsers) ? state.adminUsers : [];
  if (els.adminUsersBody) {
    els.adminUsersBody.innerHTML =
      users.length === 0
        ? '<tr><td colspan="6" class="muted">Pulsa "Sincronizar" para cargar los usuarios guardados desde Google Sheets.</td></tr>'
        : "";
    users.forEach((u) => {
      const tr = document.createElement("tr");
      const isProtectedOwner = normalizeHandle(u.handle) === OWNER_HANDLE_PROTECTED;
      const planBadge = u.hasVip200
        ? '<span class="badge badge-vip">VIP 200</span>'
        : u.hasPaidPackage
          ? '<span class="badge badge-collab">Paquete Pago</span>'
          : '<span class="badge">Orgánico</span>';
      tr.innerHTML = `
        <td><strong>${escapeHtml(u.handle)}</strong><br><small class="muted">${escapeHtml(u.channelId || "—")}</small></td>
        <td><strong>${Number(u.balance || 0)} pts</strong></td>
        <td>${Number(u.ownEarnedPoints || 0)} propios / ${Number(u.lockedPoints || 0)} bloq.</td>
        <td>${escapeHtml(u.referredBy || "Directo")}</td>
        <td>${planBadge}</td>
        <td>${
          isProtectedOwner
            ? '<span class="badge badge-vip" title="Usuario propietario protegido">👑 Propietario</span>'
            : '<button type="button" class="link-btn link-btn-danger btn-admin-delete-user" style="font-size:0.74rem;">✕ Eliminar</button>'
        }</td>
      `;
      const delUserBtn = tr.querySelector(".btn-admin-delete-user");
      if (delUserBtn) delUserBtn.addEventListener("click", () => handleAdminDeleteUser(u));
      els.adminUsersBody.appendChild(tr);
    });
  }
}

async function ensureAdminServerToken() {
  if (!isAdminUser()) return false;
  if (state.oauthToken) return true;
  await connectYouTubeAccount({ forceSelect: false });
  return Boolean(state.oauthToken);
}

async function handleAdminAddPartner(e) {
  e.preventDefault();
  if (!isAdminUser()) return;
  const name = String(els.adminPartnerName?.value || "").trim();
  const handle = formatHandle(els.adminPartnerHandle?.value || "");
  const bep20Wallet = String(els.adminPartnerBep20?.value || "").trim();
  if (!name || !handle || !/^0x[a-fA-F0-9]{40}$/.test(bep20Wallet)) {
    showToast("Ingresa nombre, @usuario y billetera BEP-20 válida.");
    return;
  }

  const cfg = loadAffiliateConfigLocal();
  const list = loadAffiliatesLocal();
  const activeOthers = list.filter((a) => a.status === "active" && normalizeHandle(a.handle) !== normalizeHandle(handle)).length;
  if (activeOthers >= Number(cfg.initialCap || 2)) {
    showToast(`Límite de ${cfg.initialCap} cupos alcanzado. Sube el límite arriba antes de activar otro socio.`);
    return;
  }

  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
    await syncApiAction({
      action: "admin_add_affiliate",
      name,
      handle,
      bep20Wallet,
      accessToken: state.oauthToken,
    });
  }

  const next = list.filter((a) => normalizeHandle(a.handle) !== normalizeHandle(handle));
  next.unshift({
    name,
    handle,
    bep20Wallet,
    registrations: 0,
    inProcessCount: 0,
    completedCount: 0,
    pointsGenerated: 0,
    paidCount: 0,
    volumeUsdt: 0,
    balanceUsdt: 0,
    paidTotalUsdt: 0,
    status: "active",
    createdAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    payoutRequestedAt: "",
  });
  saveAffiliatesLocal(next);
  if (els.adminAddPartnerForm) els.adminAddPartnerForm.reset();
  if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
    await refreshAdminFromServer({ silent: true });
  } else {
    updateRoleTabsUi();
    renderPartnerSection();
    renderAdminSection();
  }
  showToast(`✓ Socio ${handle} activado.`);
}

async function handleAdminSaveCap() {
  if (!isAdminUser()) return;
  const newCap = Math.max(1, Math.min(500, Math.floor(Number(els.adminCapInput?.value || 2))));
  const cfg = loadAffiliateConfigLocal();
  cfg.initialCap = newCap;
  saveAffiliateConfigLocal(cfg);
  state.affiliateConfig.initialCap = newCap;

  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
    await syncApiAction({
      action: "admin_set_affiliate_cap",
      cap: newCap,
      accessToken: state.oauthToken,
    });
    await refreshAdminFromServer({ silent: true });
  } else {
    updateRoleTabsUi();
    renderAdminSection();
  }
  showToast(`✓ Cupo de socios actualizado a ${newCap}.`);
}

async function handleAdminSetAffiliateStatus(aff, nextStatus) {
  if (!isAdminUser()) return;
  if (nextStatus === "active") {
    const cfg = loadAffiliateConfigLocal();
    const list = loadAffiliatesLocal();
    const activeCount = list.filter((a) => a.status === "active" && normalizeHandle(a.handle) !== normalizeHandle(aff.handle)).length;
    if (activeCount >= Number(cfg.initialCap || 2)) {
      showToast(`Cupo lleno (${activeCount}/${cfg.initialCap}). Amplía el límite arriba para activar otro socio.`);
      return;
    }
  }
  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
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
  if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
    await refreshAdminFromServer({ silent: true });
  } else {
    updateRoleTabsUi();
    renderPartnerSection();
    renderAdminSection();
  }
  showToast(`Socio ${aff.handle}: ${nextStatus === "active" ? "Aprobado / Activo" : "Revocado / Suspendido"}.`);
}

async function handleAdminDeleteAffiliate(aff) {
  if (!isAdminUser()) return;
  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
    await syncApiAction({
      action: "admin_delete_affiliate",
      handle: aff.handle,
      accessToken: state.oauthToken,
    });
  }
  const cleanAff = normalizeHandle(aff.handle);
  const remaining = loadAffiliatesLocal().filter((a) => normalizeHandle(a.handle) !== cleanAff);
  saveAffiliatesLocal(remaining);
  saveAffiliatePayoutsLocal(
    loadAffiliatePayoutsLocal().filter((p) => !(normalizeHandle(p.handle) === cleanAff && isPendingPayoutStatus(p.status)))
  );
  showToast(`Socio ${aff.handle} eliminado del panel y de la hoja.`);
  if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
    await refreshAdminFromServer({ silent: true });
  } else {
    if (state.serverAffiliateStats) {
      state.serverAffiliateStats.activeCount = remaining.filter((a) => a.status === "active").length;
    }
    updateRoleTabsUi();
    renderPartnerSection();
    renderAdminSection();
  }
}

async function handleAdminDeleteUser(user) {
  if (!isAdminUser() || !user || !user.handle) return;
  if (normalizeHandle(user.handle) === OWNER_HANDLE_PROTECTED) {
    showToast("👑 Tu usuario de propietario @jeydedmusic está protegido y no se puede borrar.");
    return;
  }
  if (!window.confirm(`¿Eliminar definitivamente al usuario ${user.handle} y su saldo guardado? Esta acción no se puede deshacer.`)) {
    return;
  }
  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
    const res = await syncApiAction({
      action: "admin_delete_user",
      handle: user.handle,
      channelId: user.channelId || "",
      accessToken: state.oauthToken,
    });
    if (res && !res.ok) {
      showToast(res.error || "No se pudo eliminar el usuario.");
      return;
    }
  }
  const cleanU = normalizeHandle(user.handle);
  state.adminUsers = (state.adminUsers || []).filter((u) => normalizeHandle(u.handle) !== cleanU);
  const map = loadWalletsByHandleMap();
  if (map[cleanU]) {
    delete map[cleanU];
    saveWalletsByHandleMap(map);
  }
  renderAdminSection();
  showToast(`✓ Usuario ${user.handle} eliminado permanentemente.`);
}

async function handleAdminResetAllUsers() {
  if (!isAdminUser()) return;
  const confirmed = window.confirm(
    "⚠️ ¿Estás seguro de borrar TODA la data de usuarios?\n\n" +
    "Se borrarán todas las billeteras, puntos, verificaciones, referidos, pagos y fichas de todos los usuarios registrados, MENOS tu usuario de propietario @jeydedmusic (es el único que NO se puede borrar; todos los demás sí se eliminarán).\n\n" +
    "¿Deseas continuar?"
  );
  if (!confirmed) {
    return;
  }
  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
    const res = await syncApiAction({
      action: "admin_reset_all_users",
      accessToken: state.oauthToken,
    });
    if (res && !res.ok) {
      if (String(res.error || "").toLowerCase().includes("acceso denegado")) {
        state.oauthToken = "";
        updateAdminAuthUi();
      }
      showToast(res.error || "No se pudo borrar la data en Google Sheets.");
      return;
    }
  }

  // Conserva únicamente el perfil/billetera/fichas del propietario @jeydedmusic y borra todos los demás
  const allWallets = loadWalletsByHandleMap();
  const ownerWallet = allWallets[OWNER_HANDLE_PROTECTED] ? sanitizeWallet(allWallets[OWNER_HANDLE_PROTECTED]) : null;
  const ownerCards = loadLocalCreators().filter((c) => normalizeHandle(c.handle) === OWNER_HANDLE_PROTECTED);

  [
    STORAGE_KEY,
    WALLET_KEY,
    WALLETS_BY_HANDLE_KEY,
    FOUNDER_SUB_KEY,
    SUPPORT_COUNTS_KEY,
    API_CACHE_KEY,
    PAYMENTS_LOCAL_KEY,
    REFERRALS_LOCAL_KEY,
    PENDING_REFERRAL_KEY,
  ].forEach((k) => localStorage.removeItem(k));

  if (ownerWallet) {
    saveWalletsByHandleMap({ [OWNER_HANDLE_PROTECTED]: ownerWallet });
    if (getActiveIdentityHandle() === OWNER_HANDLE_PROTECTED) {
      localStorage.setItem(WALLET_KEY, JSON.stringify(ownerWallet));
    }
  }
  if (ownerCards.length > 0) {
    saveLocalCreators(ownerCards);
  }

  state.creators = (state.creators || []).filter((c) => normalizeHandle(c.handle) === OWNER_HANDLE_PROTECTED);
  state.adminUsers = (state.adminUsers || []).filter((u) => normalizeHandle(u.handle) === OWNER_HANDLE_PROTECTED);
  state.adminPayments = [];
  if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
    await refreshAdminFromServer({ silent: true });
  }
  renderWalletAndStats();
  renderCategories();
  renderCreators();
  renderMyChannelPanel();
  renderPartnerSection();
  renderAdminSection();
  showToast("✓ Data borrada: se eliminaron todos los demás usuarios y se conservó únicamente a @jeydedmusic.");
}

async function handleAdminMonthlyCleanup() {
  if (!isAdminUser()) return;
  if (!window.confirm("¿Ejecutar limpieza mensual del mes pasado? Se limpiarán logs antiguos de pagos, retiros ya pagados y fichas finalizadas, conservando todos los usuarios y socios activos.")) {
    return;
  }
  if (state.creatorsApiUrl && state.apiAvailable && (await ensureAdminServerToken())) {
    const res = await syncApiAction({
      action: "admin_run_monthly_cleanup",
      accessToken: state.oauthToken,
    });
    if (res && res.ok) {
      if (res.monthKey) state.lastCleanupMonth = res.monthKey;
      await refreshAdminFromServer({ silent: true });
      showToast(`✓ Limpieza mensual ejecutada (${Number(res.removedRows || 0)} registros antiguos depurados). Usuarios y socios activos intactos.`);
      return;
    }
    showToast(res?.error || "No se pudo ejecutar la limpieza mensual.");
  } else {
    showToast("Conecta la API de Google Apps Script para ejecutar la limpieza en el servidor.");
  }
}

function openAdminMarkPaidModal(aff, payoutRow = null) {
  if (!isAdminUser() || !els.adminMarkPaidModal || !payoutRow) return;
  if (payoutRow.status === "paid") {
    showToast("Esta solicitud ya fue pagada anteriormente.");
    return;
  }
  const amount = Number(payoutRow.amountUsdt || 0);
  state.activePayoutTarget = {
    handle: aff.handle,
    name: aff.name || aff.handle,
    bep20Wallet: payoutRow.bep20Wallet || aff.bep20Wallet || "",
    payoutId: payoutRow.payoutId || "",
    amountUsdt: amount,
  };

  if (els.adminPaidPartnerSummary) {
    els.adminPaidPartnerSummary.innerHTML = `
      <div><strong>Socio:</strong> ${escapeHtml(state.activePayoutTarget.name)} (${escapeHtml(state.activePayoutTarget.handle)})</div>
      <div><strong>Solicitud:</strong> <code>${escapeHtml(state.activePayoutTarget.payoutId || "Pendiente")}</code> · <strong>Red:</strong> BNB Smart Chain (BEP-20)</div>
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
        <input type="text" readonly disabled class="readonly-locked-input" value="${escapeHtml(state.activePayoutTarget.bep20Wallet || "Sin billetera")}" style="flex:1;padding:0.45rem 0.65rem;border-radius:8px;border:1px solid var(--border);font-family:monospace;font-size:0.82rem;" />
        <button id="btnCopyAdminPaidWallet" type="button" class="btn btn-secondary">Copiar Billetera</button>
      </div>
    `;
    const copyBtn = els.adminPaidPartnerSummary.querySelector("#btnCopyAdminPaidWallet");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(state.activePayoutTarget?.bep20Wallet || "");
          showToast("✓ Billetera BEP-20 del socio copiada.");
        } catch {
          showToast(state.activePayoutTarget?.bep20Wallet || "");
        }
      });
    }
  }
  if (els.adminPaidAmount) els.adminPaidAmount.value = `${amount.toFixed(2)} USDT`;
  if (els.adminPaidTxHash) els.adminPaidTxHash.value = "";
  if (els.adminPaidNote) els.adminPaidNote.value = "";
  if (els.adminMarkPaidFeedback) els.adminMarkPaidFeedback.classList.add("hidden");
  if (els.btnAdminConfirmPaid) {
    els.btnAdminConfirmPaid.disabled = false;
    els.btnAdminConfirmPaid.textContent = "Confirmar pago";
  }
  els.adminMarkPaidModal.classList.remove("hidden");
}

async function handleAdminMarkPaidSubmit(e) {
  e.preventDefault();
  if (!isAdminUser() || !state.activePayoutTarget || state.isPayingOut) return;
  const target = state.activePayoutTarget;
  const amount = Number(target.amountUsdt || 0);
  const txHash = String(els.adminPaidTxHash?.value || "").trim();
  const note = String(els.adminPaidNote?.value || "Pago confirmado vía BNB Smart Chain BEP-20").trim();

  if (amount <= 0) {
    showBoxStatus(els.adminMarkPaidFeedback, "Monto de solicitud inválido.", true);
    return;
  }

  const curPayouts = loadAffiliatePayoutsLocal();
  const dupPaid = curPayouts.find((p) => p.payoutId === target.payoutId && p.status === "paid");
  if (dupPaid) {
    showBoxStatus(els.adminMarkPaidFeedback, "Esta solicitud ya fue pagada anteriormente.", true);
    return;
  }

  state.isPayingOut = true;
  if (els.btnAdminConfirmPaid) {
    els.btnAdminConfirmPaid.disabled = true;
    els.btnAdminConfirmPaid.textContent = "Procesando pago...";
  }

  try {
    let serverRes = null;
    if (state.creatorsApiUrl && state.apiAvailable && state.oauthToken) {
      serverRes = await syncApiAction({
        action: "admin_mark_affiliate_paid",
        handle: target.handle,
        payoutId: target.payoutId,
        amountUsdt: amount,
        txHash,
        note,
        accessToken: state.oauthToken,
      });
      if (serverRes && !serverRes.ok) {
        showBoxStatus(els.adminMarkPaidFeedback, serverRes.error || "No se pudo confirmar el pago.", true);
        return;
      }
    }

    const nowIso = new Date().toISOString();
    const list = loadAffiliatesLocal();
    const idx = list.findIndex((a) => normalizeHandle(a.handle) === normalizeHandle(target.handle));
    if (idx !== -1) {
      if (serverRes?.partnerRecord) {
        list[idx] = serverRes.partnerRecord;
      } else {
        list[idx].paidTotalUsdt = Number(list[idx].paidTotalUsdt || 0) + amount;
        list[idx].balanceUsdt = Math.max(0, Math.round((Number(list[idx].balanceUsdt || 0) - amount) * 100) / 100);
        list[idx].payoutRequestedAt = "";
        list[idx].lastPaidAt = nowIso;
        list[idx].lastPayoutStatus = "paid";
        list[idx].lastPayoutAmount = amount;
        list[idx].lastPayoutTxHash = txHash;
        list[idx].lastPayoutNote = note;
      }
      saveAffiliatesLocal(list);
    }

    if (Array.isArray(serverRes?.payoutRequests)) {
      saveAffiliatePayoutsLocal(serverRes.payoutRequests);
    } else {
      const poList = loadAffiliatePayoutsLocal();
      const pIdx = poList.findIndex(
        (p) =>
          (target.payoutId && p.payoutId === target.payoutId) ||
          (normalizeHandle(p.handle) === normalizeHandle(target.handle) && isPendingPayoutStatus(p.status))
      );
      if (pIdx !== -1) {
        poList[pIdx].amountUsdt = amount;
        poList[pIdx].status = "paid";
        poList[pIdx].paidAt = nowIso;
        poList[pIdx].txHash = txHash;
        poList[pIdx].note = note;
      } else {
        poList.unshift({
          payoutId: target.payoutId || `PAYOUT-${Date.now()}`,
          handle: target.handle,
          name: target.name,
          bep20Wallet: target.bep20Wallet,
          amountUsdt: amount,
          status: "paid",
          requestedAt: nowIso,
          paidAt: nowIso,
          txHash,
          note,
        });
      }
      saveAffiliatePayoutsLocal(poList);
    }

    state.selectedAdminPayoutId = "";
    state.activePayoutTarget = null;
    if (els.adminMarkPaidModal) els.adminMarkPaidModal.classList.add("hidden");
    renderPartnerSection();
    renderAdminSection();
    showToast(`✓ Pago de $${amount.toFixed(2)} USDT confirmado como Pagado para ${target.handle}.`);
  } finally {
    state.isPayingOut = false;
    if (els.btnAdminConfirmPaid) {
      els.btnAdminConfirmPaid.disabled = false;
      els.btnAdminConfirmPaid.textContent = "Confirmar pago";
    }
  }
}

async function refreshAdminFromServer(opts = {}) {
  if (!isAdminUser() || !state.creatorsApiUrl || !state.apiAvailable) {
    renderAdminSection();
    return;
  }
  if (!state.oauthToken) {
    if (opts.interactive) {
      const ok = await ensureAdminServerToken();
      if (!ok) {
        renderAdminSection();
        return;
      }
    } else {
      renderAdminSection();
      return;
    }
  }
  const res = await syncApiAction({
    action: "admin_get_dashboard",
    accessToken: state.oauthToken,
  });
  if (res && res.ok) {
    if (Array.isArray(res.affiliates)) saveAffiliatesLocal(res.affiliates);
    if (Array.isArray(res.payments)) saveLocalPayments(res.payments);
    if (Array.isArray(res.payoutRequests)) saveAffiliatePayoutsLocal(res.payoutRequests);
    if (Array.isArray(res.users)) state.adminUsers = res.users;
    if (res.dailyStats) state.dailyStats = res.dailyStats;
    if (res.lastCleanupMonth !== undefined) state.lastCleanupMonth = String(res.lastCleanupMonth || "");
    if (typeof res.affiliateCap === "number") {
      const activeCount = Array.isArray(res.affiliates)
        ? res.affiliates.filter((a) => a.status === "active").length
        : 0;
      applyServerAffiliateStats({ cap: res.affiliateCap, activeCount });
    }
    updateRoleTabsUi();
    renderPartnerSection();
    renderAdminSection();
    if (!opts.silent) showToast("✓ Datos del panel administrativo sincronizados.");
  } else if (res && res.error && !opts.silent) {
    showToast(res.error);
  }
}

/* ==================== EVENTOS ==================== */

function notifyInviteLinkCopied(link) {
  const wallet = loadWallet();
  const used50 = Boolean(wallet.first50ReferralClaimed);
  showToast(
    used50
      ? "✓ Enlace copiado. Cuando tu referido nuevo publique su ficha ganan +20 pts ambos."
      : "✓ Enlace copiado. La 1ra vez que tu referido publique su primera ficha ganan +50 pts ambos (luego +20 pts ambos)."
  );
  if (els.generatedLinkPreview && link) {
    els.generatedLinkPreview.textContent = link;
    els.generatedLinkPreview.classList.remove("hidden");
  }
}

function bindEvents() {
  if (els.btnDismissRef) {
    els.btnDismissRef.addEventListener("click", () => {
      els.referralBanner.classList.add("hidden");
    });
  }

  [els.tabViewUser, els.tabViewPartner, els.tabViewAdmin].forEach((tab) => {
    if (!tab) return;
    tab.addEventListener("click", () => switchView(tab.getAttribute("data-view")));
  });

  if (els.btnOpenPartnerApplyModal) {
    els.btnOpenPartnerApplyModal.addEventListener("click", openPartnerApplyModal);
  }
  if (els.btnPublicPartnerApply) {
    els.btnPublicPartnerApply.addEventListener("click", openPartnerApplyModal);
  }
  if (els.btnPublicOpenPartnerPanel) {
    els.btnPublicOpenPartnerPanel.addEventListener("click", () => switchView("partner"));
  }
  if (els.btnHeroPartnerApply) {
    els.btnHeroPartnerApply.addEventListener("click", () => {
      if (isPartnerUser()) switchView("partner");
      else openPartnerApplyModal();
    });
  }

  if (els.btnYouTubeLogin) {
    els.btnYouTubeLogin.addEventListener("click", () => connectYouTubeAccount({ forceSelect: true }));
  }
  if (els.btnHeroYouTubeLogin) {
    els.btnHeroYouTubeLogin.addEventListener("click", () => connectYouTubeAccount({ forceSelect: true }));
  }
  if (els.btnSwitchYouTubeAccount) {
    els.btnSwitchYouTubeAccount.addEventListener("click", () => connectYouTubeAccount({ forceSelect: true }));
  }
  if (els.btnYouTubeLogout) els.btnYouTubeLogout.addEventListener("click", disconnectYouTubeAccount);

  if (els.videoYoutubeLink) {
    els.videoYoutubeLink.addEventListener("click", (e) => {
      if (!state.activeVideoCreator) return;
      const connected = Boolean(state.oauthToken || state.ytUser?.handle || loadUserHandle());
      if (!connected) {
        e.preventDefault();
        showBoxStatus(
          els.videoVerifyStatus,
          "Conecta primero tu cuenta de YouTube ('🔐 Conectar YouTube') para contar los segundos afuera.",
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

  if (els.btnVerifySubAction) {
    els.btnVerifySubAction.addEventListener("click", runModalFounderSubVerification);
  }
  if (els.btnVerifyComment) {
    els.btnVerifyComment.addEventListener("click", () => runVideoActionVerification({ checkComment: true, checkLike: false }));
  }
  if (els.btnVerifyLike) {
    els.btnVerifyLike.addEventListener("click", () => runVideoActionVerification({ checkComment: false, checkLike: true }));
  }

  if (els.fPlatform) {
    els.fPlatform.addEventListener("change", () => {
      syncJoinPlatformUi();
      if (els.fVideoUrl) els.fVideoUrl.dispatchEvent(new Event("input"));
    });
  }

  if (els.fVideoUrl) {
    els.fVideoUrl.addEventListener("input", () => {
      const val = els.fVideoUrl.value.trim();
      if (isTikTokUrl(val) && els.fPlatform && els.fPlatform.value !== "tiktok") {
        els.fPlatform.value = "tiktok";
        syncJoinPlatformUi();
      }
      const isTikTok = String(els.fPlatform?.value || "youtube").toLowerCase() === "tiktok" || isTikTokUrl(val);
      if (isTikTok) {
        const ttId = extractTikTokId(val);
        if (ttId || isTikTokUrl(val)) {
          if (els.formThumbImg) els.formThumbImg.classList.add("hidden");
          if (els.formThumbLabel) {
            els.formThumbLabel.textContent = ttId
              ? `✓ Video de TikTok detectado (ID ${ttId} · Listo para reproductor de 15s)`
              : "✓ Enlace de TikTok detectado (se abrirá para conteo de 15s)";
          }
          els.formThumbPreview.classList.remove("hidden");
          if (els.formVideoError) els.formVideoError.classList.add("hidden");
        } else {
          els.formThumbPreview.classList.add("hidden");
          if (els.formVideoError) els.formVideoError.classList.toggle("hidden", val.length < 8);
        }
        return;
      }

      if (els.formThumbImg) els.formThumbImg.classList.remove("hidden");
      if (els.formThumbLabel) els.formThumbLabel.textContent = "✓ Miniatura detectada automáticamente";
      const id = extractYouTubeId(val);
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
        els.formThumbImg.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
        els.formThumbPreview.classList.remove("hidden");
        if (els.formVideoError) els.formVideoError.classList.add("hidden");
      } else {
        els.formThumbPreview.classList.add("hidden");
        if (els.formVideoError) els.formVideoError.classList.toggle("hidden", val.length < 8);
      }
    });
  }

  if (els.btnPanelAddCard) els.btnPanelAddCard.addEventListener("click", openJoinModal);

  if (els.btnCopyMyRefLink) {
    els.btnCopyMyRefLink.addEventListener("click", async () => {
      const activeHandle = state.ytUser?.handle || loadUserHandle() || "@tucanal";
      const url = buildReferralUrl(activeHandle);
      try {
        await navigator.clipboard.writeText(`Súmate gratis a ImpulsaCreadores (+20 pts al iniciar y +50 pts al subir ficha): ${url}`);
        notifyInviteLinkCopied(url);
      } catch {
        showToast(`Link: ${url}`);
      }
    });
  }

  if (els.btnHeroShareTask) {
    els.btnHeroShareTask.addEventListener("click", async () => {
      const activeHandle = state.ytUser?.handle || loadUserHandle() || "";
      if (!normalizeHandle(activeHandle)) {
        await connectYouTubeAccount({ forceSelect: true });
        return;
      }
      const wallet = loadWallet();
      if (isPublishingUnlocked(wallet)) {
        openJoinModal();
        return;
      }
      document.getElementById("directorio")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  if (els.btnGoEarnFreeFromModal) {
    els.btnGoEarnFreeFromModal.addEventListener("click", () => {
      closeModal("joinModal");
      document.getElementById("directorio")?.scrollIntoView({ behavior: "smooth" });
    });
  }
  if (els.btnGoBuyPackFromModal) {
    els.btnGoBuyPackFromModal.addEventListener("click", () => {
      closeModal("joinModal");
      document.getElementById("canjes")?.scrollIntoView({ behavior: "smooth" });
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
      updateOwnPointsGateUi();
      updateFormRedeemPreview();
    });
  }
  if (els.fRedeemType) els.fRedeemType.addEventListener("change", updateFormRedeemPreview);
  if (els.fRedeemPoints) els.fRedeemPoints.addEventListener("input", updateFormRedeemPreview);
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

  if (els.platformFilters) {
    els.platformFilters.querySelectorAll(".chip[data-platform]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedPlatform = btn.getAttribute("data-platform") || "all";
        state.visibleLimit = PAGE_SIZE;
        els.platformFilters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
        renderCreators();
      });
    });
  }

  els.btnResetFilters.addEventListener("click", () => {
    state.selectedCategory = "Todos";
    state.selectedPlatform = "all";
    state.search = "";
    state.visibleLimit = PAGE_SIZE;
    els.searchInput.value = "";
    if (els.platformFilters) {
      els.platformFilters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.getAttribute("data-platform") === "all"));
    }
    renderCategories();
    renderCreators();
  });

  els.btnMarkSupported.addEventListener("click", async () => {
    if (!state.activeVideoCreator || els.btnMarkSupported.disabled || state.watchElapsed < WATCH_SECONDS) return;
    const isTikTok = getCreatorPlatform(state.activeVideoCreator) === "tiktok";
    const ytId = extractYouTubeId(state.activeVideoCreator.videoUrl || "");
    const ttId = extractTikTokId(state.activeVideoCreator.videoUrl || "");
    const videoId = isTikTok
      ? (ttId ? `tt_${ttId}` : state.activeVideoCreator.id)
      : (ytId || state.activeVideoCreator.id);
    const activeHandle = state.ytUser?.handle || loadUserHandle();

    if (state.creatorsApiUrl && (activeHandle || state.oauthToken)) {
      els.btnMarkSupported.disabled = true;
      els.btnMarkSupported.textContent = "Guardando vista...";
      const res = await syncApiAction({
        action: "verify_view",
        videoId: videoId || state.activeVideoCreator.id,
        creatorId: state.activeVideoCreator.id,
        handle: activeHandle,
        accessToken: state.oauthToken || "",
      });
      if (res && res.ok) {
        creditVerifiedPoints(state.activeVideoCreator.id, Number(res.points || VIEW_REWARD_PTS), true, res.balance, true);
        updateRetentionUi(true);
        showToast(`✓ Vista real de 15s guardada (+${res.points || VIEW_REWARD_PTS} pts).`);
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

    creditVerifiedPoints(state.activeVideoCreator.id, VIEW_REWARD_PTS, true, null, true);
    updateRetentionUi(true);
    showToast(`✓ Vista real de 15s verificada (+${VIEW_REWARD_PTS} pts propios).`);
  });

  document.getElementById("btnOpenJoinModal").addEventListener("click", openJoinModal);
  if (els.btnHeroJoin) els.btnHeroJoin.addEventListener("click", openJoinModal);
  if (els.btnFirstMemberJoin) els.btnFirstMemberJoin.addEventListener("click", openJoinModal);

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal("videoModal");
      closeModal("joinModal");
      closeModal("paymentModal");
      closeModal("partnerApplyModal");
    }
  });

  els.joinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(els.joinForm);
    const rawHandle = String(formData.get("handle") || "").trim();
    const handle = formatHandle(rawHandle);
    const isAdminSession = isAdminUser();

    if (isAdminSession && !state.oauthToken) {
      await connectYouTubeAccount();
      if (!state.oauthToken) {
        showToast("Conecta tu cuenta Admin (jeydedmusic@gmail.com) para validar tus permisos sin puntos.");
        return;
      }
    }

    const wallet = loadWallet();
    const founderBypass = isAdminUser();
    if (!founderBypass && !isPublishingUnlocked(wallet)) {
      updateOwnPointsGateUi();
      showToast(`Reúne primero ${OWN_POINTS_UNLOCK_TARGET} puntos propios en la vitrina (o un paquete USDT). Solo el Admin publica sin puntos.`);
      return;
    }

    const videoUrlVal = String(formData.get("videoUrl") || "").trim();
    const chosenPlatform = (String(formData.get("platform") || "youtube").toLowerCase() === "tiktok" || isTikTokUrl(videoUrlVal))
      ? "tiktok"
      : "youtube";
    const isTikTokCard = chosenPlatform === "tiktok";

    if (isTikTokCard) {
      if (!isTikTokUrl(videoUrlVal)) {
        if (els.formVideoError) els.formVideoError.classList.remove("hidden");
        showToast("Pega un enlace válido de video de TikTok.");
        return;
      }
    } else {
      const videoIdCheck = extractYouTubeId(videoUrlVal);
      if (!videoIdCheck || !/^[a-zA-Z0-9_-]{11}$/.test(videoIdCheck)) {
        if (els.formVideoError) els.formVideoError.classList.remove("hidden");
        showToast("Pega el enlace de un video específico de YouTube (11 caracteres de ID).");
        return;
      }
    }
    if (els.formVideoError) els.formVideoError.classList.add("hidden");

    saveUserHandle(handle);

    const minPtsRequired = isTikTokCard ? 1 : 2;
    const { unitCost, label, requestedPts, units, usedPts } = getFormRedeemCalc();
    if (!founderBypass && (requestedPts <= 0 || usedPts < minPtsRequired || units === 0)) {
      updateFormRedeemPreview();
      showToast(`Debes aplicar al menos ${minPtsRequired} punto(s) disponibles (ej. ${unitCost} pt para 1 ${label}). Solo el Admin publica sin puntos.`);
      return;
    }
    if (requestedPts > 0 && units === 0) {
      updateFormRedeemPreview();
      showToast(`Necesitas al menos ${unitCost} pts para canjear 1 unidad de ${label}.`);
      return;
    }
    if (!founderBypass && usedPts > wallet.points) {
      updateFormRedeemPreview();
      showToast(`Saldo insuficiente: tienes ${wallet.points} pts disponibles y seleccionaste ${usedPts} pts.`);
      return;
    }

    const boostLabel = usedPts > 0 && units > 0
      ? `${units} ${label}`
      : founderBypass
        ? "Prioridad Administrador #1"
        : isTikTokCard
          ? "Vistas Reales TikTok (15s)"
          : "Vistas, Likes, Comentarios y Suscriptores";

    const newEntry = {
      id: founderBypass ? `admin-${Date.now()}` : `creator-${Date.now()}`,
      platform: chosenPlatform,
      name: String(formData.get("name") || "").trim(),
      handle,
      category: String(formData.get("category") || "Música y Producción"),
      channelUrl: String(formData.get("channelUrl") || "").trim(),
      videoUrl: videoUrlVal,
      boostGoal: boostLabel,
      pitch: String(formData.get("pitch") || "").trim(),
      invitedBy: String(formData.get("invitedBy") || "").trim(),
      openToCollab: Boolean(formData.get("openToCollab")),
      founderSubConfirmed: true,
      tier: founderBypass ? "founder" : "activo",
      isFounder: founderBypass,
      isAdminPriority: founderBypass,
      referrals: 0,
      karma: founderBypass ? 100 : 1,
      effortPoints: wallet.points,
      boostPoints: founderBypass ? 999999 : usedPts,
      boostQuota: units,
      orderCost: usedPts,
      orderQuota: units,
      orderStartSupports: 0,
      orderFinished: false,
      isVip200: Boolean(wallet.hasVip200),
      createdAt: new Date().toISOString(),
      boostedAt: founderBypass || usedPts > 0 ? new Date().toISOString() : "",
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
    updateOwnPointsGateUi();

    if (state.creatorsApiUrl && state.apiAvailable && (!apiResult || !apiResult.ok)) {
      showToast((apiResult && apiResult.error) || "No se pudo publicar en el servidor.");
      return;
    }

    if (apiResult && apiResult.id) newEntry.id = apiResult.id;

    if (apiResult && typeof apiResult.balance === "number") {
      setWalletBalanceFromServer(apiResult.balance);
      if (apiResult.referralReleased && apiResult.referralBonusAwarded > 0) {
        const uw = loadWallet();
        uw.referralBonusUnlocked = true;
        uw.lockedPoints = 0;
        saveWallet(uw, handle);
        showToast(`🎉 ¡Ficha publicada! Se acreditaron +${apiResult.referralBonusAwarded} pts para ti y +${apiResult.referralBonusAwarded} pts para tu invitador.`);
      }
    } else if (!founderBypass) {
      const updatedWallet = loadWallet();
      if (usedPts > 0) {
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
      const pubRel = processDoubleReferralReleaseOnPublishLocal(handle, newEntry.invitedBy);
      if (pubRel.unlockedNow && pubRel.bonusAdded > 0) {
        showToast(`🎉 ¡Ficha publicada! Se acreditaron +${pubRel.bonusAdded} pts para ti y +${pubRel.bonusAdded} pts para ${formatHandle(pubRel.inviterClean)}.`);
      }
    }

    const normVideo = String(newEntry.videoUrl).trim().toLowerCase();
    state.creators = state.creators.filter(
      (c) => !(normalizeHandle(c.handle) === normalizeHandle(handle) && String(c.videoUrl || "").trim().toLowerCase() === normVideo)
    );

    addLocalCreator(newEntry);
    state.creators.unshift({ ...newEntry, isLocalPreview: true });
    state.lastSubmittedHandle = handle;

    renderWalletAndStats();
    renderCategories();
    renderCreators();
    renderMyChannelPanel();
    renderPartnerSection();

    const qInfo = getQueueInfo(newEntry);
    const queueMsg = founderBypass
      ? "Publicado con Prioridad Administrador #1 en la vitrina."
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
    updateOwnPointsGateUi();
    syncJoinPlatformUi();
    updateFormRedeemPreview();
  });

  if (els.btnShareOwnCard) {
    els.btnShareOwnCard.addEventListener("click", async () => {
      const link = buildReferralUrl(state.lastSubmittedHandle || "@tucanal");
      try {
        await navigator.clipboard.writeText(`Súmate gratis a ImpulsaCreadores: ${link}`);
        showToast("✓ Tu enlace personal fue copiado.");
      } catch {
        showToast(`Link: ${link}`);
      }
    });
  }

  if (els.myHandleInput) {
    els.myHandleInput.addEventListener("input", () => {
      const val = els.myHandleInput.value.trim();
      els.myHandleInput.dataset.customEdited = val ? "true" : "";
      refreshAutoInviteLink(false);
      if (els.copyFeedback) els.copyFeedback.textContent = "";
    });
  }

  els.btnGenerateRefLink.addEventListener("click", async () => {
    const fallbackHandle = state.ytUser?.handle || loadUserHandle() || "";
    const rawHandle = (els.myHandleInput?.value || fallbackHandle).trim();
    if (!normalizeHandle(rawHandle)) {
      if (els.copyFeedback) {
        els.copyFeedback.textContent = "Conecta tu YouTube o escribe tu @usuario primero.";
      }
      els.myHandleInput?.focus();
      return;
    }
    const formatted = formatHandle(rawHandle);
    if (els.myHandleInput && !els.myHandleInput.value.trim()) {
      els.myHandleInput.value = formatted;
    }
    const link = buildReferralUrl(formatted);
    els.generatedLinkPreview.textContent = link;
    els.generatedLinkPreview.classList.remove("hidden");
    try {
      await navigator.clipboard.writeText(link);
      els.copyFeedback.textContent = "✓ Enlace copiado: +50 pts ambos al publicar la 1ra ficha de referido (luego +20 pts ambos al publicar).";
      notifyInviteLinkCopied(link);
    } catch {
      els.copyFeedback.textContent = "Copia tu enlace de arriba.";
    }
  });

  document.querySelectorAll(".btn-pay-pack[data-pack-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const usdt = Number(btn.getAttribute("data-usdt") || 20);
      const fee = Number(btn.getAttribute("data-fee") || 0.29);
      openPaymentModal({
        id: btn.getAttribute("data-pack-id") || "pack-20",
        usdt,
        networkFee: fee,
        totalToSend: Number(btn.getAttribute("data-total-send") || (usdt + fee)),
        minNetUsdt: Number(btn.getAttribute("data-min-net") || (usdt - 0.05)),
        points: Number(btn.getAttribute("data-pts") || 500),
        subsEq: Number(btn.getAttribute("data-subs") || 50),
        vip: btn.getAttribute("data-vip") === "true",
      });
    });
  });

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

  if (els.btnCheckWebhook) els.btnCheckWebhook.addEventListener("click", checkPaymentWebhook);
  if (els.paymentVerifyForm) els.paymentVerifyForm.addEventListener("submit", handlePaymentSubmit);

  if (els.affJoinForm) els.affJoinForm.addEventListener("submit", handleAffiliateJoin);
  if (els.btnRefreshPartnerPanel) {
    els.btnRefreshPartnerPanel.addEventListener("click", async () => {
      const h = normalizeHandle(state.ytUser?.handle || loadUserHandle() || "");
      if (!h) return;
      await syncWalletFromServer(h, state.oauthToken || "");
      showToast("✓ Panel de socio actualizado con los últimos datos.");
    });
  }
  if (els.btnCopyAffLink) {
    els.btnCopyAffLink.addEventListener("click", async () => {
      const url = els.affUniqueLink?.textContent || "";
      try {
        await navigator.clipboard.writeText(url);
        showToast("✓ Tu enlace único de afiliado fue copiado.");
      } catch {
        showToast(url);
      }
    });
  }
  if (els.affBinanceForm) els.affBinanceForm.addEventListener("submit", handleSaveAffiliateBinance);
  if (els.btnAffRequestPayout) els.btnAffRequestPayout.addEventListener("click", openPartnerPayoutModal);
  if (els.btnPartnerResign) els.btnPartnerResign.addEventListener("click", handlePartnerResign);
  if (els.partnerPayoutForm) els.partnerPayoutForm.addEventListener("submit", handleRequestAffiliatePayout);
  if (els.btnAdminSaveCap) els.btnAdminSaveCap.addEventListener("click", handleAdminSaveCap);
  if (els.btnAdminRefresh) els.btnAdminRefresh.addEventListener("click", () => refreshAdminFromServer({ interactive: true }));
  if (els.btnAdminMonthlyCleanup) els.btnAdminMonthlyCleanup.addEventListener("click", handleAdminMonthlyCleanup);
  if (els.btnAdminResetAllUsers) els.btnAdminResetAllUsers.addEventListener("click", handleAdminResetAllUsers);
  if (els.btnAdminAuthSync) els.btnAdminAuthSync.addEventListener("click", () => refreshAdminFromServer({ interactive: true }));
  if (els.btnAdminPaySelected) els.btnAdminPaySelected.addEventListener("click", openSelectedAdminPayoutModal);
  if (els.adminAddPartnerForm) els.adminAddPartnerForm.addEventListener("submit", handleAdminAddPartner);
  if (els.adminMarkPaidForm) els.adminMarkPaidForm.addEventListener("submit", handleAdminMarkPaidSubmit);
}

init();
