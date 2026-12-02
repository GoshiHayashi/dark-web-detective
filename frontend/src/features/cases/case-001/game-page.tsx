"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Eye } from "lucide-react";
import HomePage from "@/features/home/home-page";
import {
  activeCase as fallbackCase,
  company as fallbackCompany,
  evidence as fallbackEvidence,
  initialState,
  links as fallbackLinks,
  suspects as fallbackSuspects,
  type GameState,
  type Screen,
} from "./game";
const SESSION_STORAGE = "dwd-case-session-v1";
const GAME_STATE_HANDOFF = "dwd-case-state-handoff-v1";
const CASE_SLUG = "case-001";
const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "");
type RemoteCase = {
  id: string;
  slug: string;
  case_number: string;
  title: string;
  subtitle: string;
  metadata: Record<string, string>;
  content: {
    company: typeof fallbackCompany;
    listing: typeof fallbackCase;
    evidence: typeof fallbackEvidence;
    links: typeof fallbackLinks;
    suspects: typeof fallbackSuspects;
    assets: Record<string, string>;
  };
};
const steps: Screen[] = [
  "home",
  "story",
  "kitchen",
  "corridor",
  "security",
  "departments",
  "case",
  "investigation",
  "board",
  "verdict",
  "report",
];
type SnakePoint = { x: number; y: number };
const SNAKE_GRID_SIZE = 14;
const SNAKE_START: SnakePoint[] = [
  { x: 5, y: 7 },
  { x: 4, y: 7 },
  { x: 3, y: 7 },
];
const SNAKE_FOOD_START: SnakePoint = { x: 8, y: 7 };
function isScreenUnlocked(screen: Screen, state: GameState) {
  const index = steps.indexOf(screen);
  if (index < 0) return false;
  if (index <= 1) return true;
  if (!state.investigationStarted) return false;
  if (index <= 2) return true;
  if (index === 3) return state.kitchenClues.length >= 5;
  if (index === 4) return state.securityNoteFound && state.doorUnlocked;
  if (index === 5) return state.cctvPuzzleSolved;
  if (index === 6) return state.completedDepartments.length === 3;
  if (index === 7) return state.completedDepartments.length === 3;
  if (index === 8) return state.analyzed.length >= fallbackEvidence.length;
  if (index === 9)
    return state.collected.length >= 3 && state.connections.length >= 3;
  return state.reportSubmitted;
}
const screenPaths: Record<Screen, string> = {
  home: "/home",
  story: "/case-001/story",
  kitchen: "/case-001/kitchen",
  corridor: "/case-001/map",
  security: "/case-001/cctv",
  departments: "/case-001/departments",
  case: "/case-001/file",
  investigation: "/case-001/investigation",
  board: "/case-001/evidence-board",
  verdict: "/case-001/interrogation",
  report: "/case-001/report",
};
const evidenceArtwork: Record<string, string> = {
  K01: "/assets/pixel/evidence/K01-empty-cake-box.png",
  K02: "/assets/pixel/evidence/K02-cream-fork.png",
  K03: "/assets/pixel/evidence/K03-department-note.png",
  K04: "/assets/pixel/evidence/K04-greeting-card.png",
  K05: "/assets/pixel/evidence/K05-cctv-stills.png",
  K06: "/assets/pixel/evidence/K06-interview-and-lunchbox.png",
};
const portraitArtwork: Record<string, { still: string; talking: string }> = {
  "thu-ha": {
    still: "/assets/pixel/characters/thu-ha-marketing.png",
    talking: "/assets/pixel/characters/talking/thu-ha-talking.png",
  },
  "minh-anh": {
    still: "/assets/pixel/characters/minh-anh-it.png",
    talking: "/assets/pixel/characters/talking/minh-anh-talking.png",
  },
  "quoc-bao": {
    still: "/assets/pixel/characters/quoc-bao-neutral.png",
    talking: "/assets/pixel/characters/talking/quoc-bao-talking.png",
  },
  tuan: {
    still: "/assets/pixel/characters/tuan-cctv.png",
    talking: "/assets/pixel/characters/talking/tuan-talking.png",
  },
  thanh: {
    still: "/assets/pixel/characters/thanh-maintenance.png",
    talking: "/assets/pixel/characters/talking/thanh-talking.png",
  },
};
const storyIntro =
  "Thứ Hai, 12 giờ trưa, một ngày làm việc bình thường tại Công ty Mất Gì Cũng Tìm — cho đến khi chiếc bánh kem 350.000 VNĐ bạn cất trong tủ lạnh biến mất. Camera phòng bếp ngừng hoạt động. Không ai nhận đã nhìn thấy gì, và chẳng ai chịu nhận đã ăn bánh. Bạn là nhân viên An ninh mạng của Phòng Điều tra nội bộ. Đây có thể không phải một cuộc tấn công mạng, nhưng chắc chắn là một vụ án cần điều tra.";
const kitchenObjects = [
  {
    id: "K01",
    name: "TỦ LẠNH",
    marker: "K01",
    clue: "Hộp bánh trống. Nhãn tên bị gấp xuống dưới đáy hộp.",
    position: "fridge",
    kind: "green",
  },
  {
    id: "K02",
    name: "NĨA DÍNH KEM",
    marker: "K02",
    clue: "Chiếc nĩa dính kem vani và vụn chocolate.",
    position: "counter",
    kind: "blue",
  },
  {
    id: "K03",
    name: "MẨU GIẤY MÃ PHÒNG BAN",
    marker: "K03",
    clue: "Ba ký hiệu DEV-07, MKT-03 và FIN-02 trên mẩu giấy cạnh tủ lạnh. Các mã cho biết những phòng ban cần xác minh.",
    position: "bin",
    kind: "red",
  },
  {
    id: "K04",
    name: "TẤM THIỆP",
    marker: "K04",
    clue: "Thiệp chúc mừng công ty có thể khiến người ta tưởng bánh là đồ chung.",
    position: "noticeboard",
    kind: "info",
  },
  {
    id: "MAP",
    name: "MẢNH SƠ ĐỒ",
    marker: "MAP",
    clue: "Mảnh sơ đồ văn phòng: DEV-07 · MKT-03 · FIN-02. Bản đồ điện tử đã được lưu vào hồ sơ.",
    position: "map-fragment",
    kind: "info",
  },
];
const kitchenObjectArtwork: Record<string, string> = {
  K01: evidenceArtwork.K01,
  K02: evidenceArtwork.K02,
  K03: evidenceArtwork.K03,
  K04: evidenceArtwork.K04,
  MAP: "/assets/pixel/scenes/office-floor-plan.png",
};
const derivedEvidence = [
  {
    id: "R01",
    number: "08",
    title: "Nhãn chủ sở hữu được giải mã",
    summary: "Mã FIN-02 trên hộp bánh được đối chiếu với danh sách phòng ban.",
    content: "K01 · Hộp bánh trống có nhãn FIN-02 bị che.\nK03 · Bảng mã xác nhận FIN-02 thuộc phòng Tài chính – Kế toán.\n\nKết luận: chiếc bánh thuộc về một nhân viên phòng Tài chính; chưa đủ để kết luận ai đã lấy bánh.",
    ingredients: ["K01", "K03"],
    image: evidenceArtwork.K01,
  },
  {
    id: "R02",
    number: "09",
    title: "Mốc thời gian Quốc Bảo quay lại",
    summary: "Mã FIN-02 và nhật ký camera đặt Quốc Bảo tại bếp hai lần.",
    content: "R01 · FIN-02 dẫn đến phòng Tài chính – Kế toán.\nK05 · Nhật ký camera ghi đối tượng C vào bếp lúc 11:20 và quay lại lúc 11:42.\n\nKết luận: Quốc Bảo có cơ hội quay lại hiện trường; cần đối chiếu với lời khai và dấu vết vật lý.",
    ingredients: ["R01", "K05"],
    image: evidenceArtwork.K05,
  },
  {
    id: "R03",
    number: "10",
    title: "Đối chiếu dấu kem và vụn bánh",
    summary: "Dấu vết trên nĩa khớp với hộp nhựa được nhắc trong biên bản.",
    content: "K02 · Nĩa tại bếp có kem vani và vụn chocolate.\nK06 · Hộp nhựa của Quốc Bảo có dấu kem khô và vụn bánh tương tự.\n\nKết luận: dấu vết củng cố lời khai và các dữ kiện camera; không nên dùng riêng lẻ để kết tội.",
    ingredients: ["K02", "K06"],
    image: evidenceArtwork.K02,
  },
];
const craftItemNumbers: Record<string, string> = {
  K01: "01", K02: "02", K03: "03", K04: "04", MAP: "05", K05: "06", K06: "07",
  R01: "08", R02: "09", R03: "10",
};
let interactionVolume = 0.35;
function playSoundEffect(kind: "tap" | "success" = "tap") {
  if (interactionVolume <= 0 || typeof window === "undefined") return;
  const AudioContextClass = window.AudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const notes = kind === "success" ? [660, 880] : [520];
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime + index * 0.09;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, interactionVolume * 0.1),
      startAt + 0.015,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.12);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.13);
    oscillator.onended = () => {
      if (index === notes.length - 1) void context.close();
    };
  });
}
export default function GamePage({ initialScreen }: { initialScreen: Screen }) {
  const router = useRouter();
  const pathname = usePathname();
  const [g, setG] = useState<GameState>({
    ...initialState,
    screen: initialScreen,
  });
  const [remoteCase, setRemoteCase] = useState<RemoteCase | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const sessionTokenRef = useRef("");
  const sessionCreationRef = useRef<Promise<string> | null>(null);
  const lastSavedRef = useRef("");
  const saveTimerRef = useRef<number | null>(null);
  const [selected, setSelected] = useState("K01");
  const [evidencePanelOpen, setEvidencePanelOpen] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [caseMusic, setCaseMusic] = useState<HTMLAudioElement | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [musicVolume, setMusicVolume] = useState(35);
  const [effectVolume, setEffectVolume] = useState(35);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [openingCase, setOpeningCase] = useState(false);
  const [notice, setNotice] = useState("");
  const [now, setNow] = useState(0);
  const [draggedEvidence, setDraggedEvidence] = useState("");
  const [selectedConnection, setSelectedConnection] = useState("");
  const [selectedSuspect, setSelectedSuspect] = useState("");
  const [caseSuspect, setCaseSuspect] = useState("");
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [tutorialChoice, setTutorialChoice] = useState<number | null>(null);
  const [tutorialLinked, setTutorialLinked] = useState(false);
  const [selectedKitchenItem, setSelectedKitchenItem] = useState("");
  const [selectedKitchenPair, setSelectedKitchenPair] = useState("");
  const [itemHelpOpen, setItemHelpOpen] = useState(false);
  const [clueJournalOpen, setClueJournalOpen] = useState(false);
  const [selectedJournalEvidence, setSelectedJournalEvidence] = useState("K01");
  const [craftFirst, setCraftFirst] = useState("");
  const [craftSecond, setCraftSecond] = useState("");
  const [craftNotice, setCraftNotice] = useState("");
  const [journalPageTurn, setJournalPageTurn] = useState(false);
  const [journalTurnDirection, setJournalTurnDirection] = useState<"left" | "right">("left");
  const [journalLeaving, setJournalLeaving] = useState(false);
  const [journalEntryKey, setJournalEntryKey] = useState(0);
  const [clueJournalTab, setClueJournalTab] = useState<
    "collection" | "inference"
  >("collection");
  const [inferenceFirst, setInferenceFirst] = useState("");
  const [inferenceSecond, setInferenceSecond] = useState("");
  const [inferenceNotice, setInferenceNotice] = useState("");
  const [storyCharacters, setStoryCharacters] = useState(0);
  const [lockInput, setLockInput] = useState("");
  const [corridorPhase, setCorridorPhase] = useState(0);
  const [securityNoteOpen, setSecurityNoteOpen] = useState(false);
  const [snakeBody, setSnakeBody] = useState<SnakePoint[]>(SNAKE_START);
  const snakeBodyRef = useRef<SnakePoint[]>(SNAKE_START);
  const [snakeFood, setSnakeFood] = useState<SnakePoint>(SNAKE_FOOD_START);
  const snakeFoodRef = useRef<SnakePoint>(SNAKE_FOOD_START);
  const snakeDirectionRef = useRef<SnakePoint>({ x: 1, y: 0 });
  const snakeScoreRef = useRef(0);
  const [snakeStarted, setSnakeStarted] = useState(false);
  const [activeDepartment, setActiveDepartment] = useState("");
  const [departmentChoice, setDepartmentChoice] = useState("");
  const [departmentObjects, setDepartmentObjects] = useState<string[]>([]);
  const [sceneToast, setSceneToast] = useState("");
  const [interactionPulse, setInteractionPulse] = useState(0);
  const [timeoutPhase, setTimeoutPhase] = useState(0);
  const company = remoteCase?.content?.company ?? fallbackCompany;
  const evidence = remoteCase?.content?.evidence ?? fallbackEvidence;
  const links = remoteCase?.content?.links ?? fallbackLinks;
  const suspects = remoteCase?.content?.suspects ?? fallbackSuspects;
  const craftMaterials = [
    ...evidence
      .filter((item) => g.collected.includes(item.id))
      .map((item) => ({ id: item.id, number: craftItemNumbers[item.id] ?? item.id, title: item.title, image: evidenceArtwork[item.id] })),
    ...(g.kitchenClues.includes("MAP")
      ? [{ id: "MAP", number: craftItemNumbers.MAP, title: "Mảnh sơ đồ văn phòng", image: kitchenObjectArtwork.MAP }]
      : []),
    ...derivedEvidence
      .filter((item) => g.craftedItems.includes(item.id))
      .map(({ id, number, title, image }) => ({ id, number, title, image })),
  ];
  const activeCase = remoteCase
    ? {
        ...fallbackCase,
        id: remoteCase.id,
        number: remoteCase.case_number,
        title: remoteCase.title,
        subtitle: remoteCase.subtitle,
        value: remoteCase.metadata.value || fallbackCase.value,
      }
    : fallbackCase;
  const assetUrl = (localPath: string) =>
    remoteCase?.content?.assets?.[localPath] ?? localPath;
  useEffect(() => {
    let live = true;
    fetch(`${API}/api/cases/${CASE_SLUG}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Không tải được nội dung hồ sơ.");
        return (await response.json()) as RemoteCase;
      })
      .then((content) => {
        if (live) setRemoteCase(content);
      })
      .catch(() => {
        if (live) setSceneToast("Đang dùng dữ liệu dự phòng; API hồ sơ chưa sẵn sàng.");
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    let live = true;
    (async () => {
      let serverStateLoaded = false;
      let handoffState: Partial<GameState> | null = null;
      try {
        const handoff = sessionStorage.getItem(GAME_STATE_HANDOFF);
        if (handoff) handoffState = JSON.parse(handoff) as Partial<GameState>;
        const raw = sessionStorage.getItem(SESSION_STORAGE);
        if (raw) {
          const saved = JSON.parse(raw) as { id?: string; token?: string };
          if (saved.id && saved.token) {
            sessionTokenRef.current = saved.token;
            const r = await fetch(`${API}/api/sessions/${saved.id}`, {
              headers: { "x-game-session-token": saved.token },
            });
            if (r.ok) {
              const d = await r.json();
              if (live) {
                setSessionId(d.id);
                setG({ ...initialState, ...d.state, ...handoffState, screen: initialScreen });
                lastSavedRef.current = JSON.stringify(d.state);
                serverStateLoaded = true;
              }
            } else {
              sessionStorage.removeItem(SESSION_STORAGE);
              sessionTokenRef.current = "";
            }
          }
        }
      } catch {
      } finally {
        if (live) {
          if (!serverStateLoaded && handoffState)
            setG({ ...initialState, ...handoffState, screen: initialScreen });
          setHydrated(true);
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [initialScreen]);
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(GAME_STATE_HANDOFF, JSON.stringify(g));
    } catch {
      // API session persistence remains available if this temporary cache is blocked.
    }
  }, [g, hydrated]);
  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("dwd-case-001-settings") || "{}",
      );
      if (Number.isFinite(saved.musicVolume))
        setMusicVolume(Math.max(0, Math.min(100, saved.musicVolume)));
      if (Number.isFinite(saved.effectVolume))
        setEffectVolume(Math.max(0, Math.min(100, saved.effectVolume)));
    } catch {
      /* Ignore invalid local preferences. */
    }
  }, []);
  useEffect(() => {
    interactionVolume = effectVolume / 100;
    localStorage.setItem(
      "dwd-case-001-settings",
      JSON.stringify({ language: "vi", musicVolume, effectVolume }),
    );
    if (caseMusic) caseMusic.volume = musicVolume / 100;
  }, [musicVolume, effectVolume, caseMusic]);
  useEffect(() => {
    document.body.dataset.gameTheme = g.screen === "home" ? "legacy" : "cute";
  }, [g.screen]);
  useEffect(() => {
    document.documentElement.lang = "vi";
  }, []);

  useEffect(() => {
    const restoreMotionPreference = () =>
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    const storedMotion = localStorage.getItem("dwd-reduced-motion");
    if (storedMotion !== null) setReducedMotion(storedMotion === "true");
    else restoreMotionPreference();
  }, []);
  useEffect(() => {
    if (!settingsOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [settingsOpen]);
  useEffect(() => {
    if (g.screen === "report") {
      setCaseMusic(null);
      return;
    }
    const music = new Audio(
      g.screen === "home" ? "/audio/home.mp3" : "/audio/kichban-1.mp3",
    );
    music.loop = true;
    music.volume = g.screen === "home" ? musicVolume / 100 : 0;
    setCaseMusic(music);
    if (musicVolume > 0) void music.play().catch(() => {});
    return () => {
      music.pause();
      music.src = "";
    };
  }, [g.screen === "home", g.screen === "report"]);
  useEffect(() => {
    if (!caseMusic) return;
    const targetVolume = musicVolume / 100;
    if (g.screen === "home" || g.screen === "report") {
      caseMusic.volume = targetVolume;
      if (musicVolume > 0 && g.screen !== "report")
        void caseMusic.play().catch(() => {});
      else caseMusic.pause();
      return;
    }
    if (musicVolume <= 0) {
      caseMusic.volume = 0;
      caseMusic.pause();
      return;
    }
    caseMusic.volume = 0;
    void caseMusic.play().catch(() => {});
    let frame = 0;
    let cancelled = false;
    const startedAt = performance.now();
    const fadeIn = (time: number) => {
      if (cancelled) return;
      const progress = Math.min(1, (time - startedAt) / 1100);
      caseMusic.volume = Math.max(0, Math.min(1, targetVolume * progress));
      if (progress < 1) frame = window.requestAnimationFrame(fadeIn);
    };
    frame = window.requestAnimationFrame(fadeIn);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [musicVolume, caseMusic, g.screen]);
  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const onTransitionStart = (event: Event) => {
      const detail = (event as CustomEvent<{ duration?: number }>).detail;
      const duration = Math.max(150, detail?.duration ?? 500);
      if (!caseMusic || g.screen !== "home") return;
      cancelled = false;
      window.cancelAnimationFrame(frame);
      const startingVolume = caseMusic.volume;
      const startedAt = performance.now();
      const fade = (time: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (time - startedAt) / duration);
        caseMusic.volume = Math.max(0, Math.min(1, startingVolume * (1 - progress)));
        if (progress < 1) frame = window.requestAnimationFrame(fade);
        else caseMusic.pause();
      };
      frame = window.requestAnimationFrame(fade);
    };
    const cancelFade = () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
    window.addEventListener("dwd-case-transition-start", onTransitionStart);
    window.addEventListener("dwd-case-transition-cancel", cancelFade);
    return () => {
      window.removeEventListener(
        "dwd-case-transition-start",
        onTransitionStart,
      );
      window.removeEventListener("dwd-case-transition-cancel", cancelFade);
      cancelFade();
    };
  }, [caseMusic, g.screen]);
  useEffect(() => {
    if (!hydrated || !sessionId || !sessionTokenRef.current) return;
    const saveState = { ...g };
    const serialized = JSON.stringify(saveState);
    if (serialized === lastSavedRef.current) return;
    const isTimerOnlyUpdate = (() => {
      try {
        const previous = JSON.parse(lastSavedRef.current) as GameState;
        return JSON.stringify({ ...previous, timeRemaining: 0 }) ===
          JSON.stringify({ ...saveState, timeRemaining: 0 });
      } catch {
        return false;
      }
    })();
    if (isTimerOnlyUpdate && saveState.timeRemaining > 0) {
      if (saveState.timeRemaining % 15 !== 0) return;
    }
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      const token = sessionTokenRef.current;
      try {
        const response = await fetch(`${API}/api/sessions/${sessionId}`, {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            "x-game-session-token": token,
          },
          body: JSON.stringify({ state: saveState }),
        });
        if (response.ok) {
          lastSavedRef.current = serialized;
        } else {
          setSceneToast("Chưa lưu được tiến trình lên máy chủ. Kiểm tra kết nối API.");
        }
      } catch {
        setSceneToast("Mất kết nối máy chủ; tiến trình chưa được lưu.");
      }
    }, 450);
    return () => {
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    };
  }, [g, hydrated, sessionId]);
  useEffect(() => {
    if (
      !hydrated ||
      g.investigationStarted ||
      g.screen === "home" ||
      g.screen === "story" ||
      g.screen === "report"
    )
      return;
    setG((current) => ({ ...current, screen: "story" }));
  }, [g.screen, g.investigationStarted, hydrated]);
  useEffect(() => {
    if (!hydrated || g.screen === "home" || isScreenUnlocked(g.screen, g))
      return;
    const fallback = [...steps]
      .reverse()
      .find((screen) => isScreenUnlocked(screen, g));
    setG((current) => ({ ...current, screen: fallback ?? "story" }));
  }, [g, hydrated]);
  useEffect(() => {
    if (!hydrated || pathname === screenPaths[g.screen]) return;
    router.push(screenPaths[g.screen], { scroll: false });
  }, [g.screen, hydrated, pathname, router]);
  const ensureSession = async () => {
    if (sessionId && sessionTokenRef.current) return sessionId;
    if (sessionCreationRef.current) return sessionCreationRef.current;
    const creation = (async () => {
      const r = await fetch(`${API}/api/cases/${CASE_SLUG}/sessions`, {
        method: "POST",
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Không tạo được phiên điều tra.");
      sessionTokenRef.current = d.token;
      sessionStorage.setItem(
        SESSION_STORAGE,
        JSON.stringify({ id: d.id, token: d.token }),
      );
      setSessionId(d.id);
      const nextState = {
        ...initialState,
        ...d.state,
        screen: g.screen,
        investigationStarted: g.investigationStarted,
        timeRemaining: g.timeRemaining,
      };
      setG(nextState);
      lastSavedRef.current = JSON.stringify(d.state);
      const saveResponse = await fetch(`${API}/api/sessions/${d.id}`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "x-game-session-token": d.token,
        },
        body: JSON.stringify({ state: nextState }),
      });
      if (!saveResponse.ok) throw new Error("Không lưu được phiên điều tra.");
      lastSavedRef.current = JSON.stringify(nextState);
      return d.id as string;
    })();
    sessionCreationRef.current = creation;
    try {
      return await creation;
    } finally {
      sessionCreationRef.current = null;
    }
  };
  const api = async (path: string, body?: unknown) => {
    const id = await ensureSession();
    const r = await fetch(`${API}/api/sessions/${id}/${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-game-session-token": sessionTokenRef.current,
      },
      body: JSON.stringify(body ?? {}),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "API error");
    if (d.state)
      setG((current) => ({
        ...initialState,
        ...d.state,
        investigationStarted: current.investigationStarted,
        timeRemaining: current.timeRemaining,
      }));
    return d;
  };
  useEffect(() => {
    if (
      !g.investigationStarted ||
      g.screen === "report" ||
      g.timeRemaining <= 0 ||
      g.reportSubmitted
    )
      return;
    const t = window.setInterval(() => setNow((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, [
    g.screen,
    g.investigationStarted,
    g.timeRemaining > 0,
    g.reportSubmitted,
  ]);
  useEffect(() => {
    if (g.screen !== "story") return;
    setStoryCharacters(0);
    const timer = window.setInterval(() => {
      setStoryCharacters((current) => {
        if (current >= storyIntro.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 2;
      });
    }, 34);
    return () => window.clearInterval(timer);
  }, [g.screen]);
  useEffect(() => {
    if (g.screen !== "security" || g.cctvPuzzleSolved) return;
    if (g.securityTimeRemaining <= 0) {
      setG((current) => ({
        ...current,
        investigationStarted: false,
        ending: "unsolved",
        reportSubmitted: true,
        screen: "report",
      }));
      return;
    }
    const timer = window.setInterval(() => {
      let expired = false;
      setG((current) => {
        if (current.screen !== "security" || current.cctvPuzzleSolved) return current;
        if (current.securityTimeRemaining <= 1) {
          expired = true;
          return {
            ...current,
            securityTimeRemaining: 0,
            investigationStarted: false,
            ending: "unsolved",
            reportSubmitted: true,
            screen: "report",
          };
        }
        return { ...current, securityTimeRemaining: current.securityTimeRemaining - 1 };
      });
      if (expired) setTimeoutPhase(0);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [g.screen, g.cctvPuzzleSolved, g.securityTimeRemaining]);
  useEffect(() => {
    if (g.screen !== "security" || g.cctvPuzzleSolved) return;
    snakeScoreRef.current = g.securitySnakeScore;
    const directions: Record<string, SnakePoint> = {
      ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 },
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const next = directions[event.key] ?? directions[event.key.toLowerCase()];
      if (!next) return;
      event.preventDefault();
      const current = snakeDirectionRef.current;
      if (next.x === -current.x && next.y === -current.y) return;
      snakeDirectionRef.current = next;
      setSnakeStarted(true);
    };
    window.addEventListener("keydown", onKeyDown);
    const timer = snakeStarted ? window.setInterval(() => {
      const direction = snakeDirectionRef.current;
      const currentBody = snakeBodyRef.current;
      const head = currentBody[0];
      const nextHead = { x: head.x + direction.x, y: head.y + direction.y };
      const ate = nextHead.x === snakeFoodRef.current.x && nextHead.y === snakeFoodRef.current.y;
      const collision =
        nextHead.x < 0 || nextHead.y < 0 ||
        nextHead.x >= SNAKE_GRID_SIZE || nextHead.y >= SNAKE_GRID_SIZE ||
        currentBody.slice(0, ate ? currentBody.length : -1).some((part) => part.x === nextHead.x && part.y === nextHead.y);
      if (collision) {
        snakeScoreRef.current = 0;
        snakeBodyRef.current = SNAKE_START;
        setSnakeBody(SNAKE_START);
        setG((current) => ({ ...current, securitySnakeScore: 0 }));
        setSceneToast("Rắn va vào tường hoặc chính mình. Điểm ván này được đặt lại; đồng hồ vẫn chạy.");
        return;
      }
      const nextBody = [nextHead, ...currentBody].slice(0, currentBody.length + (ate ? 1 : 0));
      snakeBodyRef.current = nextBody;
      setSnakeBody(nextBody);
      if (!ate) return;
      const nextScore = snakeScoreRef.current + 1;
      snakeScoreRef.current = nextScore;
      setG((current) => ({
        ...current,
        securitySnakeScore: nextScore,
        cctvPuzzleSolved: nextScore >= 7,
        collected: nextScore >= 7 && !current.collected.includes("K05")
          ? [...current.collected, "K05"]
          : current.collected,
      }));
      let nextFood: SnakePoint;
      do {
        nextFood = {
          x: Math.floor(Math.random() * SNAKE_GRID_SIZE),
          y: Math.floor(Math.random() * SNAKE_GRID_SIZE),
        };
      } while (nextBody.some((part) => part.x === nextFood.x && part.y === nextFood.y));
      snakeFoodRef.current = nextFood;
      setSnakeFood(nextFood);
      if (nextScore >= 7) {
        setSceneToast("Đã truy xuất dữ liệu camera! Ba nghi phạm đã được nhận diện.");
        playSoundEffect("success");
      } else setSceneToast(`Đã lấy được dữ liệu · ${nextScore}/7.`);
    }, 340) : null;
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (timer !== null) window.clearInterval(timer);
    };
  }, [g.screen, g.cctvPuzzleSolved, snakeStarted]);
  useEffect(() => {
    if (!now) return;
    setG((cur) => {
      if (cur.timeRemaining <= 0 || cur.reportSubmitted) return cur;
      const timeRemaining = cur.timeRemaining - 1;
      return timeRemaining === 0
        ? {
            ...cur,
            timeRemaining,
            investigationStarted: false,
            ending: "unsolved",
            reportSubmitted: true,
            screen: "report",
          }
        : { ...cur, timeRemaining };
    });
  }, [now]);
  useEffect(() => {
    if (g.screen !== "report" || g.ending !== "unsolved") return;
    const timers = [
      window.setTimeout(() => setTimeoutPhase(1), 900),
      window.setTimeout(() => setTimeoutPhase(2), 2600),
      window.setTimeout(() => setTimeoutPhase(3), 4400),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [g.screen, g.ending]);
  const mutate = (patch: Partial<GameState>) =>
    setG((cur) => ({ ...cur, ...patch }));
  const penalizeTime = (seconds: number, reason: string) => {
    setG((current) => {
      const timeRemaining = Math.max(0, current.timeRemaining - seconds);
      if (timeRemaining === 0 && current.investigationStarted) {
        return {
          ...current,
          timeRemaining,
          investigationStarted: false,
          ending: "unsolved",
          reportSubmitted: true,
          screen: "report",
        };
      }
      return { ...current, timeRemaining };
    });
    setSceneToast(`${reason} −${seconds} giây.`);
  };
  const startInvestigation = async () => {
    if (g.investigationStarted) {
      go("kitchen");
      return;
    }
    setNow(0);
    const nextState: GameState = {
      ...g,
      screen: "kitchen",
      investigationStarted: true,
      timeRemaining: 1800,
    };
    try {
      const id = await ensureSession();
      const response = await fetch(`${API}/api/sessions/${id}`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "x-game-session-token": sessionTokenRef.current,
        },
        body: JSON.stringify({ state: nextState }),
      });
      if (!response.ok) throw new Error("session_state_save_failed");
      lastSavedRef.current = JSON.stringify(nextState);
      setG(nextState);
    } catch {
      setSceneToast("Không lưu được phiên điều tra lên máy chủ.");
      setG(nextState);
    }
    setSelectedKitchenItem("");
    setSelectedKitchenPair("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const chooseDepartmentOption = (value: string, correct: string) => {
    setDepartmentChoice(value);
    if (value !== correct) penalizeTime(25, "Lựa chọn chưa khớp với lời khai");
  };
  const go = (screen: Screen) => {
    const currentIndex = steps.indexOf(g.screen);
    const targetIndex = steps.indexOf(screen);
    if (
      !isScreenUnlocked(screen, g) ||
      targetIndex < 0 ||
      (targetIndex > currentIndex && targetIndex !== currentIndex + 1)
    )
      return;
    const nextState = { ...g, screen };
    setG(nextState);
    setChoice(null);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const startMainStory = () => {
    if (openingCase) return;
    window.dispatchEvent(new CustomEvent("dwd-case-transition-cancel"));
    setOpeningCase(true);
    const duration = reducedMotion ? 500 : 1900;
    sessionStorage.setItem(
      "dwd-case-opening",
      JSON.stringify({ duration, reducedMotion }),
    );
    window.setTimeout(
      () => {
        if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
        sessionStorage.removeItem(SESSION_STORAGE);
        sessionStorage.removeItem(GAME_STATE_HANDOFF);
        sessionTokenRef.current = "";
        lastSavedRef.current = "";
        setSessionId("");
        setSelectedKitchenItem("");
        setSelectedKitchenPair("");
        setLockInput("");
        setNow(0);
        setTimeoutPhase(0);
        setCorridorPhase(0);
        setSecurityNoteOpen(false);
        snakeBodyRef.current = SNAKE_START;
        setSnakeBody(SNAKE_START);
        snakeFoodRef.current = SNAKE_FOOD_START;
        setSnakeFood(SNAKE_FOOD_START);
        snakeDirectionRef.current = { x: 1, y: 0 };
        snakeScoreRef.current = 0;
        setSnakeStarted(false);
        setG({ ...initialState, screen: "story" });
        window.scrollTo({ top: 0, behavior: "smooth" });
        setOpeningCase(false);
      },
      reducedMotion ? 120 : 720,
    );
  };
  const collectKitchenClue = (id: string) => {
    setG((current) => ({
      ...current,
      kitchenClues: current.kitchenClues.includes(id)
        ? current.kitchenClues
        : [...current.kitchenClues, id],
      collected:
        id.startsWith("K") && !current.collected.includes(id)
          ? [...current.collected, id]
          : current.collected,
    }));
    setSceneToast("Đã lưu vào túi chứng cứ.");
    playSoundEffect("success");
  };
  const combineSelectedItems = () => {
    if (!craftFirst || !craftSecond || craftFirst === craftSecond) return;
    const recipe = derivedEvidence.find(
      (item) =>
        item.ingredients.includes(craftFirst) &&
        item.ingredients.includes(craftSecond),
    );
    if (!recipe) {
      penalizeTime(30, "Tổ hợp vật chứng không hợp lệ");
      setCraftNotice("Tổ hợp sai · đã trừ 30 giây. Hãy thử ghép một cặp khác.");
      setCraftFirst("");
      setCraftSecond("");
      return;
    }
    if (g.craftedItems.includes(recipe.id)) {
      setSceneToast(`Thẻ số ${recipe.number} đã được tạo trước đó.`);
      setCraftNotice(`Thẻ số ${recipe.number} đã được tạo rồi; không trừ thời gian.`);
      setCraftFirst("");
      setCraftSecond("");
      return;
    }
    setG((current) => ({
      ...current,
      craftedItems: current.craftedItems.includes(recipe.id)
        ? current.craftedItems
        : [...current.craftedItems, recipe.id],
    }));
    setSelectedJournalEvidence(recipe.id);
    setCraftNotice(`Ghép thành công · đã tạo thẻ số ${recipe.number}: ${recipe.title}.`);
    setSceneToast(`Hai vật phẩm kết hợp thành thẻ số ${recipe.number}.`);
    setCraftFirst("");
    setCraftSecond("");
    playSoundEffect("success");
  };
  const confirmClueInference = async () => {
    if (!inferenceFirst || !inferenceSecond) {
      setInferenceNotice("Chọn hai manh mối để đối chiếu.");
      return;
    }
    if (inferenceFirst === inferenceSecond) {
      setInferenceNotice("Hãy chọn hai manh mối khác nhau.");
      return;
    }
    const link = links.find(
      (item) =>
        [item.a, item.b].includes(inferenceFirst) &&
        [item.a, item.b].includes(inferenceSecond),
    );
    if (!link) {
      penalizeTime(20, "Suy luận này chưa được hai manh mối hỗ trợ.");
      setInferenceNotice(
        "Chưa tìm thấy mối liên hệ. Hãy đọc kỹ từng manh mối rồi thử lại.",
      );
      return;
    }
    if (g.connections.includes(link.id)) {
      setInferenceNotice(`Đã ghi nhận trước đó: ${link.label}`);
      return;
    }
    try {
      await api("connection", { connectionId: link.id });
      setInferenceNotice(`Đã xác nhận suy luận: ${link.label}`);
      playSoundEffect("success");
    } catch (error) {
      setInferenceNotice(
        error instanceof Error
          ? error.message
          : "Không ghi nhận được suy luận.",
      );
    }
  };
  const setJournalTab = (tab: "collection" | "inference") => {
    if (tab === clueJournalTab) return;
    setJournalTurnDirection(
      clueJournalTab === "collection" && tab === "inference" ? "left" : "right",
    );
    setJournalLeaving(true);
    setJournalPageTurn(true);
    window.setTimeout(() => {
      setClueJournalTab(tab);
      setJournalEntryKey((key) => key + 1);
      setJournalLeaving(false);
      setJournalPageTurn(false);
    }, 360);
  };
  const selectKitchenItem = (id: string) => {
    setSelectedKitchenItem(id);
    setItemHelpOpen(false);
    const picked = kitchenObjects.find((item) => item.id === id);
    if (!picked) return;
    collectKitchenClue(id);
    if (picked.kind !== "red" && picked.kind !== "blue") return;
    if (!selectedKitchenPair) {
      setSelectedKitchenPair(id);
      return;
    }
    if (selectedKitchenPair === id) {
      setSelectedKitchenPair("");
      return;
    }
    const prior = kitchenObjects.find(
      (item) => item.id === selectedKitchenPair,
    );
    if (prior && prior.kind !== picked.kind) {
      setSelectedKitchenPair("");
      setSceneToast(
        "Hai dấu vết đỏ và xanh khớp nhau. Mối liên hệ đã được ghi nhận.",
      );
    } else {
      setSelectedKitchenPair(id);
      penalizeTime(30, "Hai vật phẩm cùng màu không thể ghép với nhau");
    }
  };
  const enterSecurityRoom = () => {
    if (!g.securityNoteFound) {
      setSceneToast("Hãy kiểm tra chậu cây và đọc tờ note trước.");
      return;
    }
    if (lockInput !== "0830") {
      penalizeTime(45, "Mã sai. Hãy đọc kỹ tờ note");
      return;
    }
    const firstEntry = !g.doorUnlocked;
    setG((current) => ({
      ...current,
      doorUnlocked: true,
      screen: "security",
      cctvPuzzleSolved: firstEntry ? false : current.cctvPuzzleSolved,
      securitySnakeScore: firstEntry ? 0 : current.securitySnakeScore,
      securityTimeRemaining: firstEntry ? 300 : current.securityTimeRemaining,
    }));
    snakeBodyRef.current = SNAKE_START;
    setSnakeBody(SNAKE_START);
    snakeFoodRef.current = SNAKE_FOOD_START;
    setSnakeFood(SNAKE_FOOD_START);
    snakeDirectionRef.current = { x: 1, y: 0 };
    if (firstEntry) snakeScoreRef.current = 0;
    setSnakeStarted(false);
    setSceneToast("");
  };
  const findSecurityNote = () => {
    setG((current) => ({ ...current, securityNoteFound: true }));
    setSelectedJournalEvidence("N01");
    setSecurityNoteOpen(true);
    setSceneToast("Đã nhận vật phẩm: giấy note cũ.");
    playSoundEffect("success");
  };
  const steerSnake = (direction: SnakePoint) => {
    const current = snakeDirectionRef.current;
    if (direction.x === -current.x && direction.y === -current.y) return;
    snakeDirectionRef.current = direction;
    setSnakeStarted(true);
  };
  const finishDepartment = (id: string) => {
    const completed = g.completedDepartments.includes(id)
      ? g.completedDepartments
      : [...g.completedDepartments, id];
    setG((current) => ({
      ...current,
      completedDepartments: completed,
      collected:
        completed.length === 3 && !current.collected.includes("K06")
          ? [...current.collected, "K06"]
          : current.collected,
    }));
    setSceneToast(
      completed.length === 3
        ? "Đã hoàn tất ba phòng ban. Các lời khai đã được đưa lên bảng chứng cứ."
        : "Lời khai đã được ghi vào sổ điều tra.",
    );
    setDepartmentChoice("");
    setDepartmentObjects([]);
    setActiveDepartment("");
    playSoundEffect("success");
  };
  const startAnalysis = async () => {
    try {
      const id = await ensureSession();
      const next: GameState = {
        ...g,
        screen: "investigation",
        collected: ["K01", "K02", "K03", "K04", "K05", "K06"],
      };
      setG(next);
      await fetch(`${API}/api/sessions/${id}`, {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
          "x-game-session-token": sessionTokenRef.current,
        },
        body: JSON.stringify({ state: next }),
      });
      setSceneToast("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSceneToast(
        error instanceof Error
          ? error.message
          : "Không mở được hồ sơ điều tra.",
      );
    }
  };
  const current = evidence.find((e) => e.id === selected)!;
  const progress = Math.round((g.collected.length / evidence.length) * 100);
  const time = `${Math.floor(g.timeRemaining / 60)
    .toString()
    .padStart(2, "0")}:${(g.timeRemaining % 60).toString().padStart(2, "0")}`;
  const submitAnswer = async () => {
    if (choice === null) return;
    try {
      const d = await api("answer", {
        evidenceId: current.id,
        answerIndex: choice,
      });
      setFeedback(d.correct ? "right" : "wrong");
      if (!d.correct) penalizeTime(30, "Phân tích chưa chính xác");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Không gửi được phân tích.");
    }
  };
  const useHint = async () => {
    setNotice("");
    const hint = current.hint?.trim();
    if (!hint) {
      setNotice(`Chưa có gợi ý cho ${current.title}.`);
      return;
    }
    if (g.usedHints >= 3) {
      setNotice("Đã dùng hết 3 gợi ý trong lượt này.");
      return;
    }
    mutate({ usedHints: g.usedHints + 1 });
    try {
      if (sessionId)
        await fetch(`${API}/api/sessions/${sessionId}`, {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            "x-game-session-token": sessionTokenRef.current,
          },
          body: JSON.stringify({
            state: {
              ...g,
              usedHints: g.usedHints + 1,
            },
          }),
        });
    } catch {}
    setNotice(hint);
    window.setTimeout(() => setNotice(""), 5500);
  };
  const completeDragConnection = async (targetId: string) => {
    const connection = links.find(
      (link) =>
        [link.a, link.b].includes(draggedEvidence) &&
        [link.a, link.b].includes(targetId),
    );
    if (!connection) {
      penalizeTime(20, "Hai bằng chứng không có mối liên hệ");
      setNotice("Hai bằng chứng này không có mối liên hệ được xác nhận.");
      setDraggedEvidence("");
      return;
    }
    if (g.connections.includes(connection.id)) {
      setNotice("Mối liên hệ này đã được ghi nhận.");
      setDraggedEvidence("");
      return;
    }
    try {
      await api("connection", { connectionId: connection.id });
      setNotice(`Đã xác nhận: ${connection.label}`);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Không lưu được kết nối.",
      );
    }
    setDraggedEvidence("");
  };
  const submitReport = async () => {
    try {
      const d = await api("report");
      setG({ ...d.state, screen: "report" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Không lưu được báo cáo.");
    }
  };
  const reset = () => {
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    sessionStorage.removeItem(SESSION_STORAGE);
    sessionStorage.removeItem(GAME_STATE_HANDOFF);
    sessionTokenRef.current = "";
    lastSavedRef.current = "";
    setG({ ...initialState, screen: "home" });
    setSessionId("");
    setSelected("K01");
    setNow(0);
    setSelectedSuspect("");
    setCaseSuspect("");
  };
  const beginTutorial = () => {
    setTutorialStep(0);
    setTutorialChoice(null);
    setTutorialLinked(false);
    setShowTutorial(true);
  };
  const closeTutorial = () => {
    localStorage.setItem("dwd-tutorial-case-001-v1", "1");
    setShowTutorial(false);
  };
  const startCaseFromTutorial = () => {
    closeTutorial();
    go("story");
  };
  const requiredConnections = 3;
  const canConclude =
    g.collected.length >= 3 && g.connections.length >= requiredConnections;
  const activeIndex = steps.indexOf(g.screen);
  const canAdvanceCurrent =
    (g.screen === "story" && storyCharacters >= storyIntro.length) ||
    (g.screen === "kitchen" && g.kitchenClues.length >= 5) ||
    (g.screen === "corridor" && g.doorUnlocked) ||
    (g.screen === "security" && g.cctvPuzzleSolved) ||
    (g.screen === "departments" && g.completedDepartments.length === 3) ||
    (g.screen === "case" && g.completedDepartments.length === 3) ||
    (g.screen === "investigation" && g.analyzed.length >= evidence.length) ||
    (g.screen === "board" && canConclude);
  const nextScreen = steps[activeIndex + 1];
  const header = (
    <header className="topbar">
      <div className="brand">
        <div className="brand-icon">
          <Image
            unoptimized
            src={assetUrl("/assets/pixel/ui/terminal-badge.png")}
            alt=""
            width={34}
            height={34}
            priority
          />
        </div>
        <span>
          DARK WEB <span style={{ color: "var(--cyan)" }}>DETECTIVE</span>
        </span>
        {g.screen !== "home" && (
          <span className="micro" style={{ marginLeft: 6 }}>
            {company.name}
          </span>
        )}
      </div>
      <div className="topbar-controls">
        <span
          className="micro"
          style={{ display: "flex", alignItems: "center", gap: 6 }}
        >
          <span
            style={{
              height: 6,
              width: 6,
              borderRadius: 9,
              background: "var(--green)",
            }}
          />{" "}
          SYSTEM ONLINE
        </span>
        {g.screen !== "home" &&
          g.screen !== "report" &&
          g.investigationStarted && (
            <span
              className={`scenario-clock ${g.timeRemaining <= 180 ? "urgent" : ""}`}
              aria-label={`Thời gian hoàn thành kịch bản còn ${time}`}
            >
              CASE #001 <strong>{time}</strong> CÒN LẠI
            </span>
          )}
        <div className="settings-wrap">
          <button
            className="btn btn-quiet settings-trigger"
            aria-label="Cài đặt"
            aria-expanded={settingsOpen}
            aria-haspopup="dialog"
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <span className="settings-gear" aria-hidden="true">
              ⚙
            </span>
            <span>CÀI ĐẶT</span>
          </button>
          {settingsOpen && (
            <div
              className="settings-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget)
                  setSettingsOpen(false);
              }}
            >
              <section
                className="settings-popover"
                role="dialog"
                aria-modal="true"
                aria-label="Cài đặt chung"
              >
                <div className="settings-heading">
                  <strong>CÀI ĐẶT</strong>
                  <button
                    className="settings-close"
                    onClick={() => setSettingsOpen(false)}
                    aria-label="Đóng cài đặt"
                  >
                    ×
                  </button>
                </div>
                <div className="settings-field">
                  <span>Ngôn ngữ</span>
                  <div className="settings-readonly">Tiếng Việt</div>
                </div>
                <label className="settings-field">
                  <span>
                    Âm lượng nhạc nền<strong>{musicVolume}%</strong>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={musicVolume}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setMusicVolume(value);
                      if (caseMusic) {
                        caseMusic.volume = value / 100;
                        if (value > 0 && g.screen !== "report")
                          void caseMusic.play().catch(() => {});
                        else caseMusic.pause();
                      }
                    }}
                  />
                </label>
                <label className="settings-field">
                  <span>
                    Âm lượng tương tác<strong>{effectVolume}%</strong>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={effectVolume}
                    onChange={(event) =>
                      setEffectVolume(Number(event.target.value))
                    }
                  />
                </label>
                <section
                  className="graphics-settings"
                  aria-labelledby="graphics-heading"
                >
                  <h3 id="graphics-heading">ĐỒ HỌA</h3>
                  <div className="graphics-setting-row">
                    <span id="motion-setting-label">Giảm chuyển động</span>
                    <button
                      type="button"
                      className={`toggle-switch ${reducedMotion ? "is-on" : ""}`}
                      role="switch"
                      aria-checked={reducedMotion}
                      aria-labelledby="motion-setting-label"
                      onClick={() =>
                        setReducedMotion((value) => {
                          const next = !value;
                          localStorage.setItem(
                            "dwd-reduced-motion",
                            String(next),
                          );
                          return next;
                        })
                      }
                    >
                      <span className="toggle-switch-thumb" />
                    </button>
                  </div>
                </section>
                {g.screen !== "home" && (
                  <button
                    type="button"
                    className="btn btn-quiet settings-home-button"
                    onClick={() => {
                      setSettingsOpen(false);
                      reset();
                      router.push("/home", { scroll: false });
                    }}
                  >
                    ← THOÁT VỀ TRANG HOME
                  </button>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </header>
  );
  const footer = (
    <footer className="footer">
      <span>FICTIONAL CASE FILE // ALL DATA SIMULATED</span>
      <span>KHÔNG KẾT NỐI HỆ THỐNG THẬT</span>
      <span>© 2026 DWD INVESTIGATION UNIT</span>
    </footer>
  );
  const stepNav =
    g.screen === "kitchen" ? (
      <nav
        className={`stage-controls kitchen-toolbar ${g.kitchenClues.includes("MAP") ? "has-map" : "awaiting-map"}`}
        aria-label="Điều hướng hiện trường"
      >
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => go("story")}
        >
          QUAY LẠI
        </button>
        <button
          type="button"
          className="btn btn-quiet clue-journal-trigger"
          aria-label={`${g.kitchenClues.length} trên 5 manh mối, mở sổ manh mối`}
          onClick={() => {
            setClueJournalTab("collection");
            setClueJournalOpen(true);
          }}
        >
          MANH MỐI · {g.kitchenClues.length}/5
        </button>
        {g.kitchenClues.includes("MAP") && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canAdvanceCurrent}
            onClick={() => go("corridor")}
          >
            MỞ MẢNH BẢN ĐỒ →
          </button>
        )}
      </nav>
    ) : (
      g.screen !== "home" && (
        <nav className="stage-controls" aria-label="Điều hướng màn chơi">
          <button
            type="button"
            className="btn btn-quiet"
            disabled={activeIndex <= 0}
            onClick={() => go(steps[activeIndex - 1])}
          >
            QUAY LẠI
          </button>
          <button
            type="button"
            className="btn btn-quiet clue-journal-trigger"
            onClick={() => {
              setClueJournalTab("collection");
              setClueJournalOpen(true);
            }}
          >
            SỔ MANH MỐI ·{" "}
            {g.collected.length + (g.kitchenClues.includes("MAP") ? 1 : 0) + (g.securityNoteFound ? 1 : 0)}
          </button>
          {nextScreen && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={
                !canAdvanceCurrent ||
                (g.screen !== "story" && !isScreenUnlocked(nextScreen, g))
              }
              onClick={() => {
                if (g.screen === "story") startInvestigation();
                else if (g.screen === "case") void startAnalysis();
                else if (isScreenUnlocked(nextScreen, g)) go(nextScreen);
              }}
            >
              {g.screen === "story"
                ? "BẮT ĐẦU KHÁM NGHIỆM"
                : g.screen === "investigation"
                  ? "MỞ BẢNG MANH MỐI"
                  : g.screen === "case"
                    ? "TIẾP NHẬN NHIỆM VỤ"
                    : g.screen === "board"
                      ? "TIẾP TỤC KẾT LUẬN"
                      : "TIẾP TỤC"}{" "}
              →
            </button>
          )}
        </nav>
      )
    );
  return (
    <div
      className={`shell ${g.screen === "home" ? "legacy-theme" : "game-theme"} ${reducedMotion ? "motion-reduced" : ""}`}
      data-case-active={g.screen !== "home"}
      data-case-screen={g.screen}
      data-interaction-pulse={interactionPulse}
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("button")) {
          setInteractionPulse((pulse) => pulse + 1);
          playSoundEffect();
        }
        if (musicVolume > 0 && caseMusic?.paused && g.screen !== "report")
          void caseMusic.play().catch(() => {});
      }}
    >
      {header}
      <div className="orientation-lock" role="alert" aria-live="polite">
        <div className="orientation-message">
          <span className="rotate-device" aria-hidden="true">
            <i />
          </span>
          <h1>Xoay ngang điện thoại</h1>
          <p>
            Hồ sơ điều tra được thiết kế cho màn hình ngang. Hãy xoay thiết bị
            để tiếp tục.
          </p>
        </div>
      </div>
      {g.screen === "home" && (
        <HomePage
          openingCase={openingCase}
          onStartCase={startMainStory}
          onStartTraining={beginTutorial}
        />
      )}
      {g.screen === "story" && (
        <main className="story-screen">
          <div className="story-laser" />
          <div className="story-file">
            <span className="eyebrow">
              CASE FILE #001 · CONFIDENTIAL · 12:00 PM
            </span>
            <h1 className="display">THE CAKE INCIDENT</h1>
            <div className="story-copy" aria-live="polite">
              {storyIntro.slice(0, storyCharacters)}
              {storyCharacters < storyIntro.length && (
                <span className="typing-caret">▌</span>
              )}
            </div>
            <div className="story-footer">
              {storyCharacters < storyIntro.length ? (
                <button
                  className="btn btn-quiet"
                  onClick={() => setStoryCharacters(storyIntro.length)}
                >
                  ĐỌC NHANH
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={startInvestigation}
                >
                  {g.investigationStarted
                    ? "TIẾP TỤC KHÁM NGHIỆM"
                    : "BẮT ĐẦU KHÁM NGHIỆM"}{" "}
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
          <div className="story-cake" aria-hidden="true">
            <Image
              unoptimized
              src={assetUrl("/assets/pixel/evidence/cake-intact.png")}
              alt=""
              width={180}
              height={150}
            />
          </div>
          {stepNav}
        </main>
      )}
      {g.screen === "kitchen" && (
        <main className="scene-layout">
          <div className="page-head scene-heading">
            <div>
              <div className="eyebrow">NHIỆM VỤ 01 - CRIME SCENE</div>
              <h1 className="display">Phòng bếp</h1>
            </div>
          </div>
          {stepNav}
          <div className="scene-columns">
            <section
              className="kitchen-stage"
              aria-label="Phòng bếp có thể tương tác"
              data-interaction-pulse={interactionPulse}
            >
              <div className="scene-window">
                <span>MONDAY · 12:00 PM</span>
                <i />
              </div>
              <div className="kitchen-neon">BREAK ROOM</div>
              {kitchenObjects.map((object) => (
                <button
                  key={object.id}
                  className={`hotspot hotspot-${object.kind} ${object.position} ${g.kitchenClues.includes(object.id) ? "found" : ""} ${selectedKitchenItem === object.id ? "is-selected" : ""}`}
                  onClick={() => selectKitchenItem(object.id)}
                  aria-label={`Kiểm tra ${object.name}`}
                ></button>
              ))}
              <div className="scene-character" aria-hidden="true">
                <Image
                  unoptimized
                  src={assetUrl("/assets/pixel/characters/player/idle.png")}
                  alt=""
                  width={106}
                  height={124}
                />
              </div>
            </section>
            <aside className="panel quest-panel">
              <span className="eyebrow">NHIỆM VỤ 01</span>
              <h2>Khám nghiệm hiện trường</h2>
              <p>
                Tìm những điểm bất thường trong bếp. Một số vật thể chỉ là đồ
                trang trí; hãy xem kỹ trước khi kết luận.
              </p>
              <div className="progress-track">
                <span style={{ width: `${g.kitchenClues.length * 20}%` }} />
              </div>
              <div className="micro">{g.kitchenClues.length}/5 MANH MỐI</div>
              {sceneToast && (
                <div className="feedback good" role="status">
                  {sceneToast}
                </div>
              )}
            </aside>
          </div>
          <section
            className="room-item-tray"
            aria-label="Vật phẩm trong phòng bếp"
          >
            <div className="room-item-heading">
              <div>
                <span className="eyebrow">VẬT PHẨM TRONG PHÒNG</span>
                <h2>Chọn một dấu vết</h2>
              </div>
              <button
                type="button"
                className="item-help-button"
                aria-label="Hướng dẫn màu vật phẩm"
                aria-expanded={itemHelpOpen}
                aria-controls="item-color-guide"
                onClick={() => setItemHelpOpen((open) => !open)}
              >
                !
              </button>
            </div>
            {itemHelpOpen && (
              <aside
                id="item-color-guide"
                className="item-color-guide"
                aria-label="Hướng dẫn màu vật phẩm"
              >
                <h3>Hướng dẫn tương tác</h3>
                <p>
                  <span className="guide-swatch item-info" />{" "}
                  <strong>Xám · Thông tin:</strong> đọc dấu vết rồi lưu vào hồ
                  sơ.
                </p>
                <p>
                  <span className="guide-swatch item-interactive" />{" "}
                  <strong>Xanh lá · Tương tác:</strong> mở vật thể để ghi nhận
                  manh mối.
                </p>
                <p>
                  <span className="guide-swatch item-code" />{" "}
                  <strong>Vàng · Nhập mã:</strong> dùng mã tìm được để mở khóa.
                </p>
                <p>
                  <span className="guide-swatch item-red" />{" "}
                  <strong>Đỏ ↔ xanh dương:</strong> chọn hai vật phẩm cùng cặp
                  để đối chiếu; thao tác sai sẽ trừ thời gian.
                </p>
              </aside>
            )}
            <p className="room-item-empty">
              Chọn một vùng sáng trong phòng để mở thẻ manh mối.
            </p>
            {sceneToast && (
              <div className="room-item-feedback" role="status">
                {sceneToast}
              </div>
            )}
          </section>
        </main>
      )}
      {g.screen === "corridor" && (
        <main className="scene-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">MISSION 02 / SURVEILLANCE ROOM</div>
              <h1 className="display">Lối vào phòng giám sát</h1>
              <p>Lần theo sơ đồ công ty, tìm cách vào phòng camera và truy xuất danh sách những người xuất hiện gần phòng bếp.</p>
            </div>
          </div>
          {corridorPhase === 0 ? (
            <section className="corridor-map-arrival">
              <button type="button" className="corridor-map-button" aria-label="Bấm vào bản đồ để đi đến phòng giám sát" onClick={() => setCorridorPhase(1)}>
                <Image unoptimized className="corridor-map-art" src={assetUrl("/assets/pixel/scenes/office-floor-plan.png")} alt="Bản đồ văn phòng, nhấn để đến phòng giám sát" width={620} height={620} />
                <span className="btn btn-primary">THEO BẢN ĐỒ ĐẾN PHÒNG GIÁM SÁT</span>
              </button>
              <aside className="corridor-arrival-note"><span className="eyebrow">BẢN ĐỒ ĐÃ THU THẬP</span><h2>Đường đến phòng giám sát</h2><p>Bấm vào sơ đồ để rời phòng bếp và đi tới khu vực camera.</p></aside>
            </section>
          ) : (
            <section className={`security-hall ${corridorPhase >= 4 ? "guard-has-left" : ""}`}>
              <div className="security-hall-door"><span>CAM-02</span><strong>PHÒNG GIÁM SÁT</strong><small>{g.doorUnlocked ? "ĐÃ MỞ KHÓA" : "KHÓA BẰNG MÃ SỐ"}</small></div>
              {corridorPhase < 5 && <div className="hall-employee"><Image unoptimized src={assetUrl(portraitArtwork.tuan.still)} alt="Nhân viên trực camera" width={128} height={160} /><span>NHÂN VIÊN TRỰC</span></div>}
              <button type="button" className="hall-plant" aria-label={g.securityNoteFound ? "Mở lại giấy note trong chậu cây" : "Kiểm tra chậu cây trước phòng giám sát"} disabled={corridorPhase < 4} onClick={() => g.securityNoteFound ? setSecurityNoteOpen(true) : findSecurityNote()}><span aria-hidden="true">🪴</span><small>{g.securityNoteFound ? "GIẤY NOTE ĐÃ NHẶT" : "CHẬU CÂY"}</small></button>
              <div className="hall-dialogue" role="status" aria-live="polite">
                <span className="eyebrow">{corridorPhase === 1 ? "ĐẾN NƠI" : corridorPhase < 4 ? "ĐỐI THOẠI · TUẤN" : "HÀNH LANG YÊN TĨNH"}</span>
                <p>
                  {corridorPhase === 1 && "Bạn lần theo đường đi trên bản đồ và đến trước phòng giám sát. Một nhân viên đang trực bên trong."}
                  {corridorPhase === 2 && "Tuấn: “Bạn cần xem camera phòng bếp à? Tôi đang trực, nhưng phải ra ngoài lấy hồ sơ một lát.”"}
                  {corridorPhase === 3 && "Tuấn: “Cửa bị kẹt, mã dự phòng được ghi đâu đó quanh đây. Tôi quay lại ngay.” Anh rời hành lang."}
                  {corridorPhase >= 4 && !g.securityNoteFound && "Tuấn đã đi khỏi. Cửa phòng vẫn khóa; chậu cây cạnh cửa có vẻ vừa bị xê dịch."}
                  {corridorPhase >= 4 && g.securityNoteFound && "Bạn đã có giấy note. Đọc kỹ nội dung để nhập mã mở cửa phòng giám sát."}
                </p>
                {corridorPhase < 4 ? <button type="button" className="btn btn-primary" onClick={() => setCorridorPhase((phase) => Math.min(4, phase + 1))}>{corridorPhase === 3 ? "ĐỢI TUẤN RỜI ĐI" : "TIẾP TỤC"}</button> : g.securityNoteFound ? (
                  <div className="security-keypad"><label className="micro" htmlFor="door-code">NHẬP MÃ 4 CHỮ SỐ TỪ GIẤY NOTE</label><input id="door-code" className="code-input" inputMode="numeric" maxLength={4} value={lockInput} onChange={(event) => setLockInput(event.target.value.replace(/\D/g, ""))} placeholder="_ _ _ _" /><button type="button" className="btn btn-primary" onClick={enterSecurityRoom}>MỞ CỬA VÀ BƯỚC VÀO</button><button type="button" className="btn btn-quiet" onClick={() => setSecurityNoteOpen(true)}>ĐỌC LẠI GIẤY NOTE</button></div>
                ) : null}
                {sceneToast && <div className="feedback bad" role="status">{sceneToast}</div>}
              </div>
            </section>
          )}
          {securityNoteOpen && <div className="security-note-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSecurityNoteOpen(false); }}><article className="security-note-card" role="dialog" aria-modal="true" aria-label="Giấy note nhặt được trong chậu cây"><button type="button" className="room-clue-close" aria-label="Đóng giấy note" onClick={() => setSecurityNoteOpen(false)}>×</button><span className="eyebrow">VẬT PHẨM MỚI · N01</span><h2>Giấy note trong chậu cây</h2><p>“Tuấn nhờ tôi ghi lại trước khi quên: phòng giám sát thỉnh thoảng tự khóa khi hệ thống khởi động lại. Mã dự phòng không phải số phòng hay mã nhân viên. Hãy nhớ thời điểm chiếc bánh được cất vào tủ lạnh đầu ngày: tám giờ ba mươi. Bàn phím cửa không dùng dấu hai chấm, chỉ nhập liền bốn chữ số theo giờ và phút. Nếu ai hỏi, tờ giấy này vốn được kẹp trong lịch trực; tôi giấu tạm vào chậu cây để khỏi bay mất.”</p><div className="security-note-code">MÃ GỢI TRONG NOTE <strong>08:30</strong></div><button type="button" className="btn btn-primary" onClick={() => setSecurityNoteOpen(false)}>ĐÃ ĐỌC · QUAY LẠI CỬA</button></article></div>}
          {stepNav}
        </main>
      )}
      {g.screen === "security" && (
        <main className="scene-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">MISSION 03 / CAMERA CONSOLE</div>
              <h1 className="display">Phòng camera</h1>
              <p>Truy xuất danh sách ba người xuất hiện gần phòng bếp trước khi Tuấn quay lại.</p>
            </div>
            {!g.cctvPuzzleSolved && <div className="security-countdown"><span>THỜI GIAN CÒN</span><strong>{String(Math.floor(g.securityTimeRemaining / 60)).padStart(2, "0")}:{String(g.securityTimeRemaining % 60).padStart(2, "0")}</strong></div>}
          </div>
          {!g.cctvPuzzleSolved ? (
            <section className="security-console snake-console">
              <Image
                unoptimized
                className="cctv-room-art"
                src={assetUrl("/assets/pixel/scenes/cctv-control-room.png")}
                alt="Phòng camera an ninh"
                fill
                sizes="(max-width: 800px) 100vw, 75vw"
              />
              <div className="console-top">TRUY XUẤT CAM-02 <span>THỬ THÁCH RẮN SĂN MỒI</span></div>
              <p>Điều khiển rắn ăn dữ liệu camera. Đạt 7 điểm để nhận diện ba nghi phạm. Dùng phím mũi tên/WASD hoặc nút điều khiển.</p>
              <div className="snake-game-layout">
                <div className="snake-board" role="img" aria-label={`Rắn săn mồi, ${g.securitySnakeScore} trên 7 điểm`}>
                  {Array.from({ length: SNAKE_GRID_SIZE * SNAKE_GRID_SIZE }, (_, index) => {
                    const point = { x: index % SNAKE_GRID_SIZE, y: Math.floor(index / SNAKE_GRID_SIZE) };
                    const snakeIndex = snakeBody.findIndex((part) => part.x === point.x && part.y === point.y);
                    const isFood = snakeFood.x === point.x && snakeFood.y === point.y;
                    return <span key={index} className={`${snakeIndex === 0 ? "snake-head" : snakeIndex > 0 ? "snake-body" : ""} ${isFood ? "snake-food" : ""}`} />;
                  })}
                </div>
                <div className="snake-game-controls">
                  <div className="snake-score"><span>DỮ LIỆU ĐÃ GIẢI MÃ</span><strong>{g.securitySnakeScore}/7</strong></div>
                  {!snakeStarted && <div className="snake-start-prompt" role="status">Nhấn phím mũi tên/WASD hoặc chọn một hướng để bắt đầu.</div>}
                  <div className="snake-dpad" aria-label="Điều khiển rắn">
                    <button type="button" aria-label="Đi lên" onClick={() => steerSnake({ x: 0, y: -1 })}>↑</button>
                    <button type="button" aria-label="Đi trái" onClick={() => steerSnake({ x: -1, y: 0 })}>←</button>
                    <button type="button" aria-label="Đi xuống" onClick={() => steerSnake({ x: 0, y: 1 })}>↓</button>
                    <button type="button" aria-label="Đi phải" onClick={() => steerSnake({ x: 1, y: 0 })}>→</button>
                  </div>
                  <p>Chạm tường hoặc thân rắn sẽ đặt điểm ván hiện tại về 0; đồng hồ 5 phút vẫn tiếp tục.</p>
                  {sceneToast && <div className="feedback good" role="status">{sceneToast}</div>}
                </div>
              </div>
            </section>
          ) : (
            <section className="security-console playback-ready">
              <Image
                unoptimized
                className="cctv-room-art"
              src={assetUrl("/assets/pixel/scenes/cctv-control-room.png")}
                alt="Phòng camera an ninh"
                fill
                sizes="(max-width: 800px) 100vw, 75vw"
              />
              <div className="playback-stamp">TRUY XUẤT THÀNH CÔNG · 7/7</div>
              <h2>Ba nghi phạm đã được nhận diện</h2>
              <div className="suspect-reveal-list">
                {suspects.filter((suspect) => ["thu-ha", "minh-anh", "quoc-bao"].includes(suspect.id)).map((suspect) => (
                  <article className="suspect-reveal-card" key={suspect.id}>
                    <Image unoptimized src={assetUrl(portraitArtwork[suspect.id].still)} alt={`Chân dung ${suspect.name}`} width={112} height={112} />
                    <div><span className="eyebrow">{suspect.role}</span><strong>{suspect.name}</strong><p>{suspect.desc}</p></div>
                  </article>
                ))}
              </div>
              <div className="notice">Dữ liệu camera xác nhận ba người đã đi qua khu bếp. Hãy đối chiếu với lời khai và vật chứng trước khi kết luận.</div>
            </section>
          )}
          {stepNav}
        </main>
      )}
      {g.screen === "departments" && (
        <main className="scene-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">
                MISSION 04 / DEPARTMENT INVESTIGATION
              </div>
              <h1 className="display">Ba phòng ban, ba lời khai</h1>
              <p>
                Tự chọn thứ tự khám phá. Hoàn thành thử thách nhỏ ở mỗi phòng để
                mở bảng chứng cứ.
              </p>
            </div>
            <div className="stat">
              <strong>{g.completedDepartments.length}/3</strong>
              <small>PHÒNG ĐÃ ĐIỀU TRA</small>
            </div>
          </div>
          {!activeDepartment ? (
            <div className="department-grid">
              {[
                {
                  id: "marketing",
                  title: "MARKETING",
                  code: "MKT-03",
                  person: "Thu Hà",
                  marker: "MKT",
                  desc: "Phóng to ảnh gốc của chiếc bánh.",
                  scene: "/assets/pixel/scenes/marketing-office.png",
                },
                {
                  id: "it",
                  title: "PHÒNG IT",
                  code: "DEV-07",
                  person: "Minh Anh",
                  marker: "IT",
                  desc: "Khôi phục thứ tự lịch hoạt động.",
                  scene: "/assets/pixel/scenes/it-office.png",
                },
                {
                  id: "finance",
                  title: "TÀI CHÍNH – KẾ TOÁN",
                  code: "FIN-02",
                  person: "Quốc Bảo",
                  marker: "FIN",
                  desc: "Tìm các vật dụng liên quan đến dấu vết kem.",
                  scene: "/assets/pixel/scenes/finance-office.png",
                },
              ].map((department) => (
                <button
                  key={department.id}
                  className={`department-card ${g.completedDepartments.includes(department.id) ? "complete" : ""}`}
                  onClick={() => {
                    setActiveDepartment(department.id);
                    setDepartmentChoice("");
                    setDepartmentObjects([]);
                  }}
                >
                  <Image
                    unoptimized
                    className="department-art"
                    src={assetUrl(department.scene)}
                    alt=""
                    fill
                    sizes="(max-width: 800px) 100vw, 33vw"
                  />
                  <span className="dept-icon">{department.marker}</span>
                  <span className="micro">{department.code}</span>
                  <h2>{department.title}</h2>
                  <p>{department.desc}</p>
                  <strong>
                    {g.completedDepartments.includes(department.id)
                      ? "HOÀN THÀNH"
                      : `PHỎNG VẤN ${department.person.toUpperCase()}`}
                  </strong>
                </button>
              ))}
            </div>
          ) : (
            <section className="department-interview">
              <button
                className="btn btn-quiet"
                onClick={() => {
                  setActiveDepartment("");
                  setSceneToast("");
                }}
              >
                VỀ DANH SÁCH PHÒNG BAN
              </button>
              <Image
                unoptimized
                className="interview-speaker"
                src={assetUrl(
                  activeDepartment === "marketing"
                    ? portraitArtwork["thu-ha"].talking
                    : activeDepartment === "it"
                      ? portraitArtwork["minh-anh"].talking
                      : portraitArtwork["quoc-bao"].talking,
                )}
                alt={`Nhân viên ${activeDepartment === "marketing" ? "Thu Hà" : activeDepartment === "it" ? "Minh Anh" : "Quốc Bảo"} đang trả lời`}
                width={220}
                height={220}
              />
              {activeDepartment === "marketing" && (
                <>
                  <div className="eyebrow">MKT-03 / THU HÀ</div>
                  <h2>
                    “Tôi chụp ảnh chiếc bánh lúc 10:45. Khi tôi rời đi, bánh vẫn
                    còn nguyên!”
                  </h2>
                  <p>Chọn ảnh gốc có thể xác nhận lời khai.</p>
                  <div className="answer-cards">
                    {[
                      { v: "10:45", t: "Ảnh 1 · bánh còn nguyên" },
                      { v: "12:05", t: "Ảnh 2 · bàn bếp trống" },
                      { v: "unknown", t: "Ảnh 3 · không rõ thời gian" },
                    ].map((a) => (
                      <button
                        key={a.v}
                        className={`option ${departmentChoice === a.v ? "chosen" : ""}`}
                        onClick={() => chooseDepartmentOption(a.v, "10:45")}
                      >
                        {a.t}
                      </button>
                    ))}
                  </div>
                  {departmentChoice && (
                    <div
                      className={`feedback ${departmentChoice === "10:45" ? "good" : "bad"}`}
                    >
                      {departmentChoice === "10:45"
                        ? "Đúng. Ảnh lúc 10:45 cho thấy bánh vẫn nguyên và thiệp chúc mừng trên hộp."
                        : "Hãy chọn ảnh có thời gian xác nhận bánh còn nguyên."}
                    </div>
                  )}
                  {departmentChoice === "10:45" && (
                    <button
                      className="btn btn-primary"
                      onClick={() => finishDepartment("marketing")}
                    >
                      GHI NHẬN LỜI KHAI
                    </button>
                  )}
                </>
              )}
              {activeDepartment === "it" && (
                <>
                  <div className="eyebrow">DEV-07 / MINH ANH</div>
                  <h2>
                    “Lúc 11:05 tôi xuống pha cà phê. Bánh vẫn còn trong tủ
                    lạnh.”
                  </h2>
                  <p>Chọn chuỗi hoạt động theo đúng thứ tự.</p>
                  <div className="answer-cards">
                    {[
                      {
                        v: "right",
                        t: "11:05 lấy cà phê, sau đó 11:09 về bàn, rồi 11:15 vào họp",
                      },
                      {
                        v: "wrong",
                        t: "11:15 vào họp, sau đó 11:05 lấy cà phê, rồi 11:09 về bàn",
                      },
                    ].map((a) => (
                      <button
                        key={a.v}
                        className={`option ${departmentChoice === a.v ? "chosen" : ""}`}
                        onClick={() => chooseDepartmentOption(a.v, "right")}
                      >
                        {a.t}
                      </button>
                    ))}
                  </div>
                  {departmentChoice && (
                    <div
                      className={`feedback ${departmentChoice === "right" ? "good" : "bad"}`}
                    >
                      {departmentChoice === "right"
                        ? "Đúng. Minh Anh xác nhận bánh vẫn còn lúc 11:05, thu hẹp khoảng thời gian vụ việc."
                        : "Thứ tự thời gian chưa hợp lý. Hãy sắp xếp lại."}
                    </div>
                  )}
                  {departmentChoice === "right" && (
                    <button
                      className="btn btn-primary"
                      onClick={() => finishDepartment("it")}
                    >
                      GHI NHẬN LỜI KHAI
                    </button>
                  )}
                </>
              )}
              {activeDepartment === "finance" && (
                <>
                  <div className="eyebrow">FIN-02 / QUỐC BẢO</div>
                  <h2>
                    “Tôi chỉ đi ngang qua bếp một lần. Hộp nhựa này chỉ là hộp
                    cơm thôi!”
                  </h2>
                  <p>Kiểm tra ba vật thể quanh bàn làm việc.</p>
                  <div className="object-search">
                    {[
                      {
                        id: "box",
                        t: "HỘP NHỰA",
                        src: "/assets/pixel/evidence/plastic-lunchbox-crumbs.png",
                      },
                      {
                        id: "tissue",
                        t: "KHĂN GIẤY",
                        src: "/assets/pixel/evidence/trash-bin-tissue.png",
                      },
                      {
                        id: "receipt",
                        t: "HÓA ĐƠN",
                        src: "/assets/pixel/evidence/receipt-and-lunchbox.png",
                      },
                    ].map((item) => (
                      <button
                        key={item.id}
                        className={`search-object ${departmentObjects.includes(item.id) ? "found" : ""}`}
                        onClick={() =>
                          setDepartmentObjects((current) =>
                            current.includes(item.id)
                              ? current
                              : [...current, item.id],
                          )
                        }
                      >
                        <Image
                          unoptimized
                          src={assetUrl(item.src)}
                          alt=""
                          width={100}
                          height={70}
                        />
                        {item.t} ·{" "}
                        {departmentObjects.includes(item.id)
                          ? "ĐÃ KIỂM TRA"
                          : "KIỂM TRA"}
                      </button>
                    ))}
                  </div>
                  {departmentObjects.length === 3 && (
                    <>
                      <div className="feedback good">
                        Hộp nhựa và khăn giấy có vết kem/vụn chocolate. Nhật ký
                        camera ghi Quốc Bảo lúc 11:20 và 11:42 — hai lần, không
                        phải một.
                      </div>
                      <button
                        className="btn btn-primary"
                        onClick={() => finishDepartment("finance")}
                      >
                        GHI NHẬN MÂU THUẪN
                      </button>
                    </>
                  )}
                </>
              )}
            </section>
          )}
          {g.completedDepartments.length === 3 && (
            <div className="department-finish">
              <div className="notice">
                Ba lời khai đã được lưu. Mở bảng chứng cứ để tìm lời nói dối của
                Quốc Bảo.
              </div>
              <button className="btn btn-primary" onClick={() => go("case")}>
                MỞ HỒ SƠ VỤ ÁN <ArrowRight size={14} />
              </button>
            </div>
          )}
          {sceneToast && (
            <div className="feedback good" role="status">
              {sceneToast}
            </div>
          )}
          {stepNav}
        </main>
      )}
      {g.screen === "case" && (
        <main className="case-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">CASE FILE / CLASSIFIED</div>
              <h1 className="display">THE CAKE INCIDENT</h1>
              <p>
                {activeCase.number} — chiếc bánh kem 350.000 VNĐ biến mất khỏi
                tủ lạnh.
              </p>
            </div>
            <div className="stats">
              <div className="stat">
                <strong>350.000₫</strong>
                <small>GIÁ TRỊ VỤ ÁN</small>
              </div>
              <div className="stat">
                <strong>30:00</strong>
                <small>ĐIỀU TRA</small>
              </div>
            </div>
          </div>
          <div className="case-grid">
            <section className="panel panel-pad">
              <h2 className="panel-title">
                PHÒNG ĐIỀU TRA NỘI BỘ · AN NINH MẠNG
              </h2>
              <p className="case-copy">
                <strong>{company.name}</strong> — “{company.slogan}”
              </p>
              <p className="case-copy">
                Bạn mang một chiếc bánh kem trị giá 350.000 VNĐ đến công ty để
                ăn mừng. Bạn cất bánh trong tủ lạnh khu vực nghỉ trưa, trên hộp
                có ghi tên mình.
              </p>
              <p className="case-copy">
                Đến giờ nghỉ, bánh đã biến mất. Hộp rỗng, chiếc nĩa dính kem và
                mẩu giấy ghi ba mã phòng ban vẫn còn đó. Camera trong bếp bị
                hỏng.
              </p>
              <h3 className="micro" style={{ marginTop: 24 }}>
                TIMELINE BAN ĐẦU
              </h3>
              <div className="timeline">
                {[
                  ["10:45", "Thu Hà chụp ảnh chiếc bánh còn nguyên"],
                  ["11:05", "Minh Anh xác nhận bánh vẫn còn"],
                  ["11:20", "Quốc Bảo xuất hiện gần khu bếp"],
                ].map(([t, l]) => (
                  <div className="timeline-row" key={t}>
                    <time>{t}</time>
                    <span className="timeline-mark" />
                    <span>{l}</span>
                  </div>
                ))}
              </div>
              <div className="notice">
                Tuấn đang trực phòng camera. Theo quy trình, bạn cần nhờ anh hỗ
                trợ xem bản ghi. Toàn bộ dữ liệu trong vụ án đều là hư cấu.
              </div>
            </section>
            <section className="panel panel-pad">
              <h2 className="panel-title">NHỮNG NGƯỜI LIÊN QUAN</h2>
              <div className="people">
                {suspects.slice(0, 3).map((s) => (
                  <button
                    className="person person-button"
                    key={s.id}
                    onClick={() => setCaseSuspect((current) => current === s.id ? "" : s.id)}
                    aria-expanded={caseSuspect === s.id}
                  >
                    <div className="avatar">
                      {s.name
                        .split(" ")
                        .map((x) => x[0])
                        .join("")}
                    </div>
                    <div>
                      <strong>{s.name}</strong>
                      <small>{s.role}</small>
                    </div>
                  </button>
                ))}
              </div>
              <p className="case-copy" style={{ fontSize: 11, marginTop: 16 }}>
                Mỗi người đều có thể xuất hiện trong manh mối. Hãy phân biệt
                người bị ảnh hưởng với người đứng sau cuộc tấn công.
              </p>
            </section>
          </div>
          <div className="case-footer">
            <span className="micro">
              NHIỆM VỤ: TÌM BÁNH, TÌM NGƯỜI ĂN VÀ ĐÒI BỒI THƯỜNG.
            </span>
            <button
              className="btn btn-primary"
              onClick={() => void startAnalysis()}
            >
              TIẾP NHẬN NHIỆM VỤ{" "}
              <ArrowRight
                size={14}
                style={{ verticalAlign: "middle", marginLeft: 7 }}
              />
            </button>
          </div>
          {stepNav}
        </main>
      )}
      {g.screen === "investigation" && (
        <main className="case-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">INVESTIGATION / LIVE SESSION</div>
              <h1 className="display">Phân tích dấu vết</h1>
              <p>Khám phá bằng chứng theo thứ tự bạn chọn.</p>
            </div>
            <div className="stats">
              <div className="stat">
                <strong>{g.score.toString().padStart(3, "0")}</strong>
                <small>ĐIỂM</small>
              </div>
            </div>
          </div>
          <div className="game-grid">
            <aside className="panel side-panel evidence-list">
              <button
                type="button"
                className="micro evidence-count-trigger"
                onClick={() => {
                  setClueJournalTab("collection");
                  setClueJournalOpen(true);
                }}
              >
                EVIDENCE / {g.collected.length} OF 6 · MỞ SỔ MANH MỐI
              </button>
              <div className="tabs-wrap">
                {evidence.map((e) => (
                  <button
                    key={e.id}
                    className={`evidence-tab ${e.id === selected ? "active" : ""} ${g.collected.includes(e.id) ? "selected" : ""}`}
                    onClick={() => {
                      setNotice("");
                      setSelected(e.id);
                      setChoice(null);
                      setFeedback(null);
                      setEvidencePanelOpen(true);
                    }}
                  >
                    <Image
                      unoptimized
                      className="evidence-tab-art"
                      src={assetUrl(evidenceArtwork[e.id])}
                      alt=""
                      width={64}
                      height={48}
                    />
                    <span className="evi-code">{e.id}</span>
                    <span className="evi-name">{e.title}</span>
                    {g.analyzed.includes(e.id) && (
                      <span className="check-dot">ĐÃ PHÂN TÍCH</span>
                    )}
                  </button>
                ))}
              </div>
              <div className="progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
              <div className="micro" style={{ marginTop: 8 }}>
                {progress}% ĐÃ THU THẬP
              </div>
            </aside>
            <section className="evidence-picker panel">
              <div className="eyebrow">CHỌN VẬT CHỨNG</div>
              <h2>Mở một thẻ để xem chi tiết</h2>
              <p>Nội dung hiện trong một bảng riêng; đóng bảng để quay lại danh sách.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setEvidencePanelOpen(true)}
              >
                MỞ {current.id} · {current.title}
              </button>
            </section>
            <aside className="panel side-panel analysis">
              <div className="micro">INVESTIGATION STATUS</div>
              <div className="stat" style={{ marginTop: 12, width: "100%" }}>
                <strong>
                  {g.collected.length}
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>
                    {" "}
                    / 6
                  </span>
                </strong>
                <small>BẰNG CHỨNG ĐÃ THU</small>
              </div>
              <div className="stat" style={{ marginTop: 9, width: "100%" }}>
                <strong>
                  {g.connections.length}
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>
                    {" "}
                    / 5
                  </span>
                </strong>
                <small>LIÊN KẾT ĐÚNG</small>
              </div>
              <button
                className="btn"
                disabled={!isScreenUnlocked("board", g)}
                style={{ width: "100%", marginTop: 13 }}
                onClick={() => go("board")}
              >
                {isScreenUnlocked("board", g)
                  ? "MỞ BẢNG MANH MỐI"
                  : `PHÂN TÍCH ĐỦ ${evidence.length} VẬT CHỨNG ĐỂ TIẾP TỤC`}{" "}
                <ArrowRight
                  size={13}
                  style={{ verticalAlign: "middle", marginLeft: 5 }}
                />
              </button>
              <button
                className="btn btn-quiet"
                style={{ width: "100%", marginTop: 8 }}
                onClick={() => go("departments")}
              >
                QUAY LẠI HỒ SƠ
              </button>
            </aside>
          </div>
          {stepNav}
        </main>
      )}
      {g.screen === "board" && (
        <main className="case-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">EVIDENCE BOARD / CORRELATION</div>
              <h1 className="display">Kết nối các manh mối</h1>
              <p>
                Kéo một thẻ bằng chứng lên thẻ khác để kiểm tra mối liên hệ. Có
                thể dùng danh sách quan hệ bên cạnh.
              </p>
            </div>
            <div className="stat">
              <strong>{g.connections.length}/5</strong>
              <small>LIÊN KẾT ĐÚNG</small>
            </div>
          </div>
          <div className="board-grid">
            <section className="panel board-space">
              {g.collected.length === 0 ? (
                <div className="case-copy" style={{ gridColumn: "1/-1" }}>
                  Chưa có bằng chứng. Quay lại điều tra để thu thập manh mối đầu
                  tiên.
                </div>
              ) : (
                evidence
                  .filter((e) => g.collected.includes(e.id))
                  .map((e) => (
                    <article
                      className={`board-card ${draggedEvidence ? "drop-target" : ""}`}
                      key={e.id}
                      draggable
                      onDragStart={() => setDraggedEvidence(e.id)}
                      onDragEnd={() => setDraggedEvidence("")}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={() => void completeDragConnection(e.id)}
                    >
                      <Image
                        unoptimized
                        className="board-card-art"
                        src={assetUrl(evidenceArtwork[e.id])}
                        alt=""
                        width={210}
                        height={112}
                      />
                      <strong>
                        {e.id} / {e.category}
                      </strong>
                      <p>{e.title}</p>
                    </article>
                  ))
              )}
            </section>
            <aside className="panel panel-pad">
              <h2 className="panel-title">MỐI QUAN HỆ ĐỀ XUẤT</h2>
              <div className="connection-list">
                {links.map((l) => {
                  const ready =
                      g.collected.includes(l.a) && g.collected.includes(l.b),
                    done = g.connections.includes(l.id);
                  return (
                    <button
                      disabled={!ready || done}
                      key={l.id}
                      className={`connection-pick ${done ? "done" : ""}`}
                      aria-pressed={selectedConnection === l.id}
                      onClick={() => setSelectedConnection(l.id)}
                      onDoubleClick={async () => {
                        try {
                          await api("connection", { connectionId: l.id });
                          setNotice("Kết nối đã được ghi nhận.");
                          window.setTimeout(() => setNotice(""), 2500);
                        } catch (e) {
                          setNotice(
                            e instanceof Error
                              ? e.message
                              : "Không lưu được kết nối.",
                          );
                        }
                      }}
                    >
                      <span
                        style={{
                          color: done ? "var(--green)" : "var(--cyan)",
                          marginRight: 7,
                        }}
                      >
                        {done ? "ĐÃ NỐI" : "CHỌN"}
                      </span>
                      {l.label}
                    </button>
                  );
                })}
              </div>
              {notice && <div className="feedback good">{notice}</div>}
              <div className="notice">
                Chọn một quan hệ rồi nhấn đúp để ghi nhận; hoặc kéo thả hai thẻ.
                Chỉ quan hệ đúng được 5 điểm.
              </div>
              {selectedConnection && (
                <button
                  className="btn"
                  disabled={g.connections.includes(selectedConnection)}
                  onClick={async () => {
                    try {
                      await api("connection", {
                        connectionId: selectedConnection,
                      });
                      setNotice("Kết nối đã được ghi nhận.");
                    } catch (error) {
                      setNotice(
                        error instanceof Error
                          ? error.message
                          : "Không lưu được kết nối.",
                      );
                    }
                  }}
                >
                  XÁC NHẬN QUAN HỆ
                </button>
              )}
              {notice && (
                <div className="feedback good" role="status">
                  {notice}
                </div>
              )}
              <button
                className="btn btn-primary"
                disabled={!canConclude}
                style={{ width: "100%", marginTop: 14 }}
                onClick={() => go("verdict")}
              >
                TIẾP TỤC KẾT LUẬN{" "}
                <ArrowRight
                  size={13}
                  style={{ verticalAlign: "middle", marginLeft: 5 }}
                />
              </button>
              {!canConclude && (
                <p className="notice" role="status">
                  Cần thu thập ít nhất 3 bằng chứng và xác nhận 3 kết nối để mở
                  kết luận. Hiện có {g.collected.length} bằng chứng,{" "}
                  {g.connections.length} kết nối.
                </p>
              )}
              <button
                className="btn btn-quiet"
                style={{ width: "100%", marginTop: 8 }}
                onClick={() => go("investigation")}
              >
                QUAY LẠI ĐIỀU TRA
              </button>
            </aside>
          </div>
          {stepNav}
        </main>
      )}
      {g.screen === "verdict" && (
        <main className="case-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">
                FINAL INVESTIGATION / YOUR HYPOTHESIS
              </div>
              <h1 className="display">Đưa ra kết luận</h1>
              <p>
                Hãy chọn giả thuyết được hỗ trợ tốt nhất bởi chuỗi bằng chứng.
              </p>
            </div>
            <div className="stats">
              <div className="stat">
                <strong>{g.score}</strong>
                <small>ĐIỂM HIỆN TẠI</small>
              </div>
            </div>
          </div>
          <section className="panel panel-pad">
            <h2 className="panel-title">AI ĐÃ ĂN CHIẾC BÁNH?</h2>
            <div className="suspect-grid">
              {suspects.map((s) => (
                <button
                  key={s.id}
                  className={`suspect-card ${g.suspect === s.id ? "chosen" : ""}`}
                  onFocus={() => setSelectedSuspect(s.id)}
                  onMouseEnter={() => setSelectedSuspect(s.id)}
                  onClick={() => {
                    mutate({ suspect: s.id });
                    setSelectedSuspect(s.id);
                  }}
                >
                  <div className="suspect-symbol">
                    <Image
                      unoptimized
                      src={assetUrl(portraitArtwork[s.id].still)}
                      alt={`Chân dung ${s.name}`}
                      width={124}
                      height={116}
                    />
                  </div>
                  <strong>{s.name}</strong>
                  <small>{s.role}</small>
                  <p
                    style={{ fontSize: 10, color: "#8d9aa8", lineHeight: 1.5 }}
                  >
                    {s.desc}
                  </p>
                </button>
              ))}
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 15,
                marginTop: 24,
              }}
            >
              <label>
                <span className="micro">BẰNG CHỨNG ĐỐI CHẤT</span>
                <select
                  className="select"
                  style={{ marginTop: 9 }}
                  value={g.method}
                  onChange={(e) => mutate({ method: e.target.value })}
                >
                  <option value="">Chọn bằng chứng</option>
                  <option value="contradictions">
                    Camera, hộp nhựa và ảnh chiếc bánh
                  </option>
                  <option value="camera-only">Chỉ nhật ký camera</option>
                  <option value="guess">Suy đoán cá nhân</option>
                </select>
              </label>
              <label>
                <span className="micro">PHÒNG BAN CỦA NGHI PHẠM</span>
                <select
                  className="select"
                  style={{ marginTop: 9 }}
                  value={g.account}
                  onChange={(e) => mutate({ account: e.target.value })}
                >
                  <option value="">Chọn phòng ban</option>
                  <option value="MKT-03">Marketing · MKT-03</option>
                  <option value="DEV-07">Công nghệ · DEV-07</option>
                  <option value="FIN-02">Tài chính – Kế toán · FIN-02</option>
                </select>
              </label>
            </div>
            <div className="case-footer">
              <span className="micro">
                CHỌN NGHI PHẠM, PHÒNG BAN VÀ BẰNG CHỨNG TRƯỚC KHI ĐỐI CHẤT.
              </span>
              <button
                className="btn btn-primary"
                disabled={!g.suspect || !g.method || !g.account}
                onClick={submitReport}
              >
                GỬI BÁO CÁO CUỐI{" "}
                <ArrowRight
                  size={13}
                  style={{ verticalAlign: "middle", marginLeft: 5 }}
                />
              </button>
            </div>
          </section>
          <div className="case-footer">
            <button className="btn btn-quiet" onClick={() => go("board")}>
              QUAY LẠI BẢNG MANH MỐI
            </button>
            <button
              className="btn btn-quiet"
              onClick={() => go("investigation")}
            >
              QUAY LẠI ĐIỀU TRA
            </button>
          </div>
          {stepNav}
        </main>
      )}
      {g.screen === "report" && (
        g.ending === "unsolved" ? (
          <main className="timeout-report">
            <section className="timeout-ending-card">
              <div className="eyebrow">CASE #001 · CA ĐIỀU TRA BUỔI TRƯA</div>
              <div className="ending-mark"><Image unoptimized className="ending-pixel-icon" src={assetUrl("/assets/pixel/ui/clock.png")} alt="" width={56} height={56} />HẾT THỜI GIAN</div>
              <h1>ĐÃ TỚI GIỜ LÀM VIỆC</h1>
              <p className="case-copy">Bạn chưa kịp xác định ai đã lấy bánh. Ca điều tra buổi trưa kết thúc; hiện trường sẽ không còn được giữ nguyên.</p>
              <div className="timeout-clock-stamp">12:30 PM <span>·</span> HỒ SƠ TẠM ĐÓNG</div>
            </section>
            <section className="timeout-story" aria-label="Diễn biến khi hết giờ">
              <div className="timeout-story-heading"><span className="eyebrow">DIỄN BIẾN TẠI HIỆN TRƯỜNG</span><span>{timeoutPhase}/3</span></div>
              <div className="timeout-scenes">
                {timeoutPhase >= 1 && <article className="timeout-scene"><Image unoptimized src={assetUrl("/assets/pixel/characters/thanh-maintenance.png")} alt="Nhân viên vệ sinh" width={92} height={92} /><div><span className="micro">12:30 · PHÒNG BẾP</span><h2>Nhân viên vệ sinh đã tới</h2><p>Họ bắt đầu lau dọn phòng bếp. Những dấu vết bạn chưa kịp ghi nhận bị xóa khỏi hiện trường.</p></div></article>}
                {timeoutPhase >= 2 && <article className="timeout-scene"><Image unoptimized src={assetUrl("/assets/pixel/characters/tuan-cctv.png")} alt="Nhân viên camera" width={92} height={92} /><div><span className="micro">12:33 · PHÒNG CAMERA</span><h2>Bạn bị phát hiện xem camera</h2><p>Nhân viên camera phát hiện phiên xem trái phép và khóa quyền truy cập. Bạn không thể tiếp tục kiểm tra đoạn ghi hình.</p></div></article>}
                {timeoutPhase >= 3 && <article className="timeout-scene timeout-return"><Image unoptimized src={assetUrl("/assets/pixel/characters/player/idle.png")} alt="Điều tra viên" width={92} height={92} /><div><span className="micro">HỒ SƠ #001 · CHƯA CÓ KẾT LUẬN</span><h2>Bực tức, bạn đành quay lại làm việc</h2><p>Không đủ thời gian và manh mối để tìm ra người lấy bánh. Bạn ngậm ngùi trở về bàn làm việc; hồ sơ này khép lại mà chưa xác định được thủ phạm.</p></div></article>}
              </div>
              <div className="timeout-actions">
                <button className="btn btn-primary" onClick={startMainStory}>NHẬN CA MỚI · BẮT ĐẦU LẠI TỪ ĐẦU <ArrowRight size={15} /></button>
                <button className="btn btn-quiet" onClick={reset}>VỀ TRANG CHỦ</button>
              </div>
              <p className="timeout-reset-note">Tiến độ, vật chứng ghép và thời gian của lượt chơi này sẽ được xóa khi bắt đầu lại.</p>
            </section>
          </main>
        ) : (
        <main className="report-layout">
          <section className="ending">
            <div className="eyebrow">{company.name} / CASE #001</div>
            <div className="ending-mark">
              <Image
                unoptimized
                className="ending-pixel-icon"
                src={assetUrl(
                  g.ending === "perfect"
                    ? "/assets/pixel/ui/verified-shield.png"
                    : g.ending === "wrong"
                      ? "/assets/pixel/ui/alert-shield.png"
                      : g.ending === "unsolved"
                        ? "/assets/pixel/ui/clock.png"
                    : "/assets/pixel/ui/searchable-case-file.png",
                )}
                alt=""
                width={56}
                height={56}
              />
              {g.ending === "perfect"
                ? "KẾT LUẬN ĐÚNG"
                : g.ending === "wrong"
                  ? "KẾT LUẬN SAI"
                  : g.ending === "unsolved"
                    ? "HẾT THỜI GIAN"
                    : "THIẾU BẰNG CHỨNG"}
            </div>
            <h1>
              {g.ending === "perfect"
                ? "THE CAKE IS FOUND!"
                : g.ending === "wrong"
                  ? "NHẦM NGƯỜI RỒI!"
                  : g.ending === "unsolved"
                    ? "BÁNH VẪN MẤT TÍCH"
                    : "CÒN THIẾU BẰNG CHỨNG"}
            </h1>
            <p className="case-copy">
              {g.ending === "perfect"
                ? "Bạn đã đối chất đúng người. Quốc Bảo thừa nhận đã ăn bánh và đồng ý bồi thường 350.000 VNĐ."
                : g.ending === "wrong"
                  ? "Bạn buộc tội nhầm người. Thu Hà và Minh Anh có bằng chứng xác nhận lời khai; hãy xem lại các mâu thuẫn."
                  : "Bạn chọn đúng Quốc Bảo nhưng cần thêm bằng chứng đối chất để xác nhận lời khai mâu thuẫn."}
            </p>
            <div className="score">
              {g.score}
              <span style={{ fontSize: 20, color: "#758596" }}> / 100</span>
            </div>
            <div className="report-facts">
              <div className="fact">
                BẰNG CHỨNG
                <br />
                <strong style={{ color: "var(--text)" }}>
                  {g.collected.length} / 6
                </strong>
              </div>
              {selectedSuspect && (
                <div className="notice" role="status">
                  {
                    suspects.find((suspect) => suspect.id === selectedSuspect)
                      ?.desc
                  }
                </div>
              )}
              <div className="fact">
                KẾT NỐI
                <br />
                <strong style={{ color: "var(--text)" }}>
                  {g.connections.length} / 5
                </strong>
              </div>
              <div className="fact">
                PHÂN TÍCH ĐÚNG
                <br />
                <strong style={{ color: "var(--text)" }}>
                  {g.analyzed.length} / 6
                </strong>
              </div>
            </div>
          </section>
          <section className="panel solution">
            <h2>CHUYỆN GÌ ĐÃ XẢY RA?</h2>
            Quốc Bảo xuống bếp lúc 11:20 và ăn một miếng bánh. Anh tưởng chiếc
            bánh là đồ ăn chung vì trên hộp có thiệp chúc mừng công ty. Sau đó
            anh nhìn thấy tên chủ bánh ở mặt dưới hộp, nhưng sợ bị mắng nên mang
            phần còn lại đi. Camera ghi anh quay lại lúc 11:42; hộp nhựa ở bàn
            làm việc có vết kem và vụn bánh trùng với hiện trường. Khi bị đối
            chất bằng camera, hộp nhựa và ảnh Thu Hà đăng lên nhóm công ty, Quốc
            Bảo thừa nhận và đồng ý bồi thường 350.000 VNĐ.
            <h2 style={{ marginTop: 20 }}>KẾT QUẢ ĐIỀU TRA</h2>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              <li>
                Đọc toàn bộ nhãn và hỏi chủ sở hữu trước khi dùng đồ trong tủ
                lạnh chung.
              </li>
              <li>
                Nếu lỡ lấy nhầm đồ ăn, hãy nói thật và chủ động bồi thường.
              </li>
              <li>
                Camera hành lang chỉ cho biết ai đi qua; hãy ghép nhiều bằng
                chứng trước khi kết luận.
              </li>
            </ul>
          </section>
          <div className="case-footer">
            <span className="micro">
              TIẾN TRÌNH ĐƯỢC LƯU TRÊN THIẾT BỊ NÀY.
            </span>
            <button
              className="btn btn-primary"
              onClick={g.ending === "unsolved" ? startMainStory : reset}
            >
              {g.ending === "unsolved"
                ? "BẮT ĐẦU LẠI TỪ ĐẦU · CA CHIỀU"
                : "CHƠI LẠI"}
            </button>
            <button className="btn btn-quiet" onClick={reset}>
              VỀ TRANG CHỦ
            </button>
          </div>
          {stepNav}
        </main>
        )
      )}
      {g.screen === "case" && caseSuspect && (
        <div className="info-panel-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCaseSuspect("");
        }}>
          <section className="info-panel-dialog" role="dialog" aria-modal="true" aria-label="Thông tin người liên quan">
            <button type="button" className="room-clue-close" aria-label="Đóng thông tin" onClick={() => setCaseSuspect("")}>×</button>
            {(() => {
              const suspect = suspects.find((item) => item.id === caseSuspect);
              if (!suspect) return null;
              return <>
                <Image unoptimized src={assetUrl(portraitArtwork[suspect.id].still)} alt={`Chân dung ${suspect.name}`} width={124} height={116} />
                <span className="eyebrow">{suspect.role}</span>
                <h2>{suspect.name}</h2>
                <p>{suspect.desc}</p>
              </>;
            })()}
          </section>
        </div>
      )}
      {g.screen === "investigation" && evidencePanelOpen && (
        <div
          className="evidence-panel-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              setEvidencePanelOpen(false);
          }}
        >
          <section
            className="evidence-panel-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`Chi tiết vật chứng ${current.title}`}
          >
            <header className="evidence-panel-heading">
              <div>
                <span className="eyebrow">{current.code} / {current.category}</span>
                <h2>{current.title}</h2>
                <p>{current.summary}</p>
              </div>
              <button
                type="button"
                className="room-clue-close"
                aria-label="Đóng vật chứng"
                onClick={() => setEvidencePanelOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="evidence-panel-content">
              <Image
                unoptimized
                className="evidence-panel-art"
                src={assetUrl(evidenceArtwork[current.id])}
                alt={`Minh họa vật chứng ${current.id}`}
                width={360}
                height={140}
              />
              <div className="detail-content">{current.content}</div>
              <div className="evidence-panel-question">
                <span className="micro">PHÂN TÍCH VẬT CHỨNG</span>
                <p className="prompt">{current.question}</p>
                <div className="evidence-panel-options">
                  {current.options.map((option, index) => (
                    <button
                      key={option}
                      type="button"
                      disabled={feedback !== null}
                      className={`option ${choice === index ? "chosen" : ""}`}
                      onClick={() => setChoice(index)}
                    >
                      <span className="option-key">{String.fromCharCode(65 + index)}</span>
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {feedback && (
              <div className={`feedback ${feedback === "right" ? "good" : "bad"}`} role="status">
                <strong>{feedback === "right" ? "PHÂN TÍCH ĐÚNG" : "CHƯA CHÍNH XÁC"}</strong>
                <span>{current.explanation}</span>
              </div>
            )}
            <div className="evidence-panel-actions">
              <button className="btn btn-primary" disabled={choice === null || feedback !== null} onClick={submitAnswer}>
                {feedback ? "ĐÃ GHI NHẬN" : "GỬI PHÂN TÍCH"}
              </button>
              <button className="btn btn-quiet" onClick={useHint}>
                <Eye size={15} /> GỢI Ý CHO {current.id} · {g.usedHints}/3
              </button>
              <button className="btn btn-quiet" onClick={() => setEvidencePanelOpen(false)}>
                ĐÓNG
              </button>
            </div>
            {notice && <div className="hint-result" role="status"><strong>GỢI Ý · {current.title}</strong><span>{notice}</span></div>}
          </section>
        </div>
      )}
      {g.screen === "kitchen" &&
        selectedKitchenItem &&
        (() => {
          const item = kitchenObjects.find(
            (entry) => entry.id === selectedKitchenItem,
          )!;
          const found = g.kitchenClues.includes(item.id);
          const kindLabel =
            item.kind === "info"
              ? "THÔNG TIN"
              : item.kind === "green"
                ? "VẬT CHỨNG"
                : item.kind === "red"
                  ? "VẬT CHỨNG · ĐỎ"
                  : "VẬT CHỨNG · XANH DƯƠNG";
          return (
            <div
              className="room-clue-backdrop"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget)
                  setSelectedKitchenItem("");
              }}
            >
              <article
                className={`room-clue-card item-${item.kind} ${found ? "is-collected" : ""}`}
                role="dialog"
                aria-modal="true"
                aria-label={`Thẻ manh mối ${item.name}`}
              >
                <div className="room-clue-card-topline">
                  <span>
                    {item.id === "MAP"
                      ? "BẢN ĐỒ · CASE #001"
                      : `MANH MỐI ${item.id} · CASE #001`}
                  </span>
                  <button
                    type="button"
                    className="room-clue-close"
                    aria-label="Đóng thẻ manh mối"
                    onClick={() => setSelectedKitchenItem("")}
                  >
                    ×
                  </button>
                </div>
                <div className="room-clue-card-title">
                  <h2>{item.name}</h2>
                  <span className="room-clue-type">{kindLabel}</span>
                </div>
                <div className="room-clue-art-frame">
                  <Image
                    unoptimized
                    src={assetUrl(kitchenObjectArtwork[item.id])}
                    alt={`Minh họa pixel của ${item.name.toLowerCase()}`}
                    width={480}
                    height={260}
                  />
                  <span className="room-clue-art-stamp">DWD · VẬT CHỨNG</span>
                </div>
                <div className="room-clue-description">
                  <span className="micro">MÔ TẢ DẤU VẾT</span>
                  <p>{item.clue}</p>
                  {(item.kind === "red" || item.kind === "blue") && (
                    <p className="pair-instruction">
                      Manh mối đã được nhặt. Có thể đối chiếu với dấu vết màu
                      {item.kind === "red" ? " xanh dương" : " đỏ"} trong phòng.
                    </p>
                  )}
                </div>
                <div className="room-clue-card-footer">
                  {found ? (
                    <span className="room-clue-collected">ĐÃ LƯU VÀO SỔ MANH MỐI</span>
                  ) : (
                    <span className="room-clue-hint">
                      Manh mối chưa được lưu
                    </span>
                  )}
                </div>
              </article>
            </div>
          );
        })()}
      {clueJournalOpen && (
        <div
          className="clue-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setClueJournalOpen(false);
          }}
        >
          <section
            className={`clue-dialog clue-journal ${journalPageTurn ? `is-turning turn-${journalTurnDirection}` : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label="Sổ manh mối đã tìm thấy"
          >
            <div className="clue-journal-heading">
              <div>
                <span className="eyebrow">CASE #001 · HỒ SƠ VẬT CHỨNG</span>
                <h2>Sổ manh mối</h2>
              </div>
              <button
                type="button"
                className="settings-close"
                aria-label="Đóng sổ manh mối"
                onClick={() => setClueJournalOpen(false)}
              >
                ×
              </button>
            </div>
            <div
              className="clue-journal-tabs"
              role="tablist"
              aria-label="Sổ manh mối"
            >
              <button
                type="button"
                className={`journal-tab-note ${clueJournalTab === "collection" ? "active" : ""}`}
                role="tab"
                aria-selected={clueJournalTab === "collection"}
                onClick={() => setJournalTab("collection")}
              >
                <span>VẬT CHỨNG</span>
              </button>
              <button
                type="button"
                className={`journal-tab-note ${clueJournalTab === "inference" ? "active" : ""}`}
                role="tab"
                aria-selected={clueJournalTab === "inference"}
                onClick={() => setJournalTab("inference")}
              >
                <span>SUY LUẬN</span>
              </button>
            </div>
            <div className={`journal-open-pages ${journalLeaving ? "is-leaving" : "is-entering"}`} key={`${clueJournalTab}-${journalEntryKey}`}>
            {clueJournalTab === "collection" ? (
              <div className="journal-evidence-spread">
                <section className="journal-page journal-evidence-left">
                  <div className="journal-pages-heading"><span>VẬT PHẨM ĐÃ NHẬN</span><span>{craftMaterials.length + (g.securityNoteFound ? 1 : 0)} THẺ</span></div>
                  <div className="journal-inventory-scroll">
                {g.collected.length === 0 && !g.kitchenClues.includes("MAP") && !g.securityNoteFound ? (
                  <p className="journal-empty">
                    Thẻ manh mối sẽ xuất hiện ở đây sau khi bạn ghi nhận dấu
                    vết.
                  </p>
                ) : (
                  <div className="journal-evidence-list" role="tablist" aria-label="Vật chứng đã thu thập">
                      {evidence
                        .filter((item) => g.collected.includes(item.id))
                        .map((item) => (
                          <button
                            type="button"
                            role="tab"
                            aria-selected={selectedJournalEvidence === item.id}
                            className={`journal-evidence-card ${selectedJournalEvidence === item.id ? "active" : ""}`}
                            key={item.id}
                            onClick={() => setSelectedJournalEvidence(item.id)}
                          >
                            <span className="journal-item-art"><Image unoptimized src={assetUrl(evidenceArtwork[item.id])} alt="" width={72} height={56} /></span>
                            <span className="journal-item-copy"><small>{item.id}</small><strong>{item.title}</strong></span>
                          </button>
                        ))}
                      {g.kitchenClues.includes("MAP") && (
                        <button type="button" role="tab" aria-selected={selectedJournalEvidence === "MAP"} className={`journal-evidence-card ${selectedJournalEvidence === "MAP" ? "active" : ""}`} onClick={() => setSelectedJournalEvidence("MAP")}>
                          <span className="journal-item-art"><Image unoptimized src={assetUrl(kitchenObjectArtwork.MAP)} alt="" width={72} height={56} /></span>
                          <span className="journal-item-copy"><small>MAP</small><strong>Mảnh sơ đồ văn phòng</strong></span>
                        </button>
                      )}
                      {g.securityNoteFound && (
                        <button type="button" role="tab" aria-selected={selectedJournalEvidence === "N01"} className={`journal-evidence-card ${selectedJournalEvidence === "N01" ? "active" : ""}`} onClick={() => setSelectedJournalEvidence("N01")}>
                          <span className="journal-note-art" aria-hidden="true">📝</span>
                          <span className="journal-item-copy"><small>N01</small><strong>Giấy note phòng giám sát</strong></span>
                        </button>
                      )}
                      {derivedEvidence
                        .filter((item) => g.craftedItems.includes(item.id))
                        .map((item) => (
                          <button type="button" role="tab" aria-selected={selectedJournalEvidence === item.id} className={`journal-evidence-card ${selectedJournalEvidence === item.id ? "active" : ""} journal-derived-card`} key={item.id} onClick={() => setSelectedJournalEvidence(item.id)}>
                            <span className="journal-item-art"><Image unoptimized src={assetUrl(item.image)} alt="" width={72} height={56} /></span>
                            <span className="journal-item-copy"><small>THẺ {item.number}</small><strong>{item.title}</strong></span>
                          </button>
                        ))}
                  </div>
                )}
                  <div className="journal-crafting-table">
                    <div className="journal-crafting-heading"><strong>BÀN GHÉP VẬT PHẨM</strong><span>Chọn 2 thẻ</span></div>
                    <p>Ghép đúng sẽ tạo thẻ suy luận mới. Tổ hợp sai trừ 30 giây.</p>
                    {craftMaterials.length < 2 ? (
                      <div className="notice">Thu thập ít nhất 2 vật phẩm để bắt đầu ghép.</div>
                    ) : (
                      <>
                        <div className="craft-material-grid" aria-label="Chọn vật phẩm để ghép">
                          {craftMaterials.map((item) => (
                            <button type="button" key={item.id} className={`craft-material ${craftFirst === item.id || craftSecond === item.id ? "is-selected" : ""}`} aria-pressed={craftFirst === item.id || craftSecond === item.id} onClick={() => {
                              if (craftFirst === item.id) { setCraftFirst(craftSecond); setCraftSecond(""); return; }
                              if (craftSecond === item.id) { setCraftSecond(""); return; }
                              if (!craftFirst) setCraftFirst(item.id);
                              else if (!craftSecond) setCraftSecond(item.id);
                              else { setCraftFirst(item.id); setCraftSecond(""); }
                            }}>
                              <span>#{item.number}</span><strong>{item.title}</strong>
                            </button>
                          ))}
                        </div>
                        <div className="craft-selection" aria-live="polite">
                          {craftFirst ? `#${craftItemNumbers[craftFirst]} ${craftMaterials.find((item) => item.id === craftFirst)?.title}` : "Chọn thẻ thứ nhất"}
                          <span> + </span>
                          {craftSecond ? `#${craftItemNumbers[craftSecond]} ${craftMaterials.find((item) => item.id === craftSecond)?.title}` : "Chọn thẻ thứ hai"}
                        </div>
                        <button type="button" className="btn btn-primary craft-submit" disabled={!craftFirst || !craftSecond} onClick={combineSelectedItems}>KẾT HỢP VẬT PHẨM</button>
                      </>
                    )}
                    {craftNotice && <div className={`feedback ${craftNotice.startsWith("Ghép thành công") ? "good" : "bad"}`} role="status">{craftNotice}</div>}
                  </div>
                  </div>
                </section>
                <section className="journal-page journal-evidence-right">
                  <div className="journal-pages-heading"><span>CHI TIẾT HỒ SƠ</span><span>{selectedJournalEvidence}</span></div>
                    {(() => {
                      const item = evidence.find((entry) => entry.id === selectedJournalEvidence && g.collected.includes(entry.id));
                      const map = selectedJournalEvidence === "MAP" && g.kitchenClues.includes("MAP");
                      const note = selectedJournalEvidence === "N01" && g.securityNoteFound;
                      const crafted = derivedEvidence.find((entry) => entry.id === selectedJournalEvidence && g.craftedItems.includes(entry.id));
                      if (crafted) return <article className="journal-evidence-detail"><div className="journal-evidence-heading"><span className="micro">THẺ SỐ {crafted.number} · GHÉP VẬT PHẨM</span><span className="journal-status">ĐÃ TẠO</span></div><h3>{crafted.title}</h3><p className="journal-detail-summary">{crafted.summary}</p><div className="journal-full-content">{crafted.content}</div><p className="journal-explanation">CÔNG THỨC: {crafted.ingredients.map((id) => `#${craftItemNumbers[id]}`).join(" + ")}.</p><Image className="journal-detail-art" unoptimized src={assetUrl(crafted.image)} alt={`Minh họa ${crafted.title}`} width={360} height={180} /></article>;
                      if (note) return <article className="journal-evidence-detail"><span className="micro">N01 · VẬT PHẨM ĐÃ NHẶT</span><h3>Giấy note phòng giám sát</h3><p className="journal-detail-summary">Nhặt được trong chậu cây cạnh cửa phòng camera.</p><div className="journal-full-content">“Tuấn nhờ tôi ghi lại trước khi quên: phòng giám sát thỉnh thoảng tự khóa khi hệ thống khởi động lại. Mã dự phòng không phải số phòng hay mã nhân viên. Hãy nhớ thời điểm chiếc bánh được cất vào tủ lạnh đầu ngày: tám giờ ba mươi. Bàn phím cửa không dùng dấu hai chấm, chỉ nhập liền bốn chữ số theo giờ và phút. Nếu ai hỏi, tờ giấy này vốn được kẹp trong lịch trực; tôi giấu tạm vào chậu cây để khỏi bay mất.”</div><div className="security-note-code">MÃ GỢI TRONG NOTE <strong>08:30</strong></div></article>;
                      if (map) return <article className="journal-evidence-detail"><span className="micro">MAP · THÔNG TIN · ĐÃ THU THẬP</span><h3>Mảnh sơ đồ văn phòng</h3><p>{kitchenObjects.find((entry) => entry.id === "MAP")?.clue}</p><Image className="journal-detail-art" unoptimized src={assetUrl(kitchenObjectArtwork.MAP)} alt="Mảnh sơ đồ văn phòng" width={360} height={180} /></article>;
                      if (!item) return <p className="journal-empty">Chọn vật chứng để đọc nội dung.</p>;
                      return <article className="journal-evidence-detail"><div className="journal-evidence-heading"><span className="micro">{item.id} · {item.category}</span><span className="journal-status">{g.analyzed.includes(item.id) ? "ĐÃ SUY LUẬN" : "ĐÃ THU THẬP"}</span></div><h3>{item.title}</h3><p className="journal-detail-summary">{item.summary}</p><div className="journal-full-content">{item.content}</div>{g.analyzed.includes(item.id) && <p className="journal-explanation">KẾT LUẬN: {item.explanation}</p>}<Image className="journal-detail-art" unoptimized src={assetUrl(evidenceArtwork[item.id])} alt={`Minh họa ${item.title}`} width={360} height={180} /></article>;
                    })()}
                </section>
              </div>
            ) : (
              <section className="clue-inference-panel" role="tabpanel">
                <div className="journal-inference-content">
                <div className="journal-inference-workbench">
                <div className="journal-pages-heading"><span>ĐỐI CHIẾU</span><span>01</span></div>
                <span className="micro">ĐỐI CHIẾU HAI MANH MỐI ĐÃ THU THẬP</span>
                <p>Chọn hai vật chứng để xác nhận mối liên hệ có bằng chứng hỗ trợ.</p>
                {g.collected.length < 2 ? (
                  <div className="notice">
                    Cần tìm thêm ít nhất một manh mối trước khi suy luận.
                  </div>
                ) : (
                  <>
                    <label className="inference-field">
                      MANH MỐI THỨ NHẤT
                      <select
                        value={inferenceFirst}
                        onChange={(event) =>
                          setInferenceFirst(event.target.value)
                        }
                      >
                        <option value="">Chọn manh mối</option>
                        {evidence
                          .filter((item) => g.collected.includes(item.id))
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.id} · {item.title}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="inference-field">
                      MANH MỐI THỨ HAI
                      <select
                        value={inferenceSecond}
                        onChange={(event) =>
                          setInferenceSecond(event.target.value)
                        }
                      >
                        <option value="">Chọn manh mối</option>
                        {evidence
                          .filter((item) => g.collected.includes(item.id))
                          .map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.id} · {item.title}
                            </option>
                          ))}
                      </select>
                    </label>
                    {inferenceNotice && (
                      <div
                        className={`feedback ${inferenceNotice.startsWith("Đã xác nhận") || inferenceNotice.startsWith("Đã ghi nhận") ? "good" : "bad"}`}
                        role="status"
                      >
                        {inferenceNotice}
                      </div>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={!inferenceFirst || !inferenceSecond}
                      onClick={() => void confirmClueInference()}
                    >
                      ĐỐI CHIẾU VÀ GHI NHẬN SUY LUẬN
                    </button>
                  </>
                )}
                </div>
                <div className="journal-inference-notes">
                <div className="journal-pages-heading"><span>GHI CHÚ ĐIỀU TRA</span><span>{g.connections.length} LIÊN HỆ</span></div>
                {g.connections.length ? (
                  <div className="journal-inference-list">
                    {links
                      .filter((link) => g.connections.includes(link.id))
                      .map((link) => (
                        <article
                          className="journal-inference-card"
                          key={link.id}
                        >
                          <span className="journal-note-pin">✦</span>
                          <small>{link.id.replaceAll("-", " · ").toUpperCase()}</small>
                          <strong>{link.label}</strong>
                        </article>
                      ))}
                  </div>
                ) : (
                  <p className="journal-empty">Các mối liên hệ đã xác nhận sẽ được dán ở đây.</p>
                )}
                </div>
                </div>
              </section>
            )}
            {(g.suspect || g.method || g.account) &&
              clueJournalTab === "inference" && (
                <article className="journal-hypothesis">
                  <span className="micro">GIẢ THUYẾT HIỆN TẠI</span>
                  <strong>
                    {suspects.find((suspect) => suspect.id === g.suspect)
                      ?.name || "Chưa chọn người liên quan"}
                  </strong>
                  <p>
                    Phương thức: {g.method || "chưa xác định"} · Phòng ban:{" "}
                    {g.account || "chưa xác định"}
                  </p>
                </article>
              )}
          </div>
          </section>
        </div>
      )}
      {showTutorial && (
        <div className="tutorial-backdrop" role="presentation">
          <section
            className="tutorial-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tutorial-title"
          >
            <div className="tutorial-topline">
              <span className="eyebrow">DWD TRAINING SIMULATION</span>
              <button className="btn btn-quiet" onClick={closeTutorial}>
                BỎ QUA
              </button>
            </div>
            <div
              className="tutorial-progress"
              aria-label={`Bước ${tutorialStep + 1} trên 4`}
            >
              {[0, 1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={step <= tutorialStep ? "filled" : ""}
                />
              ))}
            </div>
            {tutorialStep === 0 && (
              <div className="tutorial-content tutorial-enter">
                <div className="tutorial-icon">DWD</div>
                <h2 id="tutorial-title" className="display">
                  Chào mừng điều tra viên
                </h2>
                <p>
                  Trong CASE #001, bạn sẽ kiểm tra hiện trường chiếc bánh bị
                  mất, ghép vật chứng và đối chất nhân viên. Hướng dẫn tương tác
                  này mất khoảng một phút.
                </p>
                <div className="tutorial-rule-grid">
                  <div>
                    <strong>01 / PHÂN TÍCH</strong>
                    <span>Đọc dấu vết, chọn cách giải thích phù hợp.</span>
                  </div>
                  <div>
                    <strong>02 / KẾT NỐI</strong>
                    <span>Ghép các bằng chứng có quan hệ với nhau.</span>
                  </div>
                  <div>
                    <strong>03 / ĐỐI CHẤT</strong>
                    <span>
                      So lời khai với camera và vật chứng trước khi buộc tội.
                    </span>
                  </div>
                </div>
                <div className="tutorial-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => setTutorialStep(1)}
                  >
                    BẮT ĐẦU THỬ <ArrowRight size={14} />
                  </button>
                  <button className="btn btn-quiet" onClick={closeTutorial}>
                    ĐỂ SAU
                  </button>
                </div>
              </div>
            )}
            {tutorialStep === 1 && (
              <div className="tutorial-content tutorial-enter">
                <div className="eyebrow">BƯỚC 1 / PHÂN TÍCH BẰNG CHỨNG</div>
                <h2 id="tutorial-title" className="display">
                  Tìm mã phòng ban
                </h2>
                <div className="tutorial-evidence">
                  <span className="micro">K01 / HỘP BÁNH</span>
                  <p>Ở mặt dưới hộp có nhãn bị che một phần: FIN-02.</p>
                </div>
                <p className="prompt">Chi tiết nào cần đem đối chiếu tiếp?</p>
                {[
                  "Màu của chiếc nĩa.",
                  "Mã FIN-02 với danh bạ các phòng ban.",
                  "Giờ nghỉ trưa của công ty.",
                ].map((answer, index) => (
                  <button
                    key={answer}
                    className={`option ${tutorialChoice === index ? "chosen" : ""}`}
                    onClick={() => {
                      setTutorialChoice(index);
                      if (index === 1) playSoundEffect("success");
                    }}
                  >
                    {answer}
                  </button>
                ))}
                {tutorialChoice !== null && (
                  <div
                    className={`feedback ${tutorialChoice === 1 ? "good" : "bad"}`}
                    role="status"
                  >
                    {tutorialChoice === 1
                      ? "Đúng. FIN-02 dẫn đến phòng Tài chính – Kế toán, nhưng mới là đầu mối chứ chưa phải kết luận."
                      : "Hãy đối chiếu mã in trên hộp với danh bạ phòng ban."}
                  </div>
                )}
                <div className="tutorial-actions">
                  <button
                    className="btn btn-primary"
                    disabled={tutorialChoice !== 1}
                    onClick={() => {
                      setTutorialStep(2);
                      setTutorialChoice(null);
                    }}
                  >
                    TIẾP THEO <ArrowRight size={14} />
                  </button>
                  <button
                    className="btn btn-quiet"
                    onClick={() => setTutorialStep(0)}
                  >
                    QUAY LẠI
                  </button>
                </div>
              </div>
            )}
            {tutorialStep === 2 && (
              <div className="tutorial-content tutorial-enter">
                <div className="eyebrow">BƯỚC 2 / NỐI CÁC DẤU VẾT</div>
                <h2 id="tutorial-title" className="display">
                  Nối mã với nghi phạm
                </h2>
                <p>
                  Chọn thẻ hộp bánh rồi thẻ mã phòng ban để tạo liên kết. Trên
                  bảng thật bạn cũng có thể kéo thẻ này lên thẻ kia.
                </p>
                <div className="tutorial-board">
                  <button
                    className={`board-card ${tutorialChoice === 0 ? "chosen" : ""}`}
                    onClick={() => {
                      if (tutorialChoice === 1) {
                        setTutorialLinked(true);
                        setTutorialChoice(null);
                        playSoundEffect("success");
                      } else setTutorialChoice(0);
                    }}
                  >
                    <strong>K01 / HỘP BÁNH</strong>
                    <p>Nhãn dưới hộp ghi FIN-02</p>
                  </button>
                  <span
                    className={`tutorial-link ${tutorialLinked ? "connected" : ""}`}
                  >
                    {tutorialLinked ? "LIÊN KẾT ĐÃ XÁC NHẬN" : "CHỌN HAI THẺ"}
                  </span>
                  <button
                    className={`board-card ${tutorialChoice === 1 ? "chosen" : ""}`}
                    onClick={() => {
                      if (tutorialChoice === 0) {
                        setTutorialLinked(true);
                        setTutorialChoice(null);
                        playSoundEffect("success");
                      } else setTutorialChoice(1);
                    }}
                  >
                    <strong>K03 / MÃ PHÒNG BAN</strong>
                    <p>FIN-02 thuộc phòng Kế toán</p>
                  </button>
                </div>
                {tutorialLinked && (
                  <div className="feedback good" role="status">
                    Đúng rồi. Hộp bánh dẫn tới phòng ban cần điều tra; hãy tìm
                    thêm bằng chứng trước khi buộc tội.
                  </div>
                )}
                <div className="tutorial-actions">
                  <button
                    className="btn btn-primary"
                    disabled={!tutorialLinked}
                    onClick={() => setTutorialStep(3)}
                  >
                    TIẾP THEO <ArrowRight size={14} />
                  </button>
                  <button
                    className="btn btn-quiet"
                    onClick={() => {
                      setTutorialStep(1);
                      setTutorialLinked(false);
                    }}
                  >
                    QUAY LẠI
                  </button>
                </div>
              </div>
            )}
            {tutorialStep === 3 && (
              <div className="tutorial-content tutorial-enter">
                <div className="tutorial-icon success-icon">ĐÃ XONG</div>
                <h2 id="tutorial-title" className="display">
                  Sẵn sàng nhận vụ án
                </h2>
                <p>
                  Tiến trình tự lưu trên thiết bị. Bạn có thể quay lại hồ sơ và
                  bảng manh mối bất cứ lúc nào. Bật nút âm thanh trên thanh đầu
                  trang nếu muốn nghe tín hiệu tương tác.
                </p>
                <div className="tutorial-actions">
                  <button
                    className="btn btn-primary"
                    onClick={startCaseFromTutorial}
                  >
                    MỞ HỒ SƠ CASE #001 <ArrowRight size={14} />
                  </button>
                  <button className="btn btn-quiet" onClick={closeTutorial}>
                    ĐÓNG HƯỚNG DẪN
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
      {footer}
    </div>
  );
}
