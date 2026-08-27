export default function Writeups() {
  return (
    <div className="text-center py-20">
      <h2 className="text-4xl font-bold text-[#ffd700] mb-4">Write-uplar Bazasi</h2>
      <p className="text-gray-400 max-w-xl mx-auto mb-8">
        Hozircha bu yerda hech narsa yo'q. Tez orada bu sahifa Admin panel orqali boshqariladigan maqolalar (CTF yechimlari) bilan to'ldiriladi.
      </p>
      
      <div className="animate-pulse flex justify-center space-x-2 items-center">
        <div className="w-3 h-3 bg-[#00ffcc] rounded-full"></div>
        <div className="w-3 h-3 bg-[#00ffcc] rounded-full"></div>
        <div className="w-3 h-3 bg-[#00ffcc] rounded-full"></div>
        <span className="text-[#00ffcc] font-mono ml-2">Database Connection Pending...</span>
      </div>
    </div>
  );
}