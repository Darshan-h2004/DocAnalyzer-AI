import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

const Sidebar = ({ documents, setDocuments, onClearChat, onClearAll }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const fileInputRef = useRef(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = ['.pdf', '.docx', '.txt'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
        setUploadStatus('error');
        setTimeout(() => setUploadStatus(null), 3000);
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setUploadStatus(null);

    try {
      await axios.post('http://localhost:8000/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setDocuments(prev => [...prev, file.name]);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus(null), 3000);
    } catch (error) {
      console.error("Upload error:", error);
      setUploadStatus('error');
      setTimeout(() => setUploadStatus(null), 3000);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Create a synthetic event to reuse handleFileUpload
      const syntheticEvent = { target: { files: e.dataTransfer.files } };
      handleFileUpload(syntheticEvent);
    }
  };

  return (
    <div className="w-80 h-screen glass-panel flex flex-col p-4 z-10 border-r border-t-0 border-l-0 border-b-0 rounded-none relative">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
          <FileText className="text-blue-400 w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
          DocAnalyzer AI
        </h1>
      </div>

      <div 
        className="glass-button rounded-xl p-6 flex flex-col items-center justify-center border-dashed border-2 border-slate-600/50 mb-6 cursor-pointer relative overflow-hidden group"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".pdf,.docx,.txt"
        />
        
        {isUploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-sm text-slate-300">Uploading...</span>
          </div>
        ) : uploadStatus === 'success' ? (
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-2 text-green-400">
            <CheckCircle className="w-8 h-8" />
            <span className="text-sm">Upload Complete!</span>
          </motion.div>
        ) : uploadStatus === 'error' ? (
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-2 text-red-400">
            <AlertCircle className="w-8 h-8" />
            <span className="text-sm">Upload Failed. Try again.</span>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-300 group-hover:text-blue-400 transition-colors">
            <UploadCloud className="w-8 h-8" />
            <span className="text-sm font-medium">Drop document or click</span>
            <span className="text-xs text-slate-500">PDF, DOCX, TXT</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Uploaded Documents
        </h3>
        <div className="flex flex-col gap-2">
          {documents.length === 0 ? (
             <div className="text-sm text-slate-500 italic text-center py-4">No documents uploaded yet</div>
          ) : (
            documents.map((doc, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span className="text-sm truncate text-slate-300">{doc}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-auto pt-4 flex flex-col gap-2">
        <button 
          onClick={onClearChat}
          className="glass-button w-full py-3 rounded-lg text-sm text-slate-300 flex items-center justify-center gap-2"
        >
          Clear Chat History
        </button>
        <button 
          onClick={onClearAll}
          className="glass-button w-full py-3 rounded-lg text-sm text-red-400/80 hover:text-red-400 flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Clear All Data
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
