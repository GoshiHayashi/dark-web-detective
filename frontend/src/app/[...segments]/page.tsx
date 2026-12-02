import { notFound } from "next/navigation";
import GamePage from "../game-page";
import type { Screen } from "@/lib/game";

const routes: Record<string, Screen> = {
  home: "home",
  "case-001/story": "story",
  "case-001/kitchen": "kitchen",
  "case-001/map": "corridor",
  "case-001/cctv": "security",
  "case-001/departments": "departments",
  "case-001/file": "case",
  "case-001/investigation": "investigation",
  "case-001/evidence-board": "board",
  "case-001/interrogation": "verdict",
  "case-001/report": "report",
};

export default async function GameRoute({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;
  const screen = routes[segments.join("/")];
  if (!screen) notFound();
  return <GamePage key={screen} initialScreen={screen} />;
}
