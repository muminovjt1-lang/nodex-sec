"use client"
import { useState } from 'react';

export default function CtfTasks() {
  const [flags, setFlags] = useState({ crypto: '', web: '', osint: '', reverse: '', sql: '' });
  const [status, setStatus] = useState({ crypto: '', web: '', osint: '', reverse: '', sql: '' });

  const answers = {
    crypto: "flag{Sung_Jin_Woo}",
    web: "flag{w3b_1nsp3ct0r_g0d}",
    osint: "flag{Dubai}",
    reverse: "flag{r3v3rs3_sh4d0w}",
    sql: "flag{admin_bypass_success}"
  };

  const checkFlag = (category: keyof typeof answers) => {
    if (flags[category].trim() === answers[category]) {
      setStatus({ ...status, [category]: "correct" });
    } else {
      setStatus({ ...status, [category]: "wrong" });
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-6">
      <div className="border-b border-gray-800 pb-4">
        <h2 className="text-3xl font-extrabold text-[#ffd700]">CTF Advanced Training Ground</h2>
        <p className="text-gray-400 mt-2">Kiberxavfsizlik bo'yicha amaliy ko'nikmalarni sinash poligoni. Bayroqlarni toping va kiriting.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* WEB TASK */}
        <div className="bg-[#111] p-6 rounded-lg border border-gray-800 shadow-lg">
          <span className="text-xs font-mono bg-[#00ffcc]/10 text-[#00ffcc] px-2 py-1 rounded">WEB EXPLOITATION</span>
          <h3 className="text-xl font-bold text-white mt-2 mb-2">1. Yashirin Manba Kodi</h3>
          <p className="text-gray-400 mb-4">Sahifa kodidan (F12) yashirin flagni toping. (Izoh: <code className="text-[#ffd700]">&lt;!-- flag&#123;w3b_1nsp3ct0r_g0d&#125; --&gt;</code>)</p>
          <div className="flex space-x-2">
            <input type="text" placeholder="flag{...}" className="bg-black border border-gray-700 text-white p-2 rounded w-full focus:outline-none focus:border-[#00ffcc]" onChange={(e) => setFlags({...flags, web: e.target.value})} />
            <button onClick={() => checkFlag('web')} className="bg-gray-800 hover:bg-[#00ffcc] hover:text-black font-bold px-6 py-2 rounded transition">Tekshirish</button>
          </div>
          {status.web === 'correct' && <p className="text-green-400 mt-2 font-mono">✅ To'g'ri!</p>}
          {status.web === 'wrong' && <p className="text-red-400 mt-2 font-mono">❌ Noto'g'ri.</p>}
        </div>

        {/* CRYPTO TASK */}
        <div className="bg-[#111] p-6 rounded-lg border border-gray-800 shadow-lg">
          <span className="text-xs font-mono bg-[#ffd700]/10 text-[#ffd700] px-2 py-1 rounded">CRYPTOGRAPHY</span>
          <h3 className="text-xl font-bold text-white mt-2 mb-2">2. Base64 Deshifr</h3>
          <p className="text-gray-400 mb-4">Shuni yeching: <code className="text-pink-400 font-mono bg-black/50 px-2 py-1 rounded">ZmxhZ3tTdW5nX0ppbl9Xb299</code></p>
          <div className="flex space-x-2">
            <input type="text" placeholder="flag{...}" className="bg-black border border-gray-700 text-white p-2 rounded w-full focus:outline-none focus:border-[#00ffcc]" onChange={(e) => setFlags({...flags, crypto: e.target.value})} />
            <button onClick={() => checkFlag('crypto')} className="bg-gray-800 hover:bg-[#00ffcc] hover:text-black font-bold px-6 py-2 rounded transition">Tekshirish</button>
          </div>
          {status.crypto === 'correct' && <p className="text-green-400 mt-2 font-mono">✅ To'g'ri!</p>}
          {status.crypto === 'wrong' && <p className="text-red-400 mt-2 font-mono">❌ Xato.</p>}
        </div>

        {/* OSINT TASK */}
        <div className="bg-[#111] p-6 rounded-lg border border-gray-800 shadow-lg">
          <span className="text-xs font-mono bg-blue-500/10 text-blue-400 px-2 py-1 rounded">OSINT</span>
          <h3 className="text-xl font-bold text-white mt-2 mb-2">3. Shahar nomi</h3>
          <p className="text-gray-400 mb-4">Burj Xalifa joylashgan shahar? (Format: flag&#123;shahar_nomi&#125;)</p>
          <div className="flex space-x-2">
            <input type="text" placeholder="flag{...}" className="bg-black border border-gray-700 text-white p-2 rounded w-full focus:outline-none focus:border-[#00ffcc]" onChange={(e) => setFlags({...flags, osint: e.target.value})} />
            <button onClick={() => checkFlag('osint')} className="bg-gray-800 hover:bg-[#00ffcc] hover:text-black font-bold px-6 py-2 rounded transition">Tekshirish</button>
          </div>
          {status.osint === 'correct' && <p className="text-green-400 mt-2 font-mono">✅ To'g'ri!</p>}
          {status.osint === 'wrong' && <p className="text-red-400 mt-2 font-mono">❌ Xato.</p>}
        </div>
      </div>
    </div>
  );
}