export type Screen =
  | "home"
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
  hint: string;
  explanation: string;
  points: number;
};
export type GameState = {
  screen: Screen;
  score: number;
  timeRemaining: number;
  collected: string[];
  analyzed: string[];
  connections: string[];
  usedHints: number;
  suspect: string;
  method: string;
  account: string;
  ending: string;
  reportSubmitted: boolean;
};
export const initialState: GameState = {
  screen: "home",
  score: 0,
  timeRemaining: 900,
  collected: [],
  analyzed: [],
  connections: [],
  usedHints: 0,
  suspect: "",
  method: "",
  account: "",
  ending: "",
  reportSubmitted: false,
};
export const evidence: Evidence[] = [
  {
    id: "E01",
    code: "MAIL-0810",
    title: "Email xác minh khẩn cấp",
    category: "EMAIL",
    summary: "Sarah nhận yêu cầu xác minh mật khẩu trong 30 phút.",
    content:
      "FROM  it-support@novatech-security.example\nSUBJECT  URGENT — Password Expiration\n\nYour company password will expire in 30 minutes. Please verify your account immediately using the link below.\n\nhttps://login.novatech-security.example/verify\n\nTài khoản nhận: sarah.lee@novatech.example",
    question: "Dấu hiệu nào cho thấy email có thể là phishing?",
    options: [
      "Địa chỉ gửi có vẻ giống bộ phận IT và email có logo công ty",
      "Email gây áp lực thời gian và yêu cầu xác minh qua liên kết không chính thức",
      "Email được gửi trong giờ làm việc",
    ],
    answer: 1,
    hint: "Chú ý ngôn từ khẩn cấp và hành động email thúc giục người nhận thực hiện.",
    explanation:
      "Kẻ lừa đảo thường tạo cảm giác khẩn cấp để nạn nhân bấm liên kết mà không xác minh người gửi.",
    points: 7,
  },
  {
    id: "E02",
    code: "AUTH-0845",
    title: "Lịch sử đăng nhập",
    category: "AUTH LOG",
    summary: "Một phiên đăng nhập dùng tài khoản Sarah từ thiết bị lạ.",
    content:
      "08:45:12  LOGIN SUCCESS\nUSER       sarah.lee\nSOURCE IP  198.51.100.24 (TEST-NET)\nDEVICE     Linux / Chromium — chưa từng thấy\nMFA        Không có thử thách MFA\nLOCATION   Không xác định",
    question: "Điều gì khiến phiên đăng nhập đáng ngờ nhất?",
    options: [
      "Đăng nhập thành công vào buổi sáng",
      "Thiết bị và nguồn truy cập không khớp lịch sử của Sarah",
      "Tên tài khoản có dấu chấm",
    ],
    answer: 1,
    hint: "Đối chiếu thiết bị và nguồn truy cập với hành vi thông thường.",
    explanation:
      "Thông tin xác thực hợp lệ vẫn có thể bị kẻ khác sử dụng. Cần điều tra thiết bị và hoàn cảnh đăng nhập.",
    points: 7,
  },
  {
    id: "E03",
    code: "ACCESS-0910",
    title: "Nhật ký truy cập dữ liệu",
    category: "ACCESS LOG",
    summary: "Tài khoản Sarah mở thư mục khách hàng ngoài hoạt động thường lệ.",
    content:
      "09:10:03  READ /customer-records\nACTOR      sarah.lee\nOBJECTS    2,418 customer records\nSESSION    sess-8841 (đăng nhập lúc 08:45)\nPATTERN    Thao tác này không có trong lịch sử công việc thông thường của Sarah",
    question: "Cách giải thích nào phù hợp nhất với nhật ký?",
    options: [
      "Sarah chắc chắn cố ý đánh cắp dữ liệu",
      "Một tài khoản hợp lệ bị dùng để truy cập dữ liệu bất thường",
      "Hệ thống ghi nhận lỗi vì thư mục có dấu gạch nối",
    ],
    answer: 1,
    hint: "Nhật ký xác định tài khoản đã dùng, không tự chứng minh ai đang ngồi trước thiết bị.",
    explanation:
      "Danh tính tài khoản và danh tính người thực hiện không luôn trùng nhau; hãy kết hợp với các manh mối khác.",
    points: 7,
  },
  {
    id: "E04",
    code: "ATTACH-0810",
    title: "Tệp đính kèm đáng ngờ",
    category: "ATTACHMENT",
    summary: "Email kèm tệp có tên dễ gây nhầm lẫn với tài liệu PDF.",
    content:
      "DISPLAY NAME  Security_Policy_Update.pdf.exe\nTYPE          Windows executable (giả lập)\nSOURCE        Email MAIL-0810\nSTATUS        Tệp mẫu chỉ là dữ liệu văn bản; không có tệp thực thi thật.\n\nChưa có bằng chứng cho thấy tệp được mở hoặc chạy.",
    question: "Kết luận nào được dữ liệu hỗ trợ?",
    options: [
      "Tệp chắc chắn đã cài mã độc lên máy Sarah",
      "Tên tệp có phần mở rộng kép và đáng ngờ, nhưng chưa chứng minh đã chạy",
      "Đây là một tài liệu PDF bình thường",
    ],
    answer: 1,
    hint: "Phân biệt điều dữ liệu cho thấy với điều ta chưa có bằng chứng.",
    explanation:
      "Phần mở rộng kép là dấu hiệu cảnh báo. Không thể khẳng định mã độc đã chạy nếu không có bằng chứng thực thi.",
    points: 6,
  },
  {
    id: "E05",
    code: "CHAT-0822",
    title: "Trao đổi nội bộ",
    category: "CHAT",
    summary: "Daniel cảnh báo Sarah không làm theo yêu cầu trong email.",
    content:
      "08:22 — Sarah: “Tôi vừa nhận email yêu cầu xác minh mật khẩu. Việc này có thật không?”\n08:24 — Daniel: “Công ty không gửi yêu cầu kiểu này. Đừng mở liên kết, hãy báo IT.”\n08:31 — Sarah: “Tôi đã bấm trước khi thấy tin nhắn. Tôi sẽ gọi IT.”",
    question: "Đoạn hội thoại cho biết điều gì?",
    options: [
      "Daniel gửi email phishing cho Sarah",
      "Daniel đã cảnh báo; Sarah nói mình bấm liên kết trước khi nhận cảnh báo",
      "Sarah xác nhận đã tải tệp đính kèm",
    ],
    answer: 1,
    hint: "Đọc thứ tự thời gian trong hội thoại và tách vai trò người cảnh báo khỏi kẻ tấn công.",
    explanation:
      "Daniel chủ động ngăn rủi ro. Sarah là người bị lừa trong kịch bản, không vì thế trở thành thủ phạm.",
    points: 6,
  },
  {
    id: "E06",
    code: "NET-0920",
    title: "Nhật ký truyền dữ liệu",
    category: "NETWORK",
    summary:
      "Phiên liên quan đến tài khoản Sarah gửi dữ liệu ra địa chỉ TEST-NET.",
    content:
      "09:20:44  OUTBOUND TRANSFER\nSESSION    sess-8841\nDESTINATION 203.0.113.77 (TEST-NET)\nVOLUME     186 MB\nLABEL      simulated external host\n\nĐây là nhật ký giả lập; không có kết nối mạng thật.",
    question: "Manh mối này củng cố giả thuyết nào?",
    options: [
      "Đã có dấu hiệu dữ liệu được truyền ra ngoài qua phiên đáng ngờ",
      "Máy chủ bên ngoài chắc chắn thuộc về Daniel",
      "Sarah tự mình thực hiện truyền dữ liệu",
    ],
    answer: 0,
    hint: "Nhật ký cho thấy luồng dữ liệu và phiên liên quan, không xác định chắc chắn con người điều khiển phiên.",
    explanation:
      "Kết hợp với lịch sử đăng nhập và truy cập, đây là dấu hiệu dữ liệu bị lấy ra sau khi tài khoản bị chiếm dụng.",
    points: 7,
  },
];
export const suspects = [
  {
    id: "alex",
    name: "Alex Morgan",
    role: "IT SUPPORT",
    desc: "Hỗ trợ IT, có quyền truy cập một số hệ thống.",
  },
  {
    id: "sarah",
    name: "Sarah Lee",
    role: "HR MANAGER",
    desc: "Người nhận email giả mạo và là nạn nhân bị chiếm tài khoản.",
  },
  {
    id: "daniel",
    name: "Daniel Carter",
    role: "SYSTEM ADMIN",
    desc: "Quản trị viên hệ thống, đã cảnh báo Sarah về email giả.",
  },
  {
    id: "nox",
    name: "N0X",
    role: "EXTERNAL ACTOR",
    desc: "Danh tính bên ngoài được suy ra từ chuỗi dấu vết kỹ thuật số.",
  },
];
export const links = [
  {
    id: "phish-login",
    a: "E01",
    b: "E02",
    label: "E01 → E02: email dẫn trước đăng nhập lạ",
  },
  {
    id: "login-access",
    a: "E02",
    b: "E03",
    label: "E02 → E03: cùng phiên đăng nhập truy cập dữ liệu",
  },
  {
    id: "access-network",
    a: "E03",
    b: "E06",
    label: "E03 → E06: truy cập dữ liệu trước truyền ra ngoài",
  },
  {
    id: "chat-victim",
    a: "E01",
    b: "E05",
    label: "E01 ↔ E05: hội thoại xác nhận Sarah là mục tiêu",
  },
  {
    id: "attachment-email",
    a: "E01",
    b: "E04",
    label: "E01 ↔ E04: tệp đáng ngờ thuộc email",
  },
];
export function deriveEnding(g: GameState) {
  if (g.timeRemaining <= 0 && !g.reportSubmitted) return "unsolved";
  if (g.suspect !== "nox") return "wrong";
  if (g.method !== "phishing" || g.account !== "sarah") return "partial";
  return g.collected.length === 6 && g.connections.length === links.length
    ? "perfect"
    : "partial";
}
