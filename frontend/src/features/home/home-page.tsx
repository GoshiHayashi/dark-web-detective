"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { cases } from "@/features/cases/case-001/game";

const promos = [
  {
    eyebrow: "KỊCH BẢN ĐẦU TIÊN · CASE #001",
    title: "THE CAKE INCIDENT",
    description:
      "Chiếc bánh kem 350.000 đồng biến mất khỏi phòng nghỉ. Lần theo camera, vật chứng và những lời khai không khớp.",
    action: "BẮT ĐẦU ĐIỀU TRA",
    kind: "cake",
  },
  {
    eyebrow: "CHƠI THỬ · CÓ HƯỚNG DẪN",
    title: "HỒ SƠ TÂN BINH",
    description:
      "Làm quen với cách khám nghiệm hiện trường, thu thập vật chứng và nối các manh mối trước khi nhận vụ án chính.",
    action: "VÀO PHÒNG HUẤN LUYỆN",
    kind: "training",
  },
];

export default function HomePage({
  openingCase,
  onStartCase,
  onStartTraining,
}: {
  openingCase: boolean;
  onStartCase: () => void;
  onStartTraining: () => void;
}) {
  const [promoIndex, setPromoIndex] = useState(0);
  const [promoHovered, setPromoHovered] = useState(false);
  const [promoFocused, setPromoFocused] = useState(false);
  const promoPaused = promoHovered || promoFocused;
  useEffect(() => {
    if (promoPaused) return;
    const timer = window.setInterval(
      () => setPromoIndex((index) => (index + 1) % promos.length),
      6500,
    );
    return () => window.clearInterval(timer);
  }, [promoPaused]);

  const activePromo = promos[promoIndex];
  const startPromo = () =>
    activePromo.kind === "training" ? onStartTraining() : onStartCase();

  return (
    <main className="home-page">
      <div className="home-ambient" aria-hidden="true">
        <i /><i /><i /><i /><i />
      </div>
      <section className="home-intro">
        <span className="home-kicker">
          DARK WEB DETECTIVE · HỒ SƠ ĐIỀU TRA TƯƠNG TÁC
        </span>
        <h1>
          Nơi lưu trữ
          <br />
          những <em>vụ án</em>
          <br />
          khó tin nhất.
        </h1>
        <p>
          Từ một món đồ biến mất đến những bí ẩn đòi hỏi bạn ghép camera, dấu
          vết và lời khai — mỗi hồ sơ mở ra một cuộc điều tra mới. Quan sát kỹ,
          kết nối manh mối và tự tìm câu trả lời.
        </p>
        <a className="btn btn-primary home-browse" href="#case-library">
          KHÁM PHÁ CÁC HỒ SƠ <ChevronRight size={15} />
        </a>
        <div className="home-proof">
          <span>HỒ SƠ TƯƠNG TÁC</span>
          <b>◆</b>
          <span>MANH MỐI CHỜ BẠN</span>
        </div>
      </section>
      <section
        className={`featured-carousel promo-${activePromo.kind}`}
        aria-label="Kịch bản nổi bật"
        aria-roledescription="carousel"
        onMouseEnter={() => setPromoHovered(true)}
        onMouseLeave={() => setPromoHovered(false)}
        onFocusCapture={() => setPromoFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setPromoFocused(false);
        }}
      >
        <div className="promo-topline">
          <span>✦ HỒ SƠ ĐƯỢC CHỌN</span>
          <span>
            {String(promoIndex + 1).padStart(2, "0")} / {String(promos.length).padStart(2, "0")}
          </span>
        </div>
        <div
          className={`promo-content ${openingCase ? "case-opening" : ""}`}
          key={activePromo.kind}
        >
          <div className="promo-copy">
            <span className="promo-eyebrow">{activePromo.eyebrow}</span>
            <h2>{activePromo.title}</h2>
            <p>{activePromo.description}</p>
            <button
              className={`btn btn-primary ${openingCase ? "is-opening" : ""}`}
              onClick={startPromo}
              disabled={openingCase}
            >
              {openingCase ? "ĐANG MỞ HỒ SƠ…" : activePromo.action}{" "}
              <ChevronRight size={15} />
            </button>
          </div>
          <div className="promo-cover" aria-hidden="true">
            <div className="cover-scanline" />
            {activePromo.kind === "cake" ? (
              <Image
                className="case-cover-image"
                src="/cases/case-001-cover.png"
                alt="Thám tử và đồng nghiệp đang điều tra chiếc bánh kem biến mất"
                fill
                sizes="(max-width: 850px) 100vw, 40vw"
              />
            ) : (
              <>
                <span className="cover-stamp">TRAINING</span>
                <div className="cover-training">
                  {Array.from({ length: 9 }, (_, index) => <i key={index}>{String(index + 1).padStart(2, "0")}</i>)}
                </div>
                <span className="cover-caption">PHÒNG HUẤN LUYỆN</span>
              </>
            )}
          </div>
        </div>
        <div className="promo-controls">
          <button
            type="button"
            aria-label="Hồ sơ trước"
            onClick={() => setPromoIndex((index) => (index - 1 + promos.length) % promos.length)}
          >
            ←
          </button>
          <div>
            {promos.map((promo, index) => (
              <button
                type="button"
                key={promo.kind}
                className={`promo-dot ${index === promoIndex ? "active" : ""}`}
                aria-label={`Hiện ${promo.title}`}
                aria-current={index === promoIndex ? "true" : undefined}
                onClick={() => setPromoIndex(index)}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Hồ sơ tiếp theo"
            onClick={() => setPromoIndex((index) => (index + 1) % promos.length)}
          >
            →
          </button>
        </div>
      </section>
      <section className="home-scripts" id="case-library">
        <div className="scripts-heading">
          <div>
            <span className="home-kicker">THƯ VIỆN ĐIỀU TRA</span>
            <h2>Chọn hồ sơ của bạn</h2>
          </div>
          <span className="scripts-count">{String(cases.length).padStart(2, "0")} HỒ SƠ</span>
        </div>
        <div className="case-library-grid">
          {cases.map((item) => (
            <button
              type="button"
              className={`case-tile ${item.status} ${openingCase && item.status === "playable" ? "is-opening" : ""}`}
              key={item.id}
              disabled={item.status !== "playable" || openingCase}
              onClick={onStartCase}
            >
              <span className="case-tile-top">
                <span>{item.number}</span>
                <span>{item.status === "playable" ? "● CÓ THỂ CHƠI" : "○ SẮP RA MẮT"}</span>
              </span>
              <div className="case-tile-art" aria-hidden="true">
                {item.status === "playable" ? (
                  <Image src="/cases/case-001-cover.png" alt="" fill sizes="(max-width: 600px) 100vw, 50vw" />
                ) : <span>?</span>}
              </div>
              <span className="micro">{item.value}</span>
              <h3>{item.title}</h3>
              <p>{item.subtitle}</p>
              <span className="case-status">
                {item.status === "playable" ? "MỞ HỒ SƠ ↗" : "HỒ SƠ ĐANG NIÊM PHONG"}
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
