import { notFound } from "next/navigation";
import GamePage from "@/features/cases/case-001/game-page";
import type { Screen } from "@/features/cases/case-001/game";

const routes: Record<string, Screen> = {
  story: "story",
  kitchen: "kitchen",
  map: "corridor",
  cctv: "security",
  departments: "departments",
  file: "case",
  investigation: "investigation",
  "evidence-board": "board",
  interrogation: "verdict",
  report: "report",
};

export default async function Case001Route({
  params,
}: {
  params: Promise<{ screen: string }>;
}) {
  const { screen: route } = await params;
  const screen = routes[route];
  if (!screen) notFound();
  return <GamePage key={screen} initialScreen={screen} />;
}
