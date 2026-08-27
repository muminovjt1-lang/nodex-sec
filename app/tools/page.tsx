export default function ToolsHub() {
  // Bu yerda biz siz aytgan hamma toollarni bitta array'ga (ro'yxatga) yig'dik.
  const cyberTools = [
    { name: "Cryptii", desc: "Matnlarni Base64, Hex va boshqa formatlarga o'zgartirish/deshifrlash", url: "https://cryptii.com/pipes/", imgDomain: "cryptii.com" },
    { name: "CyberChef", desc: "Kiberxavfsizlik uchun Shveytsariya pichog'i (Barcha formatlar)", url: "https://cyberchef.io/", imgDomain: "cyberchef.io" },
    { name: "CrackStation", desc: "MD5, SHA1 va boshqa hesh (hash) parollarni buzish uchun katta baza", url: "https://crackstation.net/", imgDomain: "crackstation.net" },
    { name: "IP Location", desc: "IP manzil orqali davlat, shahar va provayderni aniqlash (OSINT)", url: "https://iplocation.io/ip", imgDomain: "iplocation.io" },
    { name: "Wayback Machine", desc: "O'chib ketgan yoki eski saytlarning o'tmishdagi holatini ko'rish", url: "https://web.archive.org/", imgDomain: "archive.org" },
    // Men o'zim yana 2 ta eng muhim Tool qo'shdim!
    { name: "VirusTotal", desc: "Fayllar va URL manzillarni 70+ xil antiviruslarda tekshirish", url: "https://www.virustotal.com/", imgDomain: "virustotal.com" },
    { name: "Exploit-DB", desc: "Eng so'nggi xakerlik kodlari (eksploitlar) va zaifliklar bazasi", url: "https://www.exploit-db.com/", imgDomain: "exploit-db.com" },
  ];

  return (
    <div>
      <h2 className="text-3xl font-bold text-[#ffd700] mb-8 border-b border-gray-800 pb-4">Kiber-Qurollar (Tools)</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Ro'yxatdagi har bir tool uchun bitta karta (card) chizamiz */}
        {cyberTools.map((tool, index) => (
          <a key={index} href={tool.url} target="_blank" className="bg-[#111] border border-gray-800 p-5 rounded-lg hover:border-[#00ffcc] hover:shadow-[0_0_15px_rgba(0,255,204,0.2)] transition group flex flex-col items-center text-center">
            {/* Rasmlar yuklanib qolmasligi uchun Google Favicon xizmatidan aqlli usulda foydalanamiz */}
            <img 
              src={`https://www.google.com/s2/favicons?domain=${tool.imgDomain}&sz=128`} 
              alt={tool.name} 
              className="w-16 h-16 mb-4 rounded-xl group-hover:scale-110 transition-transform bg-white/10 p-2"
            />
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#00ffcc]">{tool.name}</h3>
            <p className="text-sm text-gray-400">{tool.desc}</p>
          </a>
        ))}

      </div>
    </div>
  );
}