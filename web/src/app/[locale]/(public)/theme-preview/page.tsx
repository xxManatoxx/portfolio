"use client";

import { useState } from "react";

import { useTheme } from "@/hooks/useTheme";
import { type ThemeKey, THEMES } from "@/lib/themes";

import { DesignElementsCatalog } from "./_components/DesignElementsCatalog";
import { MobileDashboard } from "./_components/MobileDashboard";
import { PCDashboard } from "./_components/PCDashboard";

type Viewport = "mobile" | "pc";

export default function ThemePreviewPage() {
  const { themeKey, setThemeKey } = useTheme();
  const [viewport, setViewport] = useState<Viewport>("mobile");

  return (
    <>
      {/* テーマ切り替えバー（固定） */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm px-4 py-2 flex gap-2 flex-wrap items-center">
        {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
          <button
            key={key}
            onClick={() => setThemeKey(key)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              themeKey === key
                ? "bg-emerald-500 text-white"
                : "bg-white/10 text-white/70 hover:bg-white/20"
            }`}
          >
            {THEMES[key].labelKey}
          </button>
        ))}

        {/* ビューポート切り替え */}
        <div className="ml-auto flex gap-1 bg-white/10 rounded-full p-0.5">
          <button
            onClick={() => setViewport("mobile")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              viewport === "mobile"
                ? "bg-blue-500 text-white"
                : "text-white/70 hover:bg-white/10"
            }`}
          >
            スマホ
          </button>
          <button
            onClick={() => setViewport("pc")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              viewport === "pc"
                ? "bg-blue-500 text-white"
                : "text-white/70 hover:bg-white/10"
            }`}
          >
            PC
          </button>
        </div>
      </div>

      <div className="pt-14 pb-8">
        {viewport === "mobile" ? (
          <div className="max-w-sm mx-auto flex flex-col gap-6">
            <section><MobileDashboard /></section>
            <section><DesignElementsCatalog /></section>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto flex flex-col gap-6">
            <section><PCDashboard /></section>
            <section className="px-6"><DesignElementsCatalog /></section>
          </div>
        )}
      </div>
    </>
  );
}
