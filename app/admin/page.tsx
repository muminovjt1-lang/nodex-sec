"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  Plus,
  Trash2,
  Users,
  Award,
  Layers,
  ArrowLeft,
  Key,
  AlertCircle,
  Bell,
  UserPlus,
  CheckCircle,
  RefreshCw
} from "lucide-react";

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<"tasks" | "members" | "announcements">("tasks");

  // State'lar (localStorage bilan ishlaydi)
  const [modules, setModules] = useState<any[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [savedAnnouncement, setSavedAnnouncement] = useState("");

  // Yangi task formasi
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Web Security");
  const [newLevel, setNewLevel] = useState("Beginner");
  const [newPoints, setNewPoints] = useState(100);
  const [newFlag, setNewFlag] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newHint, setNewHint] = useState("");

  // Yangi a'zo formasi
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberBadge, setMemberBadge] = useState("Klub A'zosi");

  // Dastlabki ma'lumotlarni o'qib olish
  useEffect(() => {
    const localMods = localStorage.getItem("nodex_modules");
    if (localMods) {
      setModules(JSON.parse(localMods));
    }
    const localAnn = localStorage.getItem("nodex_announcement");
    if (localAnn) {
      setSavedAnnouncement(localAnn);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === "nodex2026") {
      setIsAuthenticated(true);
      setAuthError("");
    } else {
      setAuthError("Noto'g'ri admin paroli!");
    }
  };

  // 1. Task Qo'shish & Saqlash
  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newFlag) return;

    const newMod = {
      id: `mod-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      level: newLevel,
      points: Number(newPoints),
      flag: newFlag,
      description: newDesc || "Yangi kiberxavfsizlik amaliy topshirig'i.",
      hint: newHint || "Terminal va tahlil vositalaridan foydalaning.",
      activeStudents: 1,
    };

    const updated = [newMod, ...modules];
    setModules(updated);
    localStorage.setItem("nodex_modules", JSON.stringify(updated));

    // Formani tozalash
    setNewTitle("");
    setNewFlag("");
    setNewDesc("");
    setNewHint("");
  };

  // 2. Taskni O'chirish
  const handleDeleteModule = (id: string) => {
    const updated = modules.filter((m) => m.id !== id);
    setModules(updated);
    localStorage.setItem("nodex_modules", JSON.stringify(updated));
  };

  // 3. E'lon Saqlash
  const handleSaveAnnouncement = () => {
    localStorage.setItem("nodex_announcement", announcement);
    setSavedAnnouncement(announcement);
    setAnnouncement("");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#03060d] text-gray-100 font-mono flex items-center justify-center p-6">
        <div className="bg-[#080d1a] border border-emerald-500/30 rounded-2xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(16,185,129,0.15)]">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline mb-6">
            <ArrowLeft className="w-4 h-4" /> Bosh sahifaga qaytish
          </Link>
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-8 h-8 text-emerald-400 animate-pulse" />
            <div>
              <h1 className="text-xl font-extrabold text-white">NODEX CONTROL CENTER</h1>
              <p className="text-xs text-gray-400">Admin parolini kiriting (nodex2026)</p>
            </div>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Key className="w-4 h-4 text-emerald-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Parol..."
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg pl-9 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            {authError && <div className="text-xs text-rose-400 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> {authError}</div>}
            <button type="submit" className="w-full py-3 bg-emerald-500 text-black font-bold text-sm rounded-lg hover:bg-emerald-400 transition-all">
              TIZIMGA KIRISH
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#03060d] text-gray-100 font-mono p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-500/20 pb-6">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-emerald-400" />
            <div>
              <h1 className="text-2xl font-black text-white">SYSTEM ADMIN PANEL</h1>
              <p className="text-xs text-gray-400">Real-time Platform Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black font-bold rounded-lg text-xs transition-all flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> SAHIFAGA QAYTISH
            </Link>
            <button onClick={() => setIsAuthenticated(false)} className="px-4 py-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white font-bold rounded-lg text-xs transition-all">
              CHIQISH
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 border-b border-emerald-500/20 pb-4">
          <button
            onClick={() => setActiveTab("tasks")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeTab === "tasks" ? "bg-emerald-500 text-black" : "bg-[#080d1a] text-gray-400"}`}
          >
            <Layers className="w-4 h-4" /> TASKLAR / MODULLAR
          </button>
          <button
            onClick={() => setActiveTab("announcements")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${activeTab === "announcements" ? "bg-emerald-500 text-black" : "bg-[#080d1a] text-gray-400"}`}
          >
            <Bell className="w-4 h-4" /> TIZIM E'LONLARI
          </button>
        </div>

        {/* TASKS TAB */}
        {activeTab === "tasks" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-[#080d1a] border border-emerald-500/30 rounded-2xl p-6 h-fit space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" /> Yangi Task Yaratish
              </h2>
              <form onSubmit={handleAddModule} className="space-y-3 text-xs">
                <div>
                  <label className="text-gray-400 block mb-1">TASK NOMI</label>
                  <input type="text" placeholder="Title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/20 rounded-lg p-2.5 text-white focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-400 block mb-1">KATEGORIYA</label>
                    <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/20 rounded-lg p-2.5 text-white">
                      <option value="Web Security">Web Security</option>
                      <option value="Reverse Eng">Reverse Eng</option>
                      <option value="Cryptography">Cryptography</option>
                      <option value="Forensics">Forensics</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1">BALL (PTS)</label>
                    <input type="number" value={newPoints} onChange={(e) => setNewPoints(Number(e.target.value))} className="w-full bg-[#03060d] border border-emerald-500/20 rounded-lg p-2.5 text-white" />
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">TO'G'RI FLAG</label>
                  <input type="text" placeholder="NODEX{flag}" value={newFlag} onChange={(e) => setNewFlag(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/20 rounded-lg p-2.5 text-emerald-400 font-mono" />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">TAVSIF (DESCRIPTION)</label>
                  <textarea rows={2} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/20 rounded-lg p-2.5 text-white" />
                </div>
                <button type="submit" className="w-full py-3 bg-emerald-500 text-black font-bold rounded-lg hover:bg-emerald-400 transition-all">
                  BAZAGA SAQLASH
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-[#080d1a] border border-emerald-500/30 rounded-2xl p-6">
              <h2 className="text-base font-bold text-white mb-4">Mavjud Tasklar ({modules.length} ta)</h2>
              <div className="space-y-3">
                {modules.map((m) => (
                  <div key={m.id} className="p-4 bg-[#03060d] border border-emerald-500/10 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-white text-sm">{m.title}</div>
                      <div className="text-gray-400 mt-1">{m.category} • <span className="text-amber-400">{m.points} PTS</span></div>
                      <div className="text-emerald-400 font-mono mt-1">Flag: {m.flag}</div>
                    </div>
                    <button onClick={() => handleDeleteModule(m.id)} className="p-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANNOUNCEMENTS TAB */}
        {activeTab === "announcements" && (
          <div className="bg-[#080d1a] border border-emerald-500/30 rounded-2xl p-6 max-w-2xl space-y-4">
            <h2 className="text-base font-bold text-white">Platforma E'lonlarini Yuborish</h2>
            <textarea
              rows={4}
              placeholder="Asosiy sahifa tepasida ko'rinadigan e'lon matni..."
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="w-full bg-[#03060d] border border-emerald-500/20 rounded-lg p-3 text-xs text-white focus:outline-none"
            />
            <button onClick={handleSaveAnnouncement} className="px-5 py-2.5 bg-emerald-500 text-black font-bold rounded-lg text-xs">
              E'LONNI CHOPOQ QILISH
            </button>
            {savedAnnouncement && (
              <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 mt-4">
                <b>Hozirgi E'lon:</b> {savedAnnouncement}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}