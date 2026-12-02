import type { Metadata } from "next";
import "./globals.css";
import CaseLoadingOverlay from "./case-loading-overlay";
export const metadata: Metadata = {
  title: "DARK WEB DETECTIVE — Một dấu vết. Một sự thật.",
  description:
    "Trò chơi điều tra an ninh mạng tương tác bằng tiếng Việt. Vụ án và dữ liệu hoàn toàn giả lập.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>
        {children}
        <CaseLoadingOverlay />
      </body>
    </html>
  );
}
