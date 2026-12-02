"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  Eye,
} from "lucide-react";
import {
  activeCase,
  cases,
  company,
  evidence,
  initialState,
  links,
  suspects,
  type GameState,
  type Screen,
} from "@/lib/game";
const STORAGE = "dwd-save-v4";
const LEGACY_STORAGE = "dwd-save-v3";
const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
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
const stepNames = [
  "MENU",
  "CỐT TRUYỆN",
  "PHÒNG BẾP",
  "BẢN ĐỒ",
  "CAMERA",
  "PHÒNG BAN",
  "HỒ SƠ CASE",
  "ĐIỀU TRA",
  "BẢNG CHỨNG CỨ",
  "ĐỐI CHẤT",
  "KẾT THÚC",
];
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
const homePromos = [
  {
    eyebrow: "KỊCH BẢN ĐẦU TIÊN · CASE #001",
    title: "THE CAKE INCIDENT",
    description: "Chiếc bánh kem 350.000 đồng biến mất khỏi phòng nghỉ. Lần theo camera, vật chứng và những lời khai không khớp.",
    action: "BẮT ĐẦU ĐIỀU TRA",
    kind: "cake",
  },
  {
    eyebrow: "CHƠI THỬ · CÓ HƯỚNG DẪN",
    title: "HỒ SƠ TÂN BINH",
    description: "Làm quen với cách khám nghiệm hiện trường, thu thập vật chứng và nối các manh mối trước khi nhận vụ án chính.",
    action: "VÀO PHÒNG HUẤN LUYỆN",
    kind: "training",
  },
];
const evidenceArtwork: Record<string, string> = {
  K01: "/assets/pixel/evidence/K01-empty-cake-box.png",
  K02: "/assets/pixel/evidence/K02-cream-fork.png",
  K03: "/assets/pixel/evidence/K03-department-note.png",
  K04: "/assets/pixel/evidence/K04-greeting-card.png",
  K05: "/assets/pixel/evidence/K05-cctv-stills.png",
  K06: "/assets/pixel/evidence/K06-interview-and-lunchbox.png",
};
const portraitArtwork: Record<string, { still: string; talking: string }> = {
  "thu-ha": { still: "/assets/pixel/characters/thu-ha-marketing.png", talking: "/assets/pixel/characters/talking/thu-ha-talking.png" },
  "minh-anh": { still: "/assets/pixel/characters/minh-anh-it.png", talking: "/assets/pixel/characters/talking/minh-anh-talking.png" },
  "quoc-bao": { still: "/assets/pixel/characters/quoc-bao-neutral.png", talking: "/assets/pixel/characters/talking/quoc-bao-talking.png" },
  tuan: { still: "/assets/pixel/characters/tuan-cctv.png", talking: "/assets/pixel/characters/talking/tuan-talking.png" },
  thanh: { still: "/assets/pixel/characters/thanh-maintenance.png", talking: "/assets/pixel/characters/talking/thanh-talking.png" },
};
const cctvArtwork: Record<string, string> = {
  "10:45": "/assets/pixel/characters/cctv/thu-ha-10-45.png",
  "11:05": "/assets/pixel/characters/cctv/minh-anh-11-05.png",
  "11:20": "/assets/pixel/characters/cctv/quoc-bao-11-20.png",
  "11:42": "/assets/pixel/characters/cctv/quoc-bao-11-42.png",
};
const storyIntro = "Thứ Hai, 12 giờ trưa. Một ngày làm việc bình thường tại Công ty Mất Gì Cũng Tìm — cho đến khi chiếc bánh kem 350.000 VNĐ bạn cất trong tủ lạnh biến mất. Camera phòng bếp ngừng hoạt động. Không ai nhận đã nhìn thấy gì, và chẳng ai chịu nhận đã ăn bánh. Bạn là nhân viên An ninh mạng của Phòng Điều tra nội bộ. Đây có thể không phải một cuộc tấn công mạng, nhưng chắc chắn là một vụ án cần điều tra.";
const kitchenObjects = [
  { id: "K01", name: "TỦ LẠNH", marker: "K01", clue: "Hộp bánh trống. Nhãn tên bị gấp xuống dưới đáy hộp.", position: "fridge", kind: "green" },
  { id: "K02", name: "NĨA DÍNH KEM", marker: "K02", clue: "Chiếc nĩa dính kem vani và vụn chocolate.", position: "counter", kind: "blue" },
  { id: "K03", name: "KHĂN GIẤY", marker: "K03", clue: "Khăn giấy dính kem, có vẻ ai đó đã lau dọn vội.", position: "bin", kind: "red" },
  { id: "K04", name: "TẤM THIỆP", marker: "K04", clue: "Thiệp chúc mừng công ty có thể khiến người ta tưởng bánh là đồ chung.", position: "noticeboard", kind: "info" },
  { id: "MAP", name: "MẢNH SƠ ĐỒ", marker: "MAP", clue: "Mảnh sơ đồ văn phòng: DEV-07 · MKT-03 · FIN-02. Bản đồ điện tử đã được lưu vào hồ sơ.", position: "map-fragment", kind: "info" },
];
const cameraClips = [
  { time: "10:45", description: "Người áo hồng đi từ hành lang về phía bếp." },
  { time: "11:05", description: "Người áo xanh cầm cốc cà phê đi vào bếp." },
  { time: "11:20", description: "Người áo xanh đậm mang hộp nhựa vào khu bếp." },
];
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
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, interactionVolume * 0.1), startAt + 0.015);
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
  const [g, setG] = useState<GameState>({ ...initialState, screen: initialScreen });
  const [hydrated, setHydrated] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [selected, setSelected] = useState("K01");
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [caseMusic, setCaseMusic] = useState<HTMLAudioElement | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [musicVolume, setMusicVolume] = useState(35);
  const [effectVolume, setEffectVolume] = useState(35);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [homePromoIndex, setHomePromoIndex] = useState(0);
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
  const [storyCharacters, setStoryCharacters] = useState(0);
  const [lockInput, setLockInput] = useState("");
  const [securityRemaining, setSecurityRemaining] = useState(60);
  const [cameraSequence, setCameraSequence] = useState<string[]>([]);
  const [activeDepartment, setActiveDepartment] = useState("");
  const [departmentChoice, setDepartmentChoice] = useState("");
  const [departmentObjects, setDepartmentObjects] = useState<string[]>([]);
  const [sceneToast, setSceneToast] = useState("");
  useEffect(() => {
    let live = true;
    let restored = false;
    (async () => {
      try {
        const raw = localStorage.getItem(STORAGE);
        if (raw) {
          const saved = JSON.parse(raw);
          if ((saved.version === 3 || saved.version === 4) && saved.state) {
            restored = true;
            const migrated = saved.version === 3;
            const restoredState = {
              ...initialState,
              ...saved.state,
              screen: initialScreen,
              timeRemaining: migrated ? initialState.timeRemaining : saved.state.timeRemaining,
            };
            setG(restoredState);
            setSessionId(saved.sessionId || "");
            if (saved.sessionId) {
              const r = await fetch(`${API}/api/session/${saved.sessionId}`);
              if (r.ok) {
                const d = await r.json();
                const remoteState = {
                  ...initialState,
                  ...d.state,
                  screen: initialScreen,
                  timeRemaining: migrated ? initialState.timeRemaining : d.state.timeRemaining,
                };
                if (live) setG(remoteState);
                if (migrated) {
                  await fetch(`${API}/api/session/${saved.sessionId}`, {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ state: remoteState }),
                  });
                }
              }
            }
          }
        }
      } catch {
      } finally {
        if (!restored && live) setG({ ...initialState, screen: initialScreen });
        if (live) setHydrated(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [initialScreen]);
  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("dwd-case-001-settings") || "{}");
      if (Number.isFinite(saved.musicVolume)) setMusicVolume(Math.max(0, Math.min(100, saved.musicVolume)));
      if (Number.isFinite(saved.effectVolume)) setEffectVolume(Math.max(0, Math.min(100, saved.effectVolume)));
    } catch { /* Ignore invalid local preferences. */ }
  }, []);
  useEffect(() => {
    interactionVolume = effectVolume / 100;
    localStorage.setItem("dwd-case-001-settings", JSON.stringify({ language: "vi", musicVolume, effectVolume }));
    if (caseMusic) caseMusic.volume = musicVolume / 100;
  }, [musicVolume, effectVolume, caseMusic]);
  useEffect(() => {
    document.body.dataset.gameTheme = g.screen === "home" ? "legacy" : "cute";
  }, [g.screen]);
  useEffect(() => {
    document.documentElement.lang = "vi";
  }, []);
  useEffect(() => {
    if (g.screen !== "home" || homePromos.length < 2) return;
    const timer = window.setInterval(() => setHomePromoIndex((index) => (index + 1) % homePromos.length), 6500);
    return () => window.clearInterval(timer);
  }, [g.screen]);
  useEffect(() => {
    const restoreMotionPreference = () => setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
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
    const music = new Audio(g.screen === "home" ? "/audio/home.mp3" : "/audio/kichban-1.mp3");
    music.loop = true;
    music.volume = musicVolume / 100;
    setCaseMusic(music);
    if (musicVolume > 0) void music.play().catch(() => {});
    return () => {
      music.pause();
      music.src = "";
    };
  }, [g.screen === "home", g.screen === "report"]);
  useEffect(() => {
    if (!caseMusic) return;
    caseMusic.volume = musicVolume / 100;
    if (musicVolume > 0) void caseMusic.play().catch(() => {});
    else caseMusic.pause();
  }, [musicVolume, caseMusic, g.screen]);
  useEffect(() => {
    if (hydrated)
      localStorage.setItem(
        STORAGE,
        JSON.stringify({ version: 4, sessionId, state: g }),
      );
  }, [g, hydrated, sessionId]);
  useEffect(() => {
    if (!hydrated || g.investigationStarted || g.screen === "home" || g.screen === "story" || g.screen === "report") return;
    setG((current) => ({ ...current, screen: "story" }));
  }, [g.screen, g.investigationStarted, hydrated]);
  useEffect(() => {
    if (!hydrated || pathname === screenPaths[g.screen]) return;
    router.push(screenPaths[g.screen], { scroll: false });
  }, [g.screen, hydrated, pathname, router]);
  const ensureSession = async () => {
    if (sessionId) return sessionId;
    const r = await fetch(`${API}/api/session`, { method: "POST" });
    if (!r.ok) throw new Error("Không tạo được phiên điều tra.");
    const d = await r.json();
    setSessionId(d.id);
    const nextState = { ...initialState, ...d.state, screen: g.screen, investigationStarted: g.investigationStarted, timeRemaining: g.timeRemaining };
    setG(nextState);
    await fetch(`${API}/api/session/${d.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ state: nextState }) });
    return d.id;
  };
  const api = async (path: string, body?: unknown) => {
    const id = await ensureSession();
    const r = await fetch(`${API}/api/session/${id}/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "API error");
    if (d.state) setG((current) => ({ ...initialState, ...d.state, investigationStarted: current.investigationStarted, timeRemaining: current.timeRemaining }));
    return d;
  };
  useEffect(() => {
    if (!g.investigationStarted || g.screen === "report" || g.timeRemaining <= 0 || g.reportSubmitted)
      return;
    const t = window.setInterval(() => setNow((v) => v + 1), 1000);
    return () => window.clearInterval(t);
  }, [g.screen, g.investigationStarted, g.timeRemaining > 0, g.reportSubmitted]);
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
    const timer = window.setInterval(() => {
      setSecurityRemaining((remaining) => {
        if (remaining <= 1) {
          setCameraSequence([]);
          setSceneToast("Tuấn sắp quay lại. Thử sắp xếp lại nhật ký, tiến trình điều tra vẫn được giữ.");
          return 60;
        }
        return remaining - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [g.screen, g.cctvPuzzleSolved]);
  useEffect(() => {
    if (!now) return;
    setG((cur) => {
      if (cur.timeRemaining <= 0 || cur.reportSubmitted) return cur;
      const timeRemaining = cur.timeRemaining - 1;
      return timeRemaining === 0
        ? { ...cur, timeRemaining, investigationStarted: false, ending: "unsolved", reportSubmitted: true, screen: "report" }
        : { ...cur, timeRemaining };
    });
  }, [now]);
  const mutate = (patch: Partial<GameState>) =>
    setG((cur) => ({ ...cur, ...patch }));
  const penalizeTime = (seconds: number, reason: string) => {
    setG((current) => {
      const timeRemaining = Math.max(0, current.timeRemaining - seconds);
      if (timeRemaining === 0 && current.investigationStarted) {
        return { ...current, timeRemaining, investigationStarted: false, ending: "unsolved", reportSubmitted: true, screen: "report" };
      }
      return { ...current, timeRemaining };
    });
    setSceneToast(`${reason} −${seconds} giây.`);
  };
  const startInvestigation = () => {
    setNow(0);
    setG((current) => ({ ...current, screen: "kitchen", investigationStarted: true, timeRemaining: 1800 }));
    setSelectedKitchenItem("");
    setSelectedKitchenPair("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const chooseDepartmentOption = (value: string, correct: string) => {
    setDepartmentChoice(value);
    if (value !== correct) penalizeTime(25, "Lựa chọn chưa khớp với lời khai");
  };
  const go = (screen: Screen) => {
    if (!g.investigationStarted && g.screen !== "home" && g.screen !== "report" && screen !== "home" && screen !== "story") return;
    const nextState = { ...g, screen };
    setG(nextState);
    if (hydrated) localStorage.setItem(STORAGE, JSON.stringify({ version: 4, sessionId, state: nextState }));
    setChoice(null);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const startMainStory = () => {
    if (openingCase) return;
    setOpeningCase(true);
    window.setTimeout(() => {
    setSessionId("");
    setSelectedKitchenItem("");
    setSelectedKitchenPair("");
    setLockInput("");
    setCameraSequence([]);
    setSecurityRemaining(60);
    setNow(0);
    sessionStorage.setItem("dwd-case-opening", JSON.stringify({ duration: reducedMotion ? 500 : 1800, reducedMotion }));
    setG({ ...initialState, screen: "story" });
    localStorage.setItem(STORAGE, JSON.stringify({ version: 4, sessionId: "", state: { ...initialState, screen: "story" } }));
    window.scrollTo({ top: 0, behavior: "smooth" });
    setOpeningCase(false);
    }, reducedMotion ? 120 : 1150);
  };
  const collectKitchenClue = (id: string) => {
    setG((current) => ({
      ...current,
      kitchenClues: current.kitchenClues.includes(id) ? current.kitchenClues : [...current.kitchenClues, id],
      collected: id.startsWith("K") && !current.collected.includes(id) ? [...current.collected, id] : current.collected,
    }));
    setSceneToast("Đã lưu vào túi chứng cứ.");
    playSoundEffect("success");
  };
  const selectKitchenItem = (id: string) => {
    setSelectedKitchenItem(id);
    const picked = kitchenObjects.find((item) => item.id === id);
    if (!picked || (picked.kind !== "red" && picked.kind !== "blue")) return;
    if (!selectedKitchenPair) {
      setSelectedKitchenPair(id);
      return;
    }
    if (selectedKitchenPair === id) {
      setSelectedKitchenPair("");
      return;
    }
    const prior = kitchenObjects.find((item) => item.id === selectedKitchenPair);
    if (prior && prior.kind !== picked.kind) {
      collectKitchenClue(selectedKitchenPair);
      collectKitchenClue(id);
      setSelectedKitchenPair("");
      setSceneToast("Hai dấu vết đỏ và xanh khớp nhau. Đã ghi nhận cả hai vật chứng.");
    } else {
      setSelectedKitchenPair(id);
      penalizeTime(30, "Hai vật phẩm cùng màu không thể ghép với nhau");
    }
  };
  const enterSecurityRoom = () => {
    if (lockInput !== "0830") {
      penalizeTime(45, "Mã sai. Hãy tìm thời điểm bạn cất bánh vào tủ lạnh");
      return;
    }
    mutate({ doorUnlocked: true, screen: "security" });
    setSecurityRemaining(60);
    setCameraSequence([]);
    setSceneToast("");
  };
  const chooseCameraClip = (time: string) => {
    const next = [...cameraSequence, time];
    const expected = cameraClips[cameraSequence.length]?.time;
    if (time !== expected) {
      setCameraSequence([]);
      penalizeTime(30, "Thứ tự camera sai; thử lại từ đoạn sớm nhất");
      playSoundEffect("tap");
      return;
    }
    setCameraSequence(next);
    setSceneToast(`Đúng thứ tự: ${time}. ${next.length}/3 đoạn đã sắp xếp.`);
    if (next.length === cameraClips.length) {
      setG((current) => ({
        ...current,
        cctvPuzzleSolved: true,
        collected: current.collected.includes("K05") ? current.collected : [...current.collected, "K05"],
      }));
      setSceneToast("PLAYBACK UNLOCKED — nhật ký được khôi phục theo thứ tự.");
      playSoundEffect("success");
    }
  };
  const finishDepartment = (id: string) => {
    const completed = g.completedDepartments.includes(id) ? g.completedDepartments : [...g.completedDepartments, id];
    setG((current) => ({
      ...current,
      completedDepartments: completed,
      collected: completed.length === 3 && !current.collected.includes("K06") ? [...current.collected, "K06"] : current.collected,
    }));
    setSceneToast(completed.length === 3 ? "Đã hoàn tất ba phòng ban. Các lời khai đã được đưa lên bảng chứng cứ." : "Lời khai đã được ghi vào sổ điều tra.");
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
      await fetch(`${API}/api/session/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ state: next }),
      });
      setSceneToast("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSceneToast(error instanceof Error ? error.message : "Không mở được hồ sơ điều tra.");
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
    if (g.usedHints >= 3) {
      setNotice("Đã dùng hết 3 gợi ý trong lượt này.");
      return;
    }
    mutate({ usedHints: g.usedHints + 1, score: Math.max(0, g.score - 2) });
    try {
      if (sessionId)
        await fetch(`${API}/api/session/${sessionId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            state: {
              ...g,
              usedHints: g.usedHints + 1,
              score: Math.max(0, g.score - 2),
            },
          }),
        });
    } catch {}
    setNotice(current.hint);
    window.setTimeout(() => setNotice(""), 5500);
  };
  const completeDragConnection = async (targetId: string) => {
    const connection = links.find((link) =>
      [link.a, link.b].includes(draggedEvidence) && [link.a, link.b].includes(targetId),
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
      setNotice(error instanceof Error ? error.message : "Không lưu được kết nối.");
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
    localStorage.removeItem(STORAGE);
    localStorage.removeItem(LEGACY_STORAGE);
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
  const activePromo = homePromos[homePromoIndex % homePromos.length];
  const startActivePromo = () => activePromo.kind === "training" ? beginTutorial() : startMainStory();
  const requiredConnections = 3;
  const canConclude = g.collected.length >= 3 && g.connections.length >= requiredConnections;
  const activeIndex = steps.indexOf(g.screen);
  const header = (
    <header className="topbar">
      <div className="brand">
        <div className="brand-icon"><Image unoptimized src="/assets/pixel/ui/terminal-badge.png" alt="" width={34} height={34} priority /></div>
        <span>
          DARK WEB <span style={{ color: "var(--cyan)" }}>DETECTIVE</span>
        </span>
        {g.screen !== "home" && <span className="micro" style={{ marginLeft: 6 }}>{company.name}</span>}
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
      {g.screen !== "home" && g.screen !== "report" && g.investigationStarted && (
          <span className={`scenario-clock ${g.timeRemaining <= 180 ? "urgent" : ""}`} aria-label={`Thời gian hoàn thành kịch bản còn ${time}`}>
            CASE #001 <strong>{time}</strong> CÒN LẠI
          </span>
        )}
        <div className="settings-wrap">
          <button className="btn btn-quiet settings-trigger" aria-label="Cài đặt" aria-expanded={settingsOpen} aria-haspopup="dialog" onClick={() => setSettingsOpen((open) => !open)}>
            <span className="settings-gear" aria-hidden="true">⚙</span><span>CÀI ĐẶT</span>
          </button>
          {settingsOpen && <div className="settings-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSettingsOpen(false); }}>
            <section className="settings-popover" role="dialog" aria-modal="true" aria-label="Cài đặt chung">
              <div className="settings-heading"><strong>CÀI ĐẶT</strong><button className="settings-close" onClick={() => setSettingsOpen(false)} aria-label="Đóng cài đặt">×</button></div>
              <div className="settings-field"><span>Ngôn ngữ</span><div className="settings-readonly">Tiếng Việt</div></div>
              <label className="settings-field"><span>Âm lượng nhạc nền<strong>{musicVolume}%</strong></span><input type="range" min="0" max="100" step="1" value={musicVolume} onChange={(event) => { const value = Number(event.target.value); setMusicVolume(value); if (caseMusic) { caseMusic.volume = value / 100; if (value > 0 && g.screen !== "report") void caseMusic.play().catch(() => {}); else caseMusic.pause(); } }} /></label>
              <label className="settings-field"><span>Âm lượng tương tác<strong>{effectVolume}%</strong></span><input type="range" min="0" max="100" step="1" value={effectVolume} onChange={(event) => setEffectVolume(Number(event.target.value))} /></label>
              <section className="graphics-settings" aria-labelledby="graphics-heading">
                <h3 id="graphics-heading">ĐỒ HỌA</h3>
                <div className="graphics-setting-row">
                  <span id="motion-setting-label">Giảm chuyển động</span>
                  <button type="button" className={`toggle-switch ${reducedMotion ? "is-on" : ""}`} role="switch" aria-checked={reducedMotion} aria-labelledby="motion-setting-label" onClick={() => setReducedMotion((value) => { const next = !value; localStorage.setItem("dwd-reduced-motion", String(next)); return next; })}>
                    <span className="toggle-switch-thumb" />
                  </button>
                </div>
              </section>
            </section>
          </div>}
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
  const stepNav = (
    <div className="screen-row">
      {steps.map((screen, i) => (
        <button type="button" className={`screen-chip screen-chip-button ${i === activeIndex ? "current" : ""}`} key={screen} aria-current={i === activeIndex ? "page" : undefined} onClick={() => go(screen)}>
          {String(i + 1).padStart(2, "0")} / {stepNames[i]}
        </button>
      ))}
    </div>
  );
  return (
    <div className={`shell ${g.screen === "home" ? "legacy-theme" : "game-theme"} ${reducedMotion ? "motion-reduced" : ""}`} data-case-active={g.screen !== "home" && g.screen !== "report"} onClickCapture={(event) => {
      if ((event.target as HTMLElement).closest("button")) playSoundEffect();
      if (musicVolume > 0 && caseMusic?.paused && g.screen !== "report") void caseMusic.play().catch(() => {});
    }}>
      {header}
      {g.screen === "home" && (
        <main className="home-page">
          <div className="home-ambient" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          <section className="home-intro">
            <span className="home-kicker">DARK WEB DETECTIVE · HỒ SƠ ĐIỀU TRA TƯƠNG TÁC</span>
            <h1>Nơi lưu trữ<br />những <em>vụ án</em><br />khó tin nhất.</h1>
            <p>Từ một món đồ biến mất đến những bí ẩn đòi hỏi bạn ghép camera, dấu vết và lời khai — mỗi hồ sơ mở ra một cuộc điều tra mới. Quan sát kỹ, kết nối manh mối và tự tìm câu trả lời.</p>
            <a className="btn btn-primary home-browse" href="#case-library">KHÁM PHÁ CÁC HỒ SƠ <ChevronRight size={15} /></a>
            <div className="home-proof"><span>HỒ SƠ TƯƠNG TÁC</span><b>◆</b><span>MANH MỐI CHỜ BẠN</span></div>
          </section>
          <section className={`featured-carousel promo-${activePromo.kind}`} aria-label="Kịch bản nổi bật" aria-roledescription="carousel">
            <div className="promo-topline"><span>✦ HỒ SƠ ĐƯỢC CHỌN</span><span>{String(homePromoIndex + 1).padStart(2, "0")} / {String(homePromos.length).padStart(2, "0")}</span></div>
            <div className={`promo-content ${openingCase ? "case-opening" : ""}`} key={activePromo.kind}>
              <div className="promo-copy">
                <span className="promo-eyebrow">{activePromo.eyebrow}</span>
                <h2>{activePromo.title}</h2>
                <p>{activePromo.description}</p>
                <button className={`btn btn-primary ${openingCase ? "is-opening" : ""}`} onClick={startActivePromo} disabled={openingCase}>{openingCase ? "ĐANG MỞ HỒ SƠ…" : activePromo.action} <ChevronRight size={15} /></button>
              </div>
              <div className="promo-cover" aria-hidden="true">
                <div className="cover-scanline" />
                {activePromo.kind === "cake" ? <Image className="case-cover-image" src="/cases/case-001-cover.png" alt="Thám tử và đồng nghiệp đang điều tra chiếc bánh kem biến mất" fill sizes="(max-width: 850px) 100vw, 40vw" /> : <><span className="cover-stamp">TRAINING</span><div className="cover-training"><i>01</i><i>02</i><i>03</i><i>04</i><i>05</i><i>06</i><i>07</i><i>08</i><i>09</i></div><span className="cover-caption">PHÒNG HUẤN LUYỆN</span></>}
              </div>
            </div>
            <div className="promo-controls">
              <button type="button" aria-label="Hồ sơ trước" onClick={() => setHomePromoIndex((index) => (index - 1 + homePromos.length) % homePromos.length)}>←</button>
              <div>{homePromos.map((promo, index) => <button type="button" key={promo.kind} className={`promo-dot ${index === homePromoIndex ? "active" : ""}`} aria-label={`Hiện ${promo.title}`} aria-current={index === homePromoIndex ? "true" : undefined} onClick={() => setHomePromoIndex(index)} />)}</div>
              <button type="button" aria-label="Hồ sơ tiếp theo" onClick={() => setHomePromoIndex((index) => (index + 1) % homePromos.length)}>→</button>
            </div>
          </section>
          <section className="home-scripts" id="case-library">
            <div className="scripts-heading"><div><span className="home-kicker">THƯ VIỆN ĐIỀU TRA</span><h2>Chọn hồ sơ của bạn</h2></div><span className="scripts-count">{String(cases.length).padStart(2, "0")} HỒ SƠ</span></div>
            <div className="case-library-grid">
              {cases.map((item) => <button type="button" className={`case-tile ${item.status} ${openingCase && item.status === "playable" ? "is-opening" : ""}`} key={item.id} disabled={item.status !== "playable" || openingCase} onClick={startMainStory}>
                <span className="case-tile-top"><span>{item.number}</span><span>{item.status === "playable" ? "● CÓ THỂ CHƠI" : "○ SẮP RA MẮT"}</span></span>
                <div className="case-tile-art" aria-hidden="true">{item.status === "playable" ? <Image src="/cases/case-001-cover.png" alt="" fill sizes="(max-width: 600px) 100vw, 50vw" /> : <span>?</span>}</div>
                <span className="micro">{item.value}</span><h3>{item.title}</h3><p>{item.subtitle}</p>
                <span className="case-status">{item.status === "playable" ? "MỞ HỒ SƠ ↗" : "HỒ SƠ ĐANG NIÊM PHONG"}</span>
              </button>)}
            </div>
          </section>
        </main>
      )}
      {g.screen === "story" && (
        <main className="story-screen">
          <div className="story-laser" />
          <div className="story-file">
            <span className="eyebrow">CASE FILE #001 · CONFIDENTIAL · 12:00 PM</span>
            <h1 className="display">THE CAKE INCIDENT</h1>
            <div className="story-copy" aria-live="polite">{storyIntro.slice(0, storyCharacters)}{storyCharacters < storyIntro.length && <span className="typing-caret">▌</span>}</div>
            <div className="story-footer">
              {storyCharacters < storyIntro.length ? <button className="btn btn-quiet" onClick={() => setStoryCharacters(storyIntro.length)}>BỎ QUA HIỆU ỨNG</button> : <button className="btn btn-primary" onClick={startInvestigation}>BẮT ĐẦU KHÁM NGHIỆM <ArrowRight size={15} /></button>}
              <span className="micro">{company.name} · “{company.slogan}”</span>
            </div>
          </div>
          <div className="story-cake" aria-hidden="true"><Image unoptimized src="/assets/pixel/evidence/cake-intact.png" alt="" width={180} height={150} /></div>
          {stepNav}
        </main>
      )}
      {g.screen === "kitchen" && (
        <main className="scene-layout">
          <div className="page-head scene-heading">
            <div><div className="eyebrow">MISSION 01 / CRIME SCENE</div><h1 className="display">Phòng bếp — tìm dấu vết</h1><p>Click từng khu vực để kiểm tra. Thu thập đủ 5 manh mối trước khi rời hiện trường.</p></div>
            <div className="stat"><strong>{g.kitchenClues.length}/5</strong><small>MANH MỐI</small></div>
          </div>
          <div className="scene-columns">
            <section className="kitchen-stage" aria-label="Phòng bếp có thể tương tác">
              <div className="scene-window"><span>MONDAY · 12:00 PM</span><i /></div>
              <div className="kitchen-neon">BREAK ROOM</div>
              <div className="kitchen-table"><Image unoptimized src="/assets/pixel/evidence/cake-missing.png" alt="Bệ bánh trống còn sót vài vụn bánh" width={112} height={82} /><small>HERE WAS A CAKE</small></div>
              {kitchenObjects.map((object) => (
                <button key={object.id} className={`hotspot hotspot-${object.kind} ${object.position} ${g.kitchenClues.includes(object.id) ? "found" : ""} ${selectedKitchenItem === object.id ? "is-selected" : ""}`} onClick={() => selectKitchenItem(object.id)} aria-label={`Kiểm tra ${object.name}`}>
                  <Image unoptimized className="hotspot-art" src={object.id === "MAP" ? "/assets/pixel/scenes/office-map-fragment.png" : object.id === "K01" ? "/assets/pixel/scenes/refrigerator.png" : object.id === "K02" ? "/assets/pixel/evidence/fork-cream-crumbs.png" : object.id === "K03" ? "/assets/pixel/evidence/trash-bin-tissue.png" : "/assets/pixel/evidence/greeting-card-and-cake-photo.png"} alt="" width={86} height={60} />
                  <span>{object.marker}</span><small>{object.name}{g.kitchenClues.includes(object.id) ? " · ĐÃ GHI" : ""}</small>
                </button>
              ))}
              <div className="scene-character" aria-hidden="true"><Image unoptimized src="/assets/pixel/characters/player/idle.png" alt="" width={106} height={124} /></div>
            </section>
            <aside className="panel quest-panel">
              <span className="eyebrow">NHIỆM VỤ 01</span>
              <h2>Khám nghiệm hiện trường</h2>
              <p>Tìm những điểm bất thường trong bếp. Một số vật thể chỉ là đồ trang trí; hãy xem kỹ trước khi kết luận.</p>
              <div className="progress-track"><span style={{ width: `${g.kitchenClues.length * 20}%` }} /></div>
              <div className="micro">{g.kitchenClues.length}/5 VẬT THỂ ĐÃ KIỂM TRA</div>
              <div className="inventory-mini">
                {kitchenObjects.map((object) => <span key={object.id} className={g.kitchenClues.includes(object.id) ? "collected" : ""}>{object.name} · {g.kitchenClues.includes(object.id) ? "ĐÃ THU" : "CHƯA THU"}</span>)}
              </div>
              {g.kitchenClues.length === 5 && <button className="btn btn-primary wide-button" onClick={() => go("corridor")}>MỞ MẢNH BẢN ĐỒ <ArrowRight size={14} /></button>}
              {sceneToast && <div className="feedback good" role="status">{sceneToast}</div>}
            </aside>
          </div>
          <section className="room-item-tray" aria-label="Vật phẩm trong phòng bếp">
            <div className="room-item-heading"><div><span className="eyebrow">VẬT PHẨM TRONG PHÒNG</span><h2>Chọn một dấu vết</h2></div><div className="item-legend"><span className="item-info">Thông tin</span><span className="item-interactive">Tương tác</span><span className="item-code">Nhập mã</span><span className="item-red">Đỏ ↔ xanh</span></div></div>
            <div className="room-item-list">{kitchenObjects.map((item) => {
              const image = item.id === "MAP" ? "/assets/pixel/scenes/office-map-fragment.png" : item.id === "K01" ? evidenceArtwork.K01 : item.id === "K02" ? evidenceArtwork.K02 : item.id === "K03" ? "/assets/pixel/evidence/trash-bin-tissue.png" : "/assets/pixel/evidence/K04-greeting-card.png";
              return <button key={item.id} type="button" className={`room-item-card item-${item.kind} ${selectedKitchenItem === item.id ? "active" : ""} ${g.kitchenClues.includes(item.id) ? "collected" : ""}`} onClick={() => selectKitchenItem(item.id)} aria-pressed={selectedKitchenItem === item.id}>
                <Image unoptimized src={image} alt="" width={80} height={56} /><span>{item.name}</span><small>{g.kitchenClues.includes(item.id) ? "ĐÃ GHI NHẬN" : selectedKitchenPair === item.id ? "ĐANG CHỌN · TÌM VẬT PHẨM CÒN LẠI" : item.kind === "info" ? "THÔNG TIN" : item.kind === "red" ? "ĐỎ · GHÉP VỚI XANH" : item.kind === "blue" ? "XANH · GHÉP VỚI ĐỎ" : "TƯƠNG TÁC"}</small>
              </button>;
            })}</div>
            {selectedKitchenItem && (() => { const item = kitchenObjects.find((entry) => entry.id === selectedKitchenItem)!; const image = item.id === "MAP" ? "/assets/pixel/scenes/office-map-fragment.png" : item.id === "K01" ? evidenceArtwork.K01 : item.id === "K02" ? evidenceArtwork.K02 : item.id === "K03" ? "/assets/pixel/evidence/trash-bin-tissue.png" : "/assets/pixel/evidence/K04-greeting-card.png"; const found = g.kitchenClues.includes(item.id); return <div className={`selected-room-item item-${item.kind}`}>
              <Image unoptimized className="selected-item-art" src={image} alt="" width={120} height={84} /><div><span className="micro">{item.id === "MAP" ? "BẢN ĐỒ CÔNG TY" : `VẬT PHẨM ${item.id}`}</span><h3>{item.name}</h3><p>{item.clue}</p></div>
              {(item.kind === "green" || item.kind === "info") && <button className={`btn ${item.kind === "info" ? "item-info-action" : "btn-primary"}`} disabled={found} onClick={() => collectKitchenClue(item.id)}>{found ? "ĐÃ GHI NHẬN" : item.kind === "info" ? "LƯU THÔNG TIN" : "MỞ VÀ GHI NHẬN"}</button>}
            </div>; })()}
            {sceneToast && <div className="room-item-feedback" role="status">{sceneToast}</div>}
          </section>
          {stepNav}
        </main>
      )}
      {g.screen === "corridor" && (
        <main className="scene-layout">
          <div className="page-head"><div><div className="eyebrow">MISSION 02 / COMPANY MAP</div><h1 className="display">Mảnh bản đồ công ty</h1><p>Ba mã phòng ban đã được lưu. Mở lối sang phòng bảo vệ bằng mã ghi trên bản đồ.</p></div><div className="stat"><strong>08:30</strong><small>GIỜ CẤT BÁNH</small></div></div>
          <section className="map-room">
            <div className="office-map">
              <Image unoptimized className="office-map-pixel" src="/assets/pixel/scenes/office-floor-plan.png" alt="Sơ đồ pixel các phòng trong văn phòng" fill sizes="(max-width: 800px) 100vw, 60vw" />
              <div className="map-room-label kitchen-map"><span>PHÒNG BẾP</span><small>ĐÃ KHÁM NGHIỆM</small></div>
              <div className="map-path">LỐI ĐI GIỮA HAI KHU</div>
              <div className={`map-room-label security-map ${g.doorUnlocked ? "unlocked" : ""}`}><span>PHÒNG BẢO VỆ</span><small>{g.doorUnlocked ? "CỬA ĐÃ MỞ" : "ĐANG KHÓA"}</small></div>
              <div className="map-departments"><span>MARKETING · MKT-03</span><span>IT · DEV-07</span><span>KẾ TOÁN · FIN-02</span></div>
            </div>
            <div className="lock-panel item-code"><div className="eyebrow">VẬT PHẨM VÀNG · NHẬP MÃ</div><h2>Cửa phòng bảo vệ bị kẹt</h2><p>Ghi chú trên mảnh bản đồ: “Mật mã dự phòng — thời điểm bắt đầu ngày làm việc của chiếc bánh.”</p><div className="lock-clue">GIỜ GHI TRÊN BẢN ĐỒ <strong>08:30</strong></div><label className="micro" htmlFor="door-code">NHẬP MÃ 4 CHỮ SỐ</label><input id="door-code" className="code-input" inputMode="numeric" maxLength={4} value={lockInput} onChange={(event) => setLockInput(event.target.value.replace(/\D/g, ""))} placeholder="_ _ _ _"/><button className="btn btn-primary wide-button" onClick={enterSecurityRoom}>MỞ CỬA PHÒNG BẢO VỆ</button>{sceneToast && <div className="feedback bad" role="status">{sceneToast}</div>}</div>
          </section>
          {stepNav}
        </main>
      )}
      {g.screen === "security" && (
        <main className="scene-layout">
          <div className="page-head"><div><div className="eyebrow">MISSION 03 / CCTV RECOVERY</div><h1 className="display">Phòng bảo vệ</h1><p>Tuấn đã cấp phiên xem lại có ghi nhật ký. Sắp xếp các đoạn CAM-02 từ sớm đến muộn.</p></div><div className="stat timer-stat"><strong>{g.cctvPuzzleSolved ? "READY" : `${String(Math.floor(securityRemaining / 60)).padStart(2, "0")}:${String(securityRemaining % 60).padStart(2, "0")}`}</strong><small>{g.cctvPuzzleSolved ? "PLAYBACK" : "TUẤN QUAY LẠI SAU"}</small></div></div>
          {!g.cctvPuzzleSolved ? <section className="security-console"><Image unoptimized className="cctv-room-art" src="/assets/pixel/scenes/cctv-control-room.png" alt="Phòng camera an ninh" fill sizes="(max-width: 800px) 100vw, 75vw" /><div className="console-top">CCTV LOG RECOVERY <span>CAM-02 / HALLWAY</span></div><p>Click các bản ghi theo thứ tự thời gian từ sớm nhất đến muộn nhất.</p><div className="clip-list">{[...cameraClips].reverse().map((clip) => <button key={clip.time} disabled={cameraSequence.includes(clip.time)} className={`clip-card ${cameraSequence.includes(clip.time) ? "selected" : ""}`} onClick={() => chooseCameraClip(clip.time)}><Image unoptimized className="clip-still" src={cctvArtwork[clip.time]} alt={`Camera ghi hình lúc ${clip.time}`} width={82} height={58} /><span className="clip-time">{clip.time}</span><span>{clip.description}</span></button>)}</div><div className="progress-track"><span style={{ width: `${cameraSequence.length * 33.333}%` }} /></div><div className="micro">{cameraSequence.length}/3 BẢN GHI ĐÃ SẮP XẾP</div>{sceneToast && <div className="feedback good" role="status">{sceneToast}</div>}</section> : <section className="security-console playback-ready"><Image unoptimized className="cctv-room-art" src="/assets/pixel/scenes/cctv-control-room.png" alt="Phòng camera an ninh" fill sizes="(max-width: 800px) 100vw, 75vw" /><div className="playback-stamp">PLAYBACK ĐÃ KHÔI PHỤC</div><h2>Camera hành lang · các đoạn đã khôi phục</h2><div className="footage-grid">{[...cameraClips, { time: "11:42", description: "Người áo xanh đậm quay lại khu vực bếp." }].map((clip) => <article key={clip.time}><Image unoptimized className="footage-still" src={cctvArtwork[clip.time]} alt={`Ảnh camera ${clip.time}`} width={220} height={118} /><span className="clip-time">{clip.time}</span><p>{clip.description}</p></article>)}</div><div className="notice">Camera chỉ ghi hành lang, không ghi bên trong bếp. Đoạn 11:42 xác nhận Quốc Bảo quay lại lần thứ hai.</div><button className="btn btn-primary" onClick={() => go("departments")}>MỞ BẢN ĐỒ PHÒNG BAN</button></section>}
          {stepNav}
        </main>
      )}
      {g.screen === "departments" && (
        <main className="scene-layout">
          <div className="page-head"><div><div className="eyebrow">MISSION 04 / DEPARTMENT INVESTIGATION</div><h1 className="display">Ba phòng ban, ba lời khai</h1><p>Tự chọn thứ tự khám phá. Hoàn thành thử thách nhỏ ở mỗi phòng để mở bảng chứng cứ.</p></div><div className="stat"><strong>{g.completedDepartments.length}/3</strong><small>PHÒNG ĐÃ ĐIỀU TRA</small></div></div>
          {!activeDepartment ? <div className="department-grid">{[
            { id: "marketing", title: "MARKETING", code: "MKT-03", person: "Thu Hà", marker: "MKT", desc: "Phóng to ảnh gốc của chiếc bánh.", scene: "/assets/pixel/scenes/marketing-office.png" },
            { id: "it", title: "PHÒNG IT", code: "DEV-07", person: "Minh Anh", marker: "IT", desc: "Khôi phục thứ tự lịch hoạt động.", scene: "/assets/pixel/scenes/it-office.png" },
            { id: "finance", title: "TÀI CHÍNH – KẾ TOÁN", code: "FIN-02", person: "Quốc Bảo", marker: "FIN", desc: "Tìm các vật dụng liên quan đến dấu vết kem.", scene: "/assets/pixel/scenes/finance-office.png" },
          ].map((department) => <button key={department.id} className={`department-card ${g.completedDepartments.includes(department.id) ? "complete" : ""}`} onClick={() => { setActiveDepartment(department.id); setDepartmentChoice(""); setDepartmentObjects([]); }}><Image unoptimized className="department-art" src={department.scene} alt="" fill sizes="(max-width: 800px) 100vw, 33vw" /><span className="dept-icon">{department.marker}</span><span className="micro">{department.code}</span><h2>{department.title}</h2><p>{department.desc}</p><strong>{g.completedDepartments.includes(department.id) ? "HOÀN THÀNH" : `PHỎNG VẤN ${department.person.toUpperCase()}`}</strong></button>)}</div> : <section className="department-interview"><button className="btn btn-quiet" onClick={() => { setActiveDepartment(""); setSceneToast(""); }}>VỀ DANH SÁCH PHÒNG BAN</button>
            <Image unoptimized className="interview-speaker" src={activeDepartment === "marketing" ? portraitArtwork["thu-ha"].talking : activeDepartment === "it" ? portraitArtwork["minh-anh"].talking : portraitArtwork["quoc-bao"].talking} alt={`Nhân viên ${activeDepartment === "marketing" ? "Thu Hà" : activeDepartment === "it" ? "Minh Anh" : "Quốc Bảo"} đang trả lời`} width={220} height={220} />
            {activeDepartment === "marketing" && <><div className="eyebrow">MKT-03 / THU HÀ</div><h2>“Tôi chụp ảnh chiếc bánh lúc 10:45. Khi tôi rời đi, bánh vẫn còn nguyên!”</h2><p>Chọn ảnh gốc có thể xác nhận lời khai.</p><div className="answer-cards">{[{v:"10:45",t:"Ảnh 1 · bánh còn nguyên"},{v:"12:05",t:"Ảnh 2 · bàn bếp trống"},{v:"unknown",t:"Ảnh 3 · không rõ thời gian"}].map(a=><button key={a.v} className={`option ${departmentChoice===a.v?"chosen":""}`} onClick={()=>chooseDepartmentOption(a.v,"10:45")}>{a.t}</button>)}</div>{departmentChoice && <div className={`feedback ${departmentChoice==="10:45"?"good":"bad"}`}>{departmentChoice==="10:45"?"Đúng. Ảnh lúc 10:45 cho thấy bánh vẫn nguyên và thiệp chúc mừng trên hộp.":"Hãy chọn ảnh có thời gian xác nhận bánh còn nguyên."}</div>}{departmentChoice==="10:45"&&<button className="btn btn-primary" onClick={()=>finishDepartment("marketing")}>GHI NHẬN LỜI KHAI</button>}</>}
            {activeDepartment === "it" && <><div className="eyebrow">DEV-07 / MINH ANH</div><h2>“Lúc 11:05 tôi xuống pha cà phê. Bánh vẫn còn trong tủ lạnh.”</h2><p>Chọn chuỗi hoạt động theo đúng thứ tự.</p><div className="answer-cards">{[{v:"right",t:"11:05 lấy cà phê, sau đó 11:09 về bàn, rồi 11:15 vào họp"},{v:"wrong",t:"11:15 vào họp, sau đó 11:05 lấy cà phê, rồi 11:09 về bàn"}].map(a=><button key={a.v} className={`option ${departmentChoice===a.v?"chosen":""}`} onClick={()=>chooseDepartmentOption(a.v,"right")}>{a.t}</button>)}</div>{departmentChoice && <div className={`feedback ${departmentChoice==="right"?"good":"bad"}`}>{departmentChoice==="right"?"Đúng. Minh Anh xác nhận bánh vẫn còn lúc 11:05, thu hẹp khoảng thời gian vụ việc.":"Thứ tự thời gian chưa hợp lý. Hãy sắp xếp lại."}</div>}{departmentChoice==="right"&&<button className="btn btn-primary" onClick={()=>finishDepartment("it")}>GHI NHẬN LỜI KHAI</button>}</>}
            {activeDepartment === "finance" && <><div className="eyebrow">FIN-02 / QUỐC BẢO</div><h2>“Tôi chỉ đi ngang qua bếp một lần. Hộp nhựa này chỉ là hộp cơm thôi!”</h2><p>Kiểm tra ba vật thể quanh bàn làm việc.</p><div className="object-search">{[{id:"box",t:"HỘP NHỰA",src:"/assets/pixel/evidence/plastic-lunchbox-crumbs.png"},{id:"tissue",t:"KHĂN GIẤY",src:"/assets/pixel/evidence/trash-bin-tissue.png"},{id:"receipt",t:"HÓA ĐƠN",src:"/assets/pixel/evidence/receipt-and-lunchbox.png"}].map(item=><button key={item.id} className={`search-object ${departmentObjects.includes(item.id)?"found":""}`} onClick={()=>setDepartmentObjects((current)=>current.includes(item.id)?current:[...current,item.id])}><Image unoptimized src={item.src} alt="" width={100} height={70} />{item.t} · {departmentObjects.includes(item.id)?"ĐÃ KIỂM TRA":"KIỂM TRA"}</button>)}</div>{departmentObjects.length===3&&<><div className="feedback good">Hộp nhựa và khăn giấy có vết kem/vụn chocolate. Nhật ký camera ghi Quốc Bảo lúc 11:20 và 11:42 — hai lần, không phải một.</div><button className="btn btn-primary" onClick={()=>finishDepartment("finance")}>GHI NHẬN MÂU THUẪN</button></>}</>}
          </section>}
          {g.completedDepartments.length===3 && <div className="department-finish"><div className="notice">Ba lời khai đã được lưu. Mở bảng chứng cứ để tìm lời nói dối của Quốc Bảo.</div><button className="btn btn-primary" onClick={() => void startAnalysis()}>MỞ BẢNG CHỨNG CỨ <ArrowRight size={14} /></button></div>}
          {sceneToast && <div className="feedback good" role="status">{sceneToast}</div>}
          {stepNav}
        </main>
      )}
      {g.screen === "case" && (
        <main className="case-layout">
          <div className="page-head">
            <div>
              <div className="eyebrow">CASE FILE / CLASSIFIED</div>
              <h1 className="display">THE CAKE INCIDENT</h1>
              <p>{activeCase.number} — chiếc bánh kem 350.000 VNĐ biến mất khỏi tủ lạnh.</p>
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
              <h2 className="panel-title">PHÒNG ĐIỀU TRA NỘI BỘ · AN NINH MẠNG</h2>
              <p className="case-copy"><strong>{company.name}</strong> — “{company.slogan}”</p>
              <p className="case-copy">
                Bạn mang một chiếc bánh kem trị giá 350.000 VNĐ đến công ty để ăn mừng. Bạn cất bánh trong tủ lạnh khu vực nghỉ trưa, trên hộp có ghi tên mình.
              </p>
              <p className="case-copy">
                Đến giờ nghỉ, bánh đã biến mất. Hộp rỗng, chiếc nĩa dính kem và mẩu giấy ghi ba mã phòng ban vẫn còn đó. Camera trong bếp bị hỏng.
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
                Tuấn đang trực phòng camera. Theo quy trình, bạn cần nhờ anh hỗ trợ xem bản ghi. Toàn bộ dữ liệu trong vụ án đều là hư cấu.
              </div>
            </section>
            <section className="panel panel-pad">
              <h2 className="panel-title">NHỮNG NGƯỜI LIÊN QUAN</h2>
              <div className="people">
                {suspects.slice(0, 3).map((s) => (
                  <button className="person person-button" key={s.id} onClick={() => setCaseSuspect(s.id)} aria-expanded={caseSuspect === s.id}>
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
              {caseSuspect && <div className="notice">{suspects.find((suspect) => suspect.id === caseSuspect)?.desc}</div>}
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
              onClick={async () => {
                try {
                  await ensureSession();
                  mutate({ screen: "investigation", timeRemaining: g.timeRemaining || 1800 });
                  setNow(0);
                } catch (e) {
                  setNotice(
                    e instanceof Error ? e.message : "API chưa sẵn sàng.",
                  );
                }
              }}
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
                <strong>{time}</strong>
                <small>
                  <Clock3
                    size={10}
                    style={{ verticalAlign: "middle", marginRight: 4 }}
                  />
                  CÒN LẠI
                </small>
              </div>
              <div className="stat">
                <strong>{g.score.toString().padStart(3, "0")}</strong>
                <small>ĐIỂM</small>
              </div>
            </div>
          </div>
          <div className="game-grid">
            <aside className="panel side-panel evidence-list">
              <div className="micro" style={{ marginBottom: 12 }}>
                EVIDENCE / {g.collected.length} OF 6
              </div>
              <div className="tabs-wrap">
                {evidence.map((e) => (
                  <button
                    key={e.id}
                    className={`evidence-tab ${e.id === selected ? "active" : ""} ${g.collected.includes(e.id) ? "selected" : ""}`}
                    onClick={() => {
                      setSelected(e.id);
                      setChoice(null);
                      setFeedback(null);
                    }}
                  >
                    <Image unoptimized className="evidence-tab-art" src={evidenceArtwork[e.id]} alt="" width={64} height={48} />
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
            <section className="panel detail">
              <div className="eyebrow">
                {current.code} / {current.category}
              </div>
              <h2
                className="display"
                style={{ fontSize: 23, margin: "8px 0 4px" }}
              >
                {current.title}
              </h2>
              <p className="case-copy" style={{ fontSize: 11, marginTop: 0 }}>
                {current.summary}
              </p>
              <Image unoptimized className="evidence-detail-art" src={evidenceArtwork[current.id]} alt={`Minh họa vật chứng ${current.id}`} width={360} height={210} />
              <div className="detail-content">{current.content}</div>
              <div className="micro" style={{ marginBottom: 9 }}>
                ANALYSIS PROMPT
              </div>
              <p className="prompt">{current.question}</p>
              {current.options.map((o, i) => (
                <button
                  key={i}
                  disabled={feedback !== null}
                  className={`option ${choice === i ? "chosen" : ""}`}
                  onClick={() => setChoice(i)}
                >
                  <span className="option-key">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {o}
                </button>
              ))}
              {feedback && (
                <div
                  className={`feedback ${feedback === `right` ? "good" : "bad"}`}
                >
                  <strong>
                    {feedback === "right" ? "PHÂN TÍCH ĐÚNG" : "CHƯA CHÍNH XÁC"}
                  </strong>
                  <br />
                  {current.explanation}
                </div>
              )}
              <div className="row-actions">
                <button
                  className="btn btn-primary"
                  disabled={choice === null || feedback !== null}
                  onClick={submitAnswer}
                >
                  {feedback ? "ĐÃ GHI NHẬN" : "GỬI PHÂN TÍCH"}{" "}
                  <ArrowRight
                    size={13}
                    style={{ verticalAlign: "middle", marginLeft: 6 }}
                  />
                </button>
                <button className="btn btn-quiet" onClick={useHint}>
                  <Eye
                    size={13}
                    style={{ verticalAlign: "middle", marginRight: 6 }}
                  />
                  GỢI Ý ({g.usedHints}/3)
                </button>
              </div>
              {notice && <div className="feedback bad">{notice}</div>}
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
              <div className="notice" style={{ marginTop: 14 }}>
                Gợi ý trừ 2 điểm. Tối đa 3 lần cho mỗi lượt.
              </div>
              <button
                className="btn"
                style={{ width: "100%", marginTop: 13 }}
                onClick={() => go("board")}
              >
                MỞ BẢNG MANH MỐI{" "}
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
              <p>Kéo một thẻ bằng chứng lên thẻ khác để kiểm tra mối liên hệ. Có thể dùng danh sách quan hệ bên cạnh.</p>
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
                    <article className={`board-card ${draggedEvidence ? "drop-target" : ""}`} key={e.id} draggable onDragStart={() => setDraggedEvidence(e.id)} onDragEnd={() => setDraggedEvidence("")} onDragOver={(event) => event.preventDefault()} onDrop={() => void completeDragConnection(e.id)}>
                      <Image unoptimized className="board-card-art" src={evidenceArtwork[e.id]} alt="" width={210} height={112} />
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
                Chọn một quan hệ rồi nhấn đúp để ghi nhận; hoặc kéo thả hai thẻ. Chỉ quan hệ đúng được 5 điểm.
              </div>
              {selectedConnection && <button className="btn" disabled={g.connections.includes(selectedConnection)} onClick={async () => { try { await api("connection", { connectionId: selectedConnection }); setNotice("Kết nối đã được ghi nhận."); } catch (error) { setNotice(error instanceof Error ? error.message : "Không lưu được kết nối."); } }}>XÁC NHẬN QUAN HỆ</button>}
              {notice && <div className="feedback good" role="status">{notice}</div>}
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
              {!canConclude && <p className="notice" role="status">Cần thu thập ít nhất 3 bằng chứng và xác nhận 3 kết nối để mở kết luận. Hiện có {g.collected.length} bằng chứng, {g.connections.length} kết nối.</p>}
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
                <strong>{time}</strong>
                <small>THỜI GIAN CÒN</small>
              </div>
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
                  onClick={() => { mutate({ suspect: s.id }); setSelectedSuspect(s.id); }}
                >
                  <div className="suspect-symbol">
                    <Image unoptimized src={portraitArtwork[s.id].still} alt={`Chân dung ${s.name}`} width={124} height={116} />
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
                  <option value="contradictions">Camera, hộp nhựa và ảnh chiếc bánh</option>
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
        <main className="report-layout">
          <section className="ending">
            <div className="eyebrow">{company.name} / CASE #001</div>
            <div className="ending-mark">
              <Image unoptimized className="ending-pixel-icon" src={g.ending === "perfect" ? "/assets/pixel/ui/verified-shield.png" : g.ending === "wrong" ? "/assets/pixel/ui/alert-shield.png" : g.ending === "unsolved" ? "/assets/pixel/ui/clock.png" : "/assets/pixel/ui/searchable-case-file.png"} alt="" width={56} height={56} />
              {g.ending === "perfect" ? "KẾT LUẬN ĐÚNG" : g.ending === "wrong" ? "KẾT LUẬN SAI" : g.ending === "unsolved" ? "HẾT THỜI GIAN" : "THIẾU BẰNG CHỨNG"}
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
                  : g.ending === "unsolved"
                    ? "THẤT BẠI — ca làm buổi trưa đã kết thúc trước khi bạn tìm ra người lấy bánh. Hồ sơ này không lưu tiến độ; hãy bắt đầu lại từ đầu vào ca làm buổi chiều."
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
              {selectedSuspect && <div className="notice" role="status">{suspects.find((suspect) => suspect.id === selectedSuspect)?.desc}</div>}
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
            Quốc Bảo xuống bếp lúc 11:20 và ăn một miếng bánh. Anh tưởng chiếc bánh là đồ ăn chung vì trên hộp có thiệp chúc mừng công ty. Sau đó anh nhìn thấy tên chủ bánh ở mặt dưới hộp, nhưng sợ bị mắng nên mang phần còn lại đi. Camera ghi anh quay lại lúc 11:42; hộp nhựa ở bàn làm việc có vết kem và vụn bánh trùng với hiện trường. Khi bị đối chất bằng camera, hộp nhựa và ảnh Thu Hà đăng lên nhóm công ty, Quốc Bảo thừa nhận và đồng ý bồi thường 350.000 VNĐ.
            <h2 style={{ marginTop: 20 }}>KẾT QUẢ ĐIỀU TRA</h2>
            <ul style={{ paddingLeft: 18, margin: 0 }}>
              <li>
                Đọc toàn bộ nhãn và hỏi chủ sở hữu trước khi dùng đồ trong tủ lạnh chung.
              </li>
              <li>Nếu lỡ lấy nhầm đồ ăn, hãy nói thật và chủ động bồi thường.</li>
              <li>
                Camera hành lang chỉ cho biết ai đi qua; hãy ghép nhiều bằng chứng trước khi kết luận.
              </li>
            </ul>
          </section>
          <div className="case-footer">
            <span className="micro">
              TIẾN TRÌNH ĐƯỢC LƯU TRÊN THIẾT BỊ NÀY.
            </span>
            <button className="btn btn-primary" onClick={g.ending === "unsolved" ? startMainStory : reset}>
              {g.ending === "unsolved" ? "BẮT ĐẦU LẠI TỪ ĐẦU · CA CHIỀU" : "CHƠI LẠI"}
            </button>
            <button className="btn btn-quiet" onClick={reset}>VỀ TRANG CHỦ</button>
          </div>
        </main>
      )}
      {showTutorial && (
        <div className="tutorial-backdrop" role="presentation">
          <section className="tutorial-dialog" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
            <div className="tutorial-topline">
              <span className="eyebrow">DWD TRAINING SIMULATION</span>
              <button className="btn btn-quiet" onClick={closeTutorial}>BỎ QUA</button>
            </div>
            <div className="tutorial-progress" aria-label={`Bước ${tutorialStep + 1} trên 4`}>
              {[0, 1, 2, 3].map((step) => <span key={step} className={step <= tutorialStep ? "filled" : ""} />)}
            </div>
            {tutorialStep === 0 && (
              <div className="tutorial-content tutorial-enter">
                <div className="tutorial-icon">DWD</div>
                <h2 id="tutorial-title" className="display">Chào mừng điều tra viên</h2>
                <p>Trong CASE #001, bạn sẽ kiểm tra hiện trường chiếc bánh bị mất, ghép vật chứng và đối chất nhân viên. Hướng dẫn tương tác này mất khoảng một phút.</p>
                <div className="tutorial-rule-grid">
                  <div><strong>01 / PHÂN TÍCH</strong><span>Đọc dấu vết, chọn cách giải thích phù hợp.</span></div>
                  <div><strong>02 / KẾT NỐI</strong><span>Ghép các bằng chứng có quan hệ với nhau.</span></div>
                  <div><strong>03 / ĐỐI CHẤT</strong><span>So lời khai với camera và vật chứng trước khi buộc tội.</span></div>
                </div>
                <div className="tutorial-actions"><button className="btn btn-primary" onClick={() => setTutorialStep(1)}>BẮT ĐẦU THỬ <ArrowRight size={14} /></button><button className="btn btn-quiet" onClick={closeTutorial}>ĐỂ SAU</button></div>
              </div>
            )}
            {tutorialStep === 1 && (
              <div className="tutorial-content tutorial-enter">
                <div className="eyebrow">BƯỚC 1 / PHÂN TÍCH BẰNG CHỨNG</div>
                <h2 id="tutorial-title" className="display">Tìm mã phòng ban</h2>
                <div className="tutorial-evidence"><span className="micro">K01 / HỘP BÁNH</span><p>Ở mặt dưới hộp có nhãn bị che một phần: FIN-02.</p></div>
                <p className="prompt">Chi tiết nào cần đem đối chiếu tiếp?</p>
                {[
                  "Màu của chiếc nĩa.",
                  "Mã FIN-02 với danh bạ các phòng ban.",
                  "Giờ nghỉ trưa của công ty.",
                ].map((answer, index) => <button key={answer} className={`option ${tutorialChoice === index ? "chosen" : ""}`} onClick={() => { setTutorialChoice(index); if (index === 1) playSoundEffect("success"); }}>{answer}</button>)}
                {tutorialChoice !== null && <div className={`feedback ${tutorialChoice === 1 ? "good" : "bad"}`} role="status">{tutorialChoice === 1 ? "Đúng. FIN-02 dẫn đến phòng Tài chính – Kế toán, nhưng mới là đầu mối chứ chưa phải kết luận." : "Hãy đối chiếu mã in trên hộp với danh bạ phòng ban."}</div>}
                <div className="tutorial-actions"><button className="btn btn-primary" disabled={tutorialChoice !== 1} onClick={() => { setTutorialStep(2); setTutorialChoice(null); }}>TIẾP THEO <ArrowRight size={14} /></button><button className="btn btn-quiet" onClick={() => setTutorialStep(0)}>QUAY LẠI</button></div>
              </div>
            )}
            {tutorialStep === 2 && (
              <div className="tutorial-content tutorial-enter">
                <div className="eyebrow">BƯỚC 2 / NỐI CÁC DẤU VẾT</div>
                <h2 id="tutorial-title" className="display">Nối mã với nghi phạm</h2>
                <p>Chọn thẻ hộp bánh rồi thẻ mã phòng ban để tạo liên kết. Trên bảng thật bạn cũng có thể kéo thẻ này lên thẻ kia.</p>
                <div className="tutorial-board">
                  <button className={`board-card ${tutorialChoice === 0 ? "chosen" : ""}`} onClick={() => { if (tutorialChoice === 1) { setTutorialLinked(true); setTutorialChoice(null); playSoundEffect("success"); } else setTutorialChoice(0); }}><strong>K01 / HỘP BÁNH</strong><p>Nhãn dưới hộp ghi FIN-02</p></button>
                  <span className={`tutorial-link ${tutorialLinked ? "connected" : ""}`}>{tutorialLinked ? "LIÊN KẾT ĐÃ XÁC NHẬN" : "CHỌN HAI THẺ"}</span>
                  <button className={`board-card ${tutorialChoice === 1 ? "chosen" : ""}`} onClick={() => { if (tutorialChoice === 0) { setTutorialLinked(true); setTutorialChoice(null); playSoundEffect("success"); } else setTutorialChoice(1); }}><strong>K03 / MÃ PHÒNG BAN</strong><p>FIN-02 thuộc phòng Kế toán</p></button>
                </div>
                {tutorialLinked && <div className="feedback good" role="status">Đúng rồi. Hộp bánh dẫn tới phòng ban cần điều tra; hãy tìm thêm bằng chứng trước khi buộc tội.</div>}
                <div className="tutorial-actions"><button className="btn btn-primary" disabled={!tutorialLinked} onClick={() => setTutorialStep(3)}>TIẾP THEO <ArrowRight size={14} /></button><button className="btn btn-quiet" onClick={() => { setTutorialStep(1); setTutorialLinked(false); }}>QUAY LẠI</button></div>
              </div>
            )}
            {tutorialStep === 3 && (
              <div className="tutorial-content tutorial-enter">
                <div className="tutorial-icon success-icon">ĐÃ XONG</div>
                <h2 id="tutorial-title" className="display">Sẵn sàng nhận vụ án</h2>
                <p>Tiến trình tự lưu trên thiết bị. Bạn có thể quay lại hồ sơ và bảng manh mối bất cứ lúc nào. Bật nút âm thanh trên thanh đầu trang nếu muốn nghe tín hiệu tương tác.</p>
                <div className="tutorial-actions"><button className="btn btn-primary" onClick={startCaseFromTutorial}>MỞ HỒ SƠ CASE #001 <ArrowRight size={14} /></button><button className="btn btn-quiet" onClick={closeTutorial}>ĐÓNG HƯỚNG DẪN</button></div>
              </div>
            )}
          </section>
        </div>
      )}
      {footer}
    </div>
  );
}
