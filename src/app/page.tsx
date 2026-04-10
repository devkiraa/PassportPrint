'use client';

import { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import { UploadCloud, Scissors, Printer, Download, FileDown, RefreshCw } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import getCroppedImg from '@/utils/cropImage';

export default function PassportPrintApp() {
  const [image, setImage] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const printRef = useRef<HTMLDivElement>(null);

  const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImage(reader.result as string);
        setCroppedImage(null); // Reset when new uploaded
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleCrop = async () => {
    try {
      if (!image || !croppedAreaPixels) return;
      const croppedImg = await getCroppedImg(image, croppedAreaPixels);
      setCroppedImage(croppedImg);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadPNG = async () => {
    if (!printRef.current) return;
    const canvas = await html2canvas(printRef.current, { scale: 3 });
    const link = document.createElement('a');
    link.download = 'passport-print.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    const canvas = await html2canvas(printRef.current, { scale: 3 });
    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
    pdf.save('passport-print.pdf');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col text-zinc-900 font-sans selection:bg-zinc-200">
      <header className="bg-white/80 backdrop-blur-xl border-b border-zinc-200/80 px-4 md:px-8 py-4 md:py-5 flex justify-between items-center z-50 sticky top-0 print:hidden shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex justify-center items-center shadow-md">
            <Scissors className="w-4 h-4 text-white -scale-x-100" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900 hidden sm:block">
            Passport Print
          </h1>
        </div>
        <div className="flex space-x-2 md:space-x-3">
          <button 
            onClick={handleDownloadPNG} 
            disabled={!croppedImage} 
            className="flex items-center px-3 py-2 md:px-4 bg-white text-zinc-700 border border-zinc-200 shadow-sm rounded-xl hover:bg-zinc-50 hover:text-zinc-900 transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-sm font-medium"
          >
            <Download className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">PNG</span>
          </button>
          <button 
            onClick={handleDownloadPDF} 
            disabled={!croppedImage} 
            className="flex items-center px-3 py-2 md:px-4 bg-white text-zinc-700 border border-zinc-200 shadow-sm rounded-xl hover:bg-zinc-50 hover:text-zinc-900 transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-sm font-medium"
          >
            <FileDown className="w-4 h-4 mr-2" /> <span className="hidden sm:inline">PDF</span>
          </button>
          <button 
            onClick={handlePrint} 
            disabled={!croppedImage} 
            className="flex items-center px-4 py-2 md:px-5 md:py-2 bg-zinc-900 text-white shadow-[0_2px_10px_rgb(0,0,0,0.1)] rounded-xl hover:bg-zinc-800 transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-sm font-medium"
          >
            <Printer className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Print Layout</span>
          </button>
        </div>
      </header>

      <main className="flex-grow flex flex-col lg:flex-row overflow-hidden print:overflow-visible">
        <section className="w-full lg:w-[400px] xl:w-[460px] bg-white border-r border-zinc-200/80 px-6 py-6 md:px-8 md:py-8 flex flex-col gap-6 md:gap-8 overflow-y-auto print:hidden shadow-sm relative z-10 shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">1. Upload Photo</h2>
            <label className="group relative border-2 border-dashed border-zinc-200 rounded-2xl p-8 md:p-10 text-center hover:border-zinc-400 hover:bg-zinc-50/50 transition-all cursor-pointer flex flex-col items-center justify-center bg-zinc-50/30">
              <input
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="w-14 h-14 rounded-full bg-zinc-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                <UploadCloud className="w-6 h-6 text-zinc-500" />
              </div>
              <p className="text-sm font-medium text-zinc-700 mb-1">Click or drag image to upload</p>
              <p className="text-xs text-zinc-400">JPG or PNG</p>
            </label>
          </div>

          {image && !croppedImage && (
            <div className="flex-grow flex flex-col animate-in fade-in duration-500">
              <h2 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">2. Adjust & Crop</h2>
              
              <div className="relative w-full h-[320px] md:h-[360px] bg-zinc-900 rounded-2xl overflow-hidden shadow-inner ring-1 ring-zinc-900/5">
                <Cropper
                  image={image}
                  crop={crop}
                  zoom={zoom}
                  aspect={35 / 45} // 35mm x 45mm precise framing
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  style={{
                    containerStyle: { background: '#18181b' },
                    cropAreaStyle: { border: '2px solid rgba(255, 255, 255, 0.8)', boxShadow: '0 0 0 9999em rgba(0, 0, 0, 0.6)' }
                  }}
                />
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Zoom Level</label>
                  <span className="text-[11px] font-semibold bg-zinc-100 px-2 py-0.5 rounded text-zinc-600">{zoom.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-zinc-900 h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <button 
                onClick={handleCrop} 
                className="mt-8 flex items-center justify-center px-4 py-3.5 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all font-medium active:scale-[0.98] shadow-md shadow-zinc-900/10 w-full"
              >
                Generate 8-Up Layout
              </button>
            </div>
          )}

          {croppedImage && (
             <div className="animate-in fade-in duration-500 bg-emerald-50 rounded-2xl p-6 border border-emerald-100 flex flex-col items-center text-center mt-2">
               <div className="w-12 h-12 bg-emerald-100 text-emerald-600 border border-emerald-200/50 rounded-full flex items-center justify-center mb-4 shadow-sm">
                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
               </div>
               <h3 className="text-base font-semibold text-emerald-900 mb-1">Layout Ready!</h3>
               <p className="text-sm text-emerald-700/80 mb-6">Your passport photo sheet has been generated.</p>
               <button 
                  onClick={() => setCroppedImage(null)} 
                  className="text-xs font-medium text-zinc-600 hover:text-zinc-900 flex items-center gap-1.5 border border-zinc-200 bg-white px-3 py-2 rounded-lg hover:bg-zinc-50 transition-colors shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Adjust Crop again
                </button>
             </div>
          )}
        </section>

        <section className="w-full lg:flex-1 bg-zinc-100 relative overflow-auto p-4 md:p-8 lg:p-12 xl:p-16 flex flex-col items-center justify-start print:p-0 print:bg-white custom-scrollbar isolate print:h-auto">
          
          <div className="w-full max-w-[210mm] flex justify-between items-end mb-4 md:mb-6 print:hidden">
            <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">A4 Preview</h2>
            <div className="text-xs font-medium text-zinc-400 bg-white px-2.5 py-1 rounded-md border border-zinc-200 shadow-sm">210mm × 297mm</div>
          </div>

          <div
            id="print-area"
            ref={printRef}
            className="bg-white relative flex items-center justify-center print:shadow-none mx-auto ring-1 ring-zinc-900/5 shadow-[0_20px_50px_rgba(0,0,0,0.1),_0_2px_10px_rgba(0,0,0,0.05)] transition-all"
            style={{ width: '210mm', height: '297mm' }}
          >
            {croppedImage ? (
               <div className="border border-zinc-200 relative grid grid-cols-4 grid-rows-2 p-1 bg-white ml-2" style={{ gap: '3mm' }}>
                 {Array.from({ length: 8 }).map((_, i) => (
                   <div key={i} className="relative print-guide-horizontal print-guide-vertical" style={{ width: '35mm', height: '45mm' }}>
                     {(i === 0 || i === 3 || i === 4 || i === 7) && (
                       <Scissors className="absolute w-[18px] h-[18px] text-zinc-400 print:text-gray-400" style={{
                         top: i < 4 ? '-25px' : 'auto',
                         bottom: i >= 4 ? '-25px' : 'auto',
                         left: i % 4 === 0 ? '-25px' : 'auto',
                         right: i % 4 === 3 ? '-25px' : 'auto',
                         transform: `scaleX(${i % 4 === 0 ? -1 : 1}) scaleY(${i >= 4 ? -1 : 1})`
                       }} />
                     )}
                     <div className="border border-zinc-300 w-full h-full overflow-hidden bg-zinc-50 relative">
                       <img src={croppedImage} alt="Passport Layout" className="w-full h-full object-cover" />
                     </div>
                   </div>
                 ))}
               </div>
            ) : (
              <div className="text-zinc-400 flex flex-col items-center print:hidden max-w-sm text-center px-4">
                <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center mb-6 ring-1 ring-zinc-200 shadow-sm">
                  <Printer className="w-8 h-8 opacity-40 text-zinc-500" />
                </div>
                <h3 className="text-lg font-medium text-zinc-600 mb-2">Canvas is empty</h3>
                <p className="text-sm">Upload and crop a photo on the left to preview your 8-up layout.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      
      <style dangerouslySetInnerHTML={{ __html: `
          .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #d4d4d8; border-radius: 20px; border: 2px solid #f4f4f5; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #a1a1aa; }
          @media print {
             @page { margin: 0; size: A4; }
             body { margin: 0; padding: 0; background: white; }
             .print\\:h-auto { height: auto !important; overflow: visible !important; }
          }
      ` }} />
    </div>
  );
}
