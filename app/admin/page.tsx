"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  Lock,
  Plus,
  Trash2,
  Edit,
  Save,
  UserPlus,
  Users,
  ArrowLeft,
  Megaphone,
  Layers,
  Key,
  LogOut,
  X,
  FileText,
  AlertTriangle,
  Eye,
  EyeOff,
  Clock
} from "lucide-react";

interface CombinedModule {
  id: string;
  title: string;
  category: "Web Security" | "Reverse Eng" | "Cryptography" | "Forensics" | "OSINT";
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  points: number;
  description: string;
  activeStudents: number;
  hint: string;
  flag: string;
  author?: string;
}

interface AdminUser {
  id: string;
  username: string;
  passwordHash: string;
  role: string;
}

interface WriteUp {
  id: string;
  title: string;
  author: string;
  category: string;
  content: string;
  date: string;
}

interface FailedSubmission {
  id: string;
  taskTitle: string;
  username: string;
  submittedFlag: string;
  timestamp: string;
  ipAddress: string;
}

const defaultModules: CombinedModule[] = [
  {
    id: "mod-1",
    title: "Web Exploitation & Hidden Cookie Vault",
    category: "Web Security",
    level: "Beginner",
    points: 100,
    description: "SQL injection va Cookie fayllari ichidagi yashirin ma'lumotlarni tahlil qilish.",
    activeStudents: 28,
    hint: "Kiber terminalga 'status' buyrug'ini bering.",
    flag: "NODEX{w3b_3xp101t_m4st3r}",
    author: "Mo'minov Javohir"
  },
  {
    id: "mod-2",
    title: "Binary Analysis & GDB Reversing",
    category: "Reverse Eng",
    level: "Advanced",
    points: 250,
    description: "Assembly kodi reversingi va xotira buzilishi tahlili.",
    activeStudents: 14,
    hint: "GDB buferini tekshiring.",
    flag: "NODEX{b1n4ry_r3v_gdb_pr0}",
    author: "Qahramon Choriyev"
  }
];

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isClient, setIsClient] = useState(false);

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<"tasks" | "writeups" | "failed_logs" | "admins" | "announcements">("tasks");
  const [visiblePasswords, setVisiblePasswords] = useState<{ [key: string]: boolean }>({});

  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [modules, setModules] = useState<CombinedModule[]>([]);
  const [writeups, setWriteups] = useState<WriteUp[]>([]);
  const [failedLogs, setFailedLogs] = useState<FailedSubmission[]>([]);
  const [announcement, setAnnouncement] = useState("");

  // State for Editing Task
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState<CombinedModule["category"]>("Web Security");
  const [taskLevel, setTaskLevel] = useState<CombinedModule["level"]>("Beginner");
  const [taskPoints, setTaskPoints] = useState(100);
  const [taskFlag, setTaskFlag] = useState("");
  const [taskDesc, setTaskDesc] = useState("");

  // State for Editing Writeup
  const [editingWriteupId, setEditingWriteupId] = useState<string | null>(null);
  const [wTitle, setWTitle] = useState("");
  const [wAuthor, setWAuthor] = useState("");
  const [wCategory, setWCategory] = useState("Web Security");
  const [wContent, setWContent] = useState("");

  // State for Editing Admin
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [newAdminUser, setNewAdminUser] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");
  const [newAdminRole, setNewAdminRole] = useState("Operator");

  useEffect(() => {
    setIsClient(true);
    const sessionAuth = localStorage.getItem("nodex_admin_authenticated");
    if (sessionAuth === "true") {
      setIsAuthenticated(true);
    }

    const savedAdmins = localStorage.getItem("nodex_admins");
    setAdminUsers(savedAdmins ? JSON.parse(savedAdmins) : [
      { id: "1", username: "admin", passwordHash: "nodex2026", role: "Super Admin" },
      { id: "2", username: "mominov", passwordHash: "javohir2026", role: "Lead Operator" }
    ]);

    const savedModules = localStorage.getItem("nodex_ctf_modules");
    setModules(savedModules ? JSON.parse(savedModules) : defaultModules);

    const savedWriteups = localStorage.getItem("nodex_writeups");
    setWriteups(savedWriteups ? JSON.parse(savedWriteups) : []);

    const savedLogs = localStorage.getItem("nodex_failed_submissions");
    setFailedLogs(savedLogs ? JSON.parse(savedLogs) : []);

    const savedAnn = localStorage.getItem("nodex_announcement");
    setAnnouncement(savedAnn || "Al-Khwarizmi CyberWinter Cup 2.0 ro'yxatdan o'tish boshlandi!");
  }, []);

  useEffect(() => { if (isClient) localStorage.setItem("nodex_ctf_modules", JSON.stringify(modules)); }, [modules, isClient]);
  useEffect(() => { if (isClient) localStorage.setItem("nodex_admins", JSON.stringify(adminUsers)); }, [adminUsers, isClient]);
  useEffect(() => { if (isClient) localStorage.setItem("nodex_writeups", JSON.stringify(writeups)); }, [writeups, isClient]);
  useEffect(() => { if (isClient) localStorage.setItem("nodex_failed_submissions", JSON.stringify(failedLogs)); }, [failedLogs, isClient]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundAdmin = adminUsers.find(
      (a) => a.username.toLowerCase() === loginUsername.trim().toLowerCase() && a.passwordHash === loginPassword
    );
    if (foundAdmin) {
      setIsAuthenticated(true);
      localStorage.setItem("nodex_admin_authenticated", "true");
      localStorage.setItem("nodex_current_admin", loginUsername);
      setLoginError("");
    } else {
      setLoginError("Login yoki parol xato!");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("nodex_admin_authenticated");
  };

  const togglePassVisibility = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle || !taskFlag || !taskDesc) return;

    if (editingTaskId) {
      setModules((prev) =>
        prev.map((mod) =>
          mod.id === editingTaskId
            ? { ...mod, title: taskTitle, category: taskCategory, level: taskLevel, points: Number(taskPoints), flag: taskFlag, description: taskDesc }
            : mod
        )
      );
      setEditingTaskId(null);
    } else {
      const newTask: CombinedModule = {
        id: `mod-${Date.now()}`,
        title: taskTitle,
        category: taskCategory,
        level: taskLevel,
        points: Number(taskPoints),
        activeStudents: 0,
        hint: "Admin mashqi",
        flag: taskFlag,
        description: taskDesc,
        author: loginUsername || "Admin"
      };
      setModules((prev) => [newTask, ...prev]);
    }
    setTaskTitle(""); setTaskFlag(""); setTaskDesc(""); setTaskPoints(100);
  };

  const handleSaveWriteup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wTitle || !wContent) return;

    if (editingWriteupId) {
      setWriteups((prev) =>
        prev.map((w) => (w.id === editingWriteupId ? { ...w, title: wTitle, author: wAuthor, category: wCategory, content: wContent } : w))
      );
      setEditingWriteupId(null);
    } else {
      const newW: WriteUp = {
        id: `w-${Date.now()}`,
        title: wTitle,
        author: wAuthor || "Admin",
        category: wCategory,
        content: wContent,
        date: new Date().toISOString().split("T")[0]
      };
      setWriteups((prev) => [newW, ...prev]);
    }
    setWTitle(""); setWAuthor(""); setWContent("");
  };

  const handleSaveAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUser || !newAdminPass) return;

    if (editingAdminId) {
      setAdminUsers((prev) =>
        prev.map((a) => (a.id === editingAdminId ? { ...a, username: newAdminUser, passwordHash: newAdminPass, role: newAdminRole } : a))
      );
      setEditingAdminId(null);
    } else {
      const newAdmin: AdminUser = { id: `admin-${Date.now()}`, username: newAdminUser.trim(), passwordHash: newAdminPass, role: newAdminRole };
      setAdminUsers((prev) => [...prev, newAdmin]);
    }
    setNewAdminUser(""); setNewAdminPass(""); setNewAdminRole("Operator");
  };

  if (!isClient) return null;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#03060d] text-gray-100 font-mono flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#080d1a] border border-emerald-500/30 p-8 rounded-2xl shadow-[0_0_50px_rgba(16,185,129,0.15)]">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-emerald-400" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-wide">ADMIN AUTHENTICATION</h1>
            <p className="text-xs text-gray-400 mt-1">Nodex Control Center kirish tizimi</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs text-gray-400 uppercase block mb-1">Admin Login</label>
              <input
                type="text"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="Login kirituv..."
                className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-400 font-mono"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 uppercase block mb-1">Maxfiy Parol</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-400 font-mono"
              />
            </div>

            {loginError && <div className="text-xs text-rose-400 font-bold bg-rose-950/40 p-2.5 rounded border border-rose-500/30 text-center">{loginError}</div>}

            <button type="submit" className="w-full py-3 bg-emerald-500 text-black hover:bg-emerald-400 font-bold rounded-xl text-sm transition-all">
              PANELGA KIRISH
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#03060d] text-gray-100 font-mono pb-20">
      <header className="border-b border-emerald-500/20 bg-[#080d1a] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="w-7 h-7 text-emerald-400" />
            <div>
              <h1 className="font-extrabold text-lg text-white">NODEX CONTROL CENTER</h1>
              <span className="text-[10px] text-emerald-400 uppercase">Aktiv Boshqaruv Seansi</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Link href="/" className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-lg text-xs font-bold transition-all flex items-center gap-1.5">
              <ArrowLeft className="w-4 h-4" /> Asosiy Sayt
            </Link>
            <button onClick={handleLogout} className="px-4 py-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5">
              <LogOut className="w-4 h-4" /> Chiqish
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-8">
        <div className="flex items-center gap-3 mb-8 border-b border-emerald-500/20 pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("tasks")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${activeTab === "tasks" ? "bg-emerald-500 text-black" : "bg-[#080d1a] text-gray-300 border border-emerald-500/20"}`}
          >
            <Layers className="w-4 h-4" /> CTF Mashqlar ({modules.length})
          </button>
          <button
            onClick={() => setActiveTab("writeups")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${activeTab === "writeups" ? "bg-emerald-500 text-black" : "bg-[#080d1a] text-gray-300 border border-emerald-500/20"}`}
          >
            <FileText className="w-4 h-4" /> Write-uplar ({writeups.length})
          </button>
          <button
            onClick={() => setActiveTab("failed_logs")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${activeTab === "failed_logs" ? "bg-rose-500 text-white" : "bg-[#080d1a] text-rose-400 border border-rose-500/30"}`}
          >
            <AlertTriangle className="w-4 h-4" /> Xato Flag Loglari ({failedLogs.length})
          </button>
          <button
            onClick={() => setActiveTab("admins")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${activeTab === "admins" ? "bg-emerald-500 text-black" : "bg-[#080d1a] text-gray-300 border border-emerald-500/20"}`}
          >
            <Users className="w-4 h-4" /> Adminlar ({adminUsers.length})
          </button>
          <button
            onClick={() => setActiveTab("announcements")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${activeTab === "announcements" ? "bg-emerald-500 text-black" : "bg-[#080d1a] text-gray-300 border border-emerald-500/20"}`}
          >
            <Megaphone className="w-4 h-4" /> Sozlamalar
          </button>
        </div>

        {/* CTF TASKS TAB */}
        {activeTab === "tasks" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl h-fit">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-emerald-500/20">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  {editingTaskId ? <Edit className="w-5 h-5 text-amber-400" /> : <Plus className="w-5 h-5 text-emerald-400" />}
                  {editingTaskId ? "Taskni Tahrirlash" : "Yangi Task Yaratish"}
                </h2>
                {editingTaskId && (
                  <button onClick={() => setEditingTaskId(null)} className="text-xs text-rose-400 hover:underline flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Bekor qilish
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveTask} className="space-y-4">
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Task Nomi</label>
                  <input type="text" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Web Exploitation Vault" className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-gray-400 uppercase block mb-1">Kategoriya</label>
                    <select value={taskCategory} onChange={(e) => setTaskCategory(e.target.value as CombinedModule["category"])} className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none">
                      <option value="Web Security">Web Security</option>
                      <option value="Reverse Eng">Reverse Eng</option>
                      <option value="Cryptography">Cryptography</option>
                      <option value="Forensics">Forensics</option>
                      <option value="OSINT">OSINT</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-400 uppercase block mb-1">Ball (PTS)</label>
                    <input type="number" required value={taskPoints} onChange={(e) => setTaskPoints(Number(e.target.value))} className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">To'g'ri Flag</label>
                  <input type="text" required value={taskFlag} onChange={(e) => setTaskFlag(e.target.value)} placeholder="NODEX{your_flag}" className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-emerald-400 focus:outline-none font-mono" />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Tavsif</label>
                  <textarea required rows={4} value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Task tavsifi..." className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg p-3 text-xs text-white focus:outline-none" />
                </div>
                <button type="submit" className="w-full py-3 bg-emerald-500 text-black hover:bg-emerald-400 font-bold rounded-xl text-xs uppercase transition-all">
                  {editingTaskId ? "Saqlash" : "Bazaga Qo'shish"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl">
              <h2 className="text-base font-extrabold text-white mb-6 pb-3 border-b border-emerald-500/20">Mavjud Tasklar ({modules.length} ta)</h2>
              <div className="space-y-4">
                {modules.map((mod) => (
                  <div key={mod.id} className="bg-[#03060d] border border-emerald-500/20 p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 font-bold">{mod.category} - {mod.points} PTS</span>
                      <h4 className="text-sm font-bold text-white mt-1">{mod.title}</h4>
                      <p className="text-[11px] text-gray-400 line-clamp-1">{mod.description}</p>
                      <span className="text-[10px] text-emerald-500/80 font-mono mt-1 block">Flag: {mod.flag}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setEditingTaskId(mod.id); setTaskTitle(mod.title); setTaskCategory(mod.category); setTaskPoints(mod.points); setTaskFlag(mod.flag); setTaskDesc(mod.description); }} className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => setModules((prev) => prev.filter((x) => x.id !== mod.id))} className="p-2 bg-rose-500/10 text-rose-400 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* WRITE-UPS TAB */}
        {activeTab === "writeups" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl h-fit">
              <h2 className="text-base font-extrabold text-white mb-6 pb-3 border-b border-emerald-500/20 flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-400" /> {editingWriteupId ? "Write-upni Tahrirlash" : "Yangi Write-up Yaratish"}
              </h2>
              <form onSubmit={handleSaveWriteup} className="space-y-4">
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Mavzu Nomi</label>
                  <input type="text" required value={wTitle} onChange={(e) => setWTitle(e.target.value)} placeholder="CTF Solution" className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-gray-400 uppercase block mb-1">Muallif</label>
                    <input type="text" value={wAuthor} onChange={(e) => setWAuthor(e.target.value)} placeholder="Mo'minov Javohir" className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-[11px] text-gray-400 uppercase block mb-1">Kategoriya</label>
                    <input type="text" value={wCategory} onChange={(e) => setWCategory(e.target.value)} placeholder="Web Security" className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Yechim Matni</label>
                  <textarea required rows={5} value={wContent} onChange={(e) => setWContent(e.target.value)} placeholder="Yechim bosqichlari..." className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg p-3 text-xs text-white focus:outline-none" />
                </div>
                <button type="submit" className="w-full py-3 bg-emerald-500 text-black font-bold rounded-xl text-xs uppercase">Saqlash</button>
              </form>
            </div>
            <div className="lg:col-span-7 bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl">
              <h2 className="text-base font-extrabold text-white mb-6 pb-3 border-b border-emerald-500/20">Write-uplar Ro'yxati ({writeups.length})</h2>
              <div className="space-y-4">
                {writeups.map((w) => (
                  <div key={w.id} className="bg-[#03060d] border border-emerald-500/20 p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 font-bold">{w.category}</span>
                      <h4 className="text-sm font-bold text-white mt-1">{w.title}</h4>
                      <p className="text-[11px] text-gray-400 line-clamp-1">{w.content}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setEditingWriteupId(w.id); setWTitle(w.title); setWAuthor(w.author); setWCategory(w.category); setWContent(w.content); }} className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => setWriteups((prev) => prev.filter((x) => x.id !== w.id))} className="p-2 bg-rose-500/10 text-rose-400 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FAILED SUBMISSIONS TAB */}
        {activeTab === "failed_logs" && (
          <div className="bg-[#080d1a] border border-rose-500/30 p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-rose-500/20">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-400" /> Xato Flag Loglari
              </h2>
              <button onClick={() => setFailedLogs([])} className="px-3 py-1.5 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-bold">Loglarni Tozalash</button>
            </div>
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-emerald-500/20 text-gray-400 uppercase">
                  <th className="py-3 px-4">Vaqt</th>
                  <th className="py-3 px-4">Foydalanuvchi / IP</th>
                  <th className="py-3 px-4">CTF Task</th>
                  <th className="py-3 px-4">Xato Javob</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {failedLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 text-gray-400"><Clock className="w-3 h-3 inline mr-1 text-amber-400" />{log.timestamp}</td>
                    <td className="py-3 px-4 font-bold text-white">{log.username} ({log.ipAddress})</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">{log.taskTitle}</td>
                    <td className="py-3 px-4 text-rose-400 font-bold">{log.submittedFlag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ADMINS TAB */}
        {activeTab === "admins" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl h-fit">
              <h2 className="text-base font-extrabold text-white mb-6 pb-3 border-b border-emerald-500/20 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-400" /> {editingAdminId ? "Adminni Tahrirlash" : "Yangi Admin Qo'shish"}
              </h2>
              <form onSubmit={handleSaveAdmin} className="space-y-4">
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Login</label>
                  <input type="text" required value={newAdminUser} onChange={(e) => setNewAdminUser(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Parol</label>
                  <input type="text" required value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-emerald-400 focus:outline-none" />
                </div>
                <div>
                  <label className="text-[11px] text-gray-400 uppercase block mb-1">Roli</label>
                  <input type="text" value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none" />
                </div>
                <button type="submit" className="w-full py-3 bg-emerald-500 text-black font-bold rounded-xl text-xs uppercase">Saqlash</button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl">
              <h2 className="text-base font-extrabold text-white mb-6 pb-3 border-b border-emerald-500/20">Aktiv Adminlar ({adminUsers.length})</h2>
              <div className="space-y-3">
                {adminUsers.map((admin) => (
                  <div key={admin.id} className="bg-[#03060d] border border-emerald-500/20 p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <Key className="w-4 h-4 text-emerald-400" /> {admin.username}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-gray-400 uppercase">{admin.role}</span>
                        <span className="text-xs text-emerald-400 font-mono">
                          Parol: {visiblePasswords[admin.id] ? admin.passwordHash : "••••••••"}
                        </span>
                        <button onClick={() => togglePassVisibility(admin.id)} className="text-gray-400 hover:text-white">
                          {visiblePasswords[admin.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setEditingAdminId(admin.id); setNewAdminUser(admin.username); setNewAdminPass(admin.passwordHash); setNewAdminRole(admin.role); }} className="p-2 bg-amber-500/10 text-amber-400 rounded-lg"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => setAdminUsers((prev) => prev.filter((a) => a.id !== admin.id))} className="p-2 bg-rose-500/10 text-rose-400 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "announcements" && (
          <div className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-2xl max-w-2xl">
            <h2 className="text-base font-extrabold text-white mb-6 pb-3 border-b border-emerald-500/20 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-amber-400" /> Platforma E'lonlari
            </h2>
            <div className="space-y-4">
              <textarea rows={4} value={announcement} onChange={(e) => setAnnouncement(e.target.value)} className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg p-3 text-xs text-white focus:outline-none" />
              <button onClick={() => { localStorage.setItem("nodex_announcement", announcement); alert("E'lon saqlandi!"); }} className="px-6 py-3 bg-emerald-500 text-black font-bold rounded-xl text-xs uppercase flex items-center gap-2">
                <Save className="w-4 h-4" /> Saqlash
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}