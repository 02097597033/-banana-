import React, { useRef, useCallback } from 'react';
import { UploadIcon } from './Icon';

interface ImageUploaderProps {
  onFileChange: (file: File | null) => void;
  error: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileChange, error }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (files && files.length > 0) {
      onFileChange(files[0]);
    }
  };

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileSelect(e.dataTransfer.files);
  }, []);

  const onAreaClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
        className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-lg shadow-2xl border-2 border-dashed border-gray-600 text-center cursor-pointer transition-all hover:border-cyan-500 hover:bg-gray-700"
        onDragOver={onDragOver}
        onDrop={onDrop}
        onClick={onAreaClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileSelect(e.target.files)}
        accept="image/*"
        className="hidden"
      />
      <div className="flex flex-col items-center">
        <UploadIcon className="w-16 h-16 text-gray-500 mb-4" />
        {/* FIX: Translate UI text to Chinese. */}
        <h2 className="text-xl font-semibold mb-2 text-gray-200">
          将图片拖放到此处
        </h2>
        <p className="text-gray-400">或点击选择文件</p>
        <p className="text-sm text-gray-500 mt-2">PNG, JPG, GIF, WEBP</p>
        {error && <p className="text-red-400 mt-4">{error}</p>}
      </div>
    </div>
  );
};

export default ImageUploader;