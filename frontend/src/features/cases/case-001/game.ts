export type Screen =
  | "home"
  | "story"
  | "kitchen"
  | "corridor"
  | "security"
  | "departments"
  | "case"
  | "investigation"
  | "board"
  | "verdict"
  | "report";

export type Evidence = {
  id: string;
  code: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  question: string;
  options: string[];
  answer: number;
  hint?: string;
  explanation: string;
  points: number;
};

export type GameState = {
  screen: Screen;
  score: number;
  timeRemaining: number;
  investigationStarted: boolean;
  collected: string[];
  craftedItems: string[];
  analyzed: string[];
  connections: string[];
  usedHints: number;
  suspect: string;
  method: string;
  account: string;
  ending: string;
  reportSubmitted: boolean;
  kitchenClues: string[];
  doorUnlocked: boolean;
  securityNoteFound: boolean;
  securityTimeRemaining: number;
  securitySnakeScore: number;
  cctvPuzzleSolved: boolean;
  completedDepartments: string[];
};

export type CaseListing = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  value: string;
  status: "playable" | "coming-soon";
};

export const cases: CaseListing[] = [
  {
    id: "cake-001",
    number: "CASE #001",
    title: "THE CAKE INCIDENT",
    subtitle: "Chiếc bánh kem 350.000 VNĐ biến mất khỏi tủ lạnh công ty.",
    value: "350.000 VNĐ",
    status: "playable",
  },
  {
    id: "case-002",
    number: "CASE #002",
    title: "HỒ SƠ ĐANG ĐƯỢC NIÊM PHONG",
    subtitle: "Vụ án tiếp theo đang được Phòng Điều tra nội bộ chuẩn bị.",
    value: "SẮP MỞ",
    status: "coming-soon",
  },
];

export const activeCase = cases[0];

export const company = {
  name: "CÔNG TY TNHH MẤT GÌ CŨNG TÌM",
  department: "Phòng Điều tra nội bộ",
  unit: "Bộ phận An ninh mạng",
  slogan: "Không để thất thoát bất kỳ tài sản nào!",
};

export const initialState: GameState = {
  screen: "home",
  score: 0,
  timeRemaining: 1800,
  investigationStarted: false,
  collected: [],
  craftedItems: [],
  analyzed: [],
  connections: [],
  usedHints: 0,
  suspect: "",
  method: "",
  account: "",
  ending: "",
  reportSubmitted: false,
  kitchenClues: [],
  doorUnlocked: false,
  securityNoteFound: false,
  securityTimeRemaining: 300,
  securitySnakeScore: 0,
  cctvPuzzleSolved: false,
  completedDepartments: [],
};

export const evidence: Evidence[] = [
  {
    id: "K01",
    code: "K01 / CAKE BOX",
    title: "Chiếc hộp bánh trống không",
    category: "HIỆN TRƯỜNG",
    summary: "Hộp bánh 350.000 VNĐ còn trong tủ lạnh, nhưng bánh đã biến mất.",
    content:
      "VỊ TRÍ       Tủ lạnh khu vực nghỉ trưa\nTÌNH TRẠNG   Hộp rỗng, nắp gập lại\nNHÃN MẶT DƯỚI  FIN-02 (bị che một phần)\nGHI CHÚ      Trên nắp có thiệp chúc mừng công ty; tên người mua nằm ở mặt dưới hộp.\n\nCamera trong bếp đang hỏng. Không có hình ảnh nào ghi lại bên trong khu vực này.",
    question: "Chi tiết nào có thể giúp xác định nguồn gốc chiếc hộp?",
    options: [
      "Tấm thiệp khiến mọi người nghĩ đây là bánh chung",
      "Mã FIN-02 bị che một phần ở mặt dưới hộp",
      "Hộp được đặt trong tủ lạnh",
    ],
    answer: 1,
    hint: "Kiểm tra mặt dưới hộp và tìm xem mã phòng ban có xuất hiện ở vật chứng khác không.",
    explanation:
      "Mã FIN-02 trùng với phòng Tài chính – Kế toán. Đây là đầu mối, chưa đủ để kết luận ai lấy bánh.",
    points: 8,
  },
  {
    id: "K02",
    code: "K02 / FORK",
    title: "Chiếc nĩa dính kem",
    category: "VẬT CHỨNG",
    summary: "Một chiếc nĩa có kem vani và vụn bánh chocolate.",
    content:
      "THU ĐƯỢC      Khay tủ lạnh\nDẤU VẾT        Kem vani khô và vụn bánh chocolate\nTÌNH TRẠNG     Không có dấu vân tay đủ rõ để nhận dạng\n\nDấu vết chỉ chứng minh có người đã ăn bánh. Không thể xác định người đó chỉ từ chiếc nĩa.",
    question: "Kết luận nào được vật chứng hỗ trợ?",
    options: [
      "Quốc Bảo chắc chắn đã lấy bánh",
      "Một người đã ăn bánh; cần đối chiếu dấu vết khác trước khi buộc tội",
      "Tuấn lấy bánh vì đang trực camera",
    ],
    answer: 1,
    hint: "Vết kem là dấu vết cần đối chiếu, không phải danh tính của người ăn.",
    explanation:
      "Chiếc nĩa xác nhận có người đã ăn bánh. Cần kết hợp thời gian, lời khai và vật chứng từ các phòng ban.",
    points: 8,
  },
  {
    id: "K03",
    code: "K03 / DEPARTMENT CODES",
    title: "Mẩu giấy ba ký hiệu",
    category: "MÃ PHÒNG BAN",
    summary: "Ba ký hiệu DEV-07, MKT-03 và FIN-02 trên mẩu giấy cạnh tủ lạnh.",
    content:
      "DEV-07 là Development / Công nghệ (IT)\nMKT-03 là Marketing\nFIN-02 là Tài chính – Kế toán\n\nBa mã là các phòng ban cần xác minh. Chúng chưa nói ai trong ba người đã lấy bánh.",
    question: "DEV-07, MKT-03 và FIN-02 cho biết điều gì?",
    options: [
      "Ba phòng ban cần được điều tra; mã chưa đủ để xác định thủ phạm",
      "Nhân viên phòng IT chắc chắn lấy bánh",
      "Đây là ba thời điểm bánh bị lấy",
    ],
    answer: 0,
    hint: "Mỗi mã ứng với một phòng ban. Hãy chờ đối chiếu với danh bạ và camera.",
    explanation:
      "Mã mở ra ba hướng điều tra: IT, Marketing và Tài chính – Kế toán. Chưa nên loại ai chỉ dựa vào mã.",
    points: 8,
  },
  {
    id: "K04",
    code: "K04 / GREETING CARD",
    title: "Tấm thiệp chúc mừng công ty",
    category: "LỜI KHAI",
    summary: "Thiệp trên hộp bánh có thể khiến người khác tưởng bánh được đặt chung.",
    content:
      "THÔNG ĐIỆP     Chúc mừng ngày thành lập công ty!\nVỊ TRÍ          Trên nắp hộp bánh\nCHỦ SỞ HỮU      Tên người mua được ghi ở mặt dưới hộp\n\nThu Hà chụp ảnh chiếc bánh lúc 10:45 và đăng lên nhóm công ty. Trong ảnh thấy tấm thiệp; tên chủ sở hữu ở dưới đáy hộp không hiện rõ.",
    question: "Tấm thiệp giúp giải thích điều gì mà không xóa trách nhiệm?",
    options: [
      "Có thể có người hiểu nhầm bánh là đồ ăn chung, nhưng cần xét cả nhãn tên",
      "Chiếc bánh không có chủ sở hữu",
      "Người đăng ảnh là người đã ăn bánh",
    ],
    answer: 0,
    hint: "Tách khả năng hiểu nhầm ban đầu khỏi quyết định che giấu sau đó.",
    explanation:
      "Tấm thiệp có thể giải thích sự hiểu nhầm, nhưng nhãn tên ở đáy hộp và hành vi sau đó vẫn quan trọng.",
    points: 8,
  },
  {
    id: "K05",
    code: "K05 / CCTV LOG",
    title: "Nhật ký camera hành lang",
    category: "CAMERA",
    summary: "Ba người xuất hiện gần bếp; đối tượng C quay lại lần thứ hai.",
    content:
      "10:45  ĐỐI TƯỢNG A — áo khoác hồng, cầm điện thoại; rời đi sau 3 phút.\n11:05  ĐỐI TƯỢNG B — áo khoác xanh, cầm cà phê; trở lại phòng lúc 11:09.\n11:20  ĐỐI TƯỢNG C — áo sơ mi xanh đậm, mang hộp nhựa; rời bếp lúc 11:27.\n11:42  ĐỐI TƯỢNG C — quay lại khu vực bếp.\n\nDanh bạ: A = Thu Hà (Marketing); B = Minh Anh (IT); C = Quốc Bảo (Kế toán). Camera hành lang không ghi hình bên trong bếp.",
    question: "Chi tiết nào cần được xác minh khi đối chiếu lời khai?",
    options: [
      "Quốc Bảo xuất hiện hai lần, dù nói chỉ đi ngang qua một lần",
      "Minh Anh uống cà phê",
      "Thu Hà cầm điện thoại",
    ],
    answer: 0,
    hint: "Đếm số lần đối tượng C có mặt và so với câu trả lời của Quốc Bảo.",
    explanation:
      "Camera ghi Quốc Bảo ở khu bếp lúc 11:20 và quay lại lúc 11:42. Đây là mâu thuẫn cần dùng khi đối chất.",
    points: 10,
  },
  {
    id: "K06",
    code: "K06 / QUESTIONING NOTES",
    title: "Biên bản phỏng vấn và vật chứng",
    category: "ĐỐI CHẤT",
    summary: "Lời khai Quốc Bảo mâu thuẫn với camera, ảnh và hộp nhựa.",
    content:
      "THU HÀ · MKT-03\nẢnh lúc 10:45 cho thấy hộp bánh vẫn nguyên vẹn. Cô xác nhận đã đăng ảnh lên nhóm công ty.\n\nMINH ANH · DEV-07\nLúc 11:05, bánh vẫn còn trong tủ lạnh. Anh thấy một hộp nhựa trên bàn.\n\nQUỐC BẢO · FIN-02\nKhai chỉ đi ngang qua bếp một lần, không biết về chiếc bánh. Hộp nhựa tại bàn làm việc có kem khô và vụn bánh giống dấu vết ở hiện trường.\n\nCamera ghi Quốc Bảo xuất hiện lúc 11:20 và 11:42. Anh là thành viên nhóm công ty có ảnh chiếc bánh.",
    question: "Bằng chứng nào trực tiếp nhất để phản bác lời khai ‘tôi chỉ đi ngang một lần’?",
    options: [
      "Ảnh Thu Hà đăng lên nhóm công ty",
      "Nhật ký camera ghi Quốc Bảo xuất hiện lúc 11:20 và 11:42",
      "Mẩu giấy có mã DEV-07",
    ],
    answer: 1,
    hint: "Chọn nguồn ghi nhận số lần xuất hiện, rồi kết hợp với hộp có dấu vết bánh.",
    explanation:
      "Camera ghi nhận hai lần quay lại. Hộp nhựa có dấu kem/vụn bánh và ảnh trong nhóm củng cố các mâu thuẫn khác.",
    points: 10,
  },
];

export const suspects = [
  {
    id: "thu-ha",
    name: "Thu Hà",
    role: "MARKETING · MKT-03",
    desc: "Xuống bếp lúc 10:45 để chụp ảnh. Ảnh của cô cho thấy bánh vẫn còn nguyên.",
  },
  {
    id: "minh-anh",
    name: "Minh Anh",
    role: "CÔNG NGHỆ · DEV-07",
    desc: "Xuống pha cà phê lúc 11:05, xác nhận bánh vẫn ở trong tủ lạnh.",
  },
  {
    id: "quoc-bao",
    name: "Quốc Bảo",
    role: "TÀI CHÍNH – KẾ TOÁN · FIN-02",
    desc: "Xuất hiện gần bếp hai lần, mang hộp nhựa và khai chỉ đi ngang một lần.",
  },
  {
    id: "tuan",
    name: "Tuấn",
    role: "NHÂN VIÊN GIÁM SÁT CAMERA",
    desc: "Tuân thủ quy trình phòng camera; không thuộc ba đối tượng trong video.",
  },
];

export const links = [
  { id: "box-code", a: "K01", b: "K03", label: "K01 và K03: FIN-02 trên hộp trùng mã phòng ban" },
  { id: "codes-camera", a: "K03", b: "K05", label: "K03 và K05: mã phòng ban giúp nhận diện ba người trên camera" },
  { id: "photo-still-there", a: "K04", b: "K05", label: "K04 và K05: ảnh lúc 10:45 cho thấy bánh còn nguyên" },
  { id: "camera-timeline", a: "K05", b: "K06", label: "K05 và K06: camera ghi hai lần xuất hiện của Quốc Bảo" },
  { id: "fork-box", a: "K02", b: "K06", label: "K02 và K06: dấu vết ở hộp nhựa khớp hiện trường" },
];

export function deriveEnding(g: GameState) {
  if (g.timeRemaining <= 0 && !g.reportSubmitted) return "unsolved";
  if (g.suspect !== "quoc-bao") return "wrong";
  if (g.method !== "contradictions" || g.account !== "FIN-02") return "partial";
  return g.collected.length === evidence.length && g.connections.length === links.length
    ? "perfect"
    : "partial";
}
