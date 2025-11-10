import React, { useState, useCallback } from 'react';
import { editImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/fileUtils';
import ImageUploader from './ImageUploader';
import Loader from './Loader';
import { PhotoIcon } from './Icon';
import RefinementControls from './RefinementControls';
import { REALISM_PROMPTS } from '../constants/styles';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = useCallback(async (file: File | null) => {
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('请上传有效的图片文件。');
        return;
      }
      setError(null);
      setEditedImage(null);
      setOriginalImageFile(file);
      const base64 = await fileToBase64(file);
      setOriginalImage(base64);
    }
  }, []);

  const handleGenerate = async () => {
    if (!originalImage || !originalImageFile || !prompt.trim()) {
      setError('请上传图片并输入您的修改要求。');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
      const base64Data = originalImage.split(',')[1];
      const generatedImageBase64 = await editImage(base64Data, originalImageFile.type, prompt);
      setEditedImage(`data:image/png;base64,${generatedImageBase64}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '发生了未知错误。');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRefine = async (styleId: string) => {
    if (!editedImage) return;

    setIsRefining(true);
    setError(null);

    try {
      const base64Data = editedImage.split(',')[1];
      const refinementPrompt = REALISM_PROMPTS[styleId];
      // The edited image mimeType isn't stored, but Gemini returns PNG. Assume 'image/png'.
      const imageBase64 = await editImage(base64Data, 'image/png', refinementPrompt);
      setEditedImage(`data:image/png;base64,${imageBase64}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '发生了未知错误。');
    } finally {
      setIsRefining(false);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setOriginalImageFile(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
    setIsLoading(false);
  };

  if (!originalImage) {
    return <ImageUploader onFileChange={handleFileChange} error={error} />;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Panel */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col space-y-4">
          <h2 className="text-xl font-semibold text-cyan-400">1. 您的照片</h2>
          <div className="relative aspect-square w-full bg-gray-700 rounded-md overflow-hidden">
            <img src={originalImage} alt="原始照片" className="w-full h-full object-contain" />
          </div>
          <button
            onClick={handleReset}
            className="w-full bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition-colors"
          >
            上传新照片
          </button>
          
          <h2 className="text-xl font-semibold text-cyan-400 pt-4">2. 描述您想如何修改</h2>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例如：给照片加上复古滤镜，把背景里的车去掉，让天气看起来更晴朗..."
            className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
            rows={4}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-colors flex items-center justify-center"
          >
            {isLoading && <Loader />}
            {isLoading ? '正在生成...' : '生成修改后的照片'}
          </button>
        </div>

        {/* Output Panel */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col items-center justify-center">
            <h2 className="text-xl font-semibold text-cyan-400 mb-4 w-full">3. 修改结果</h2>
            <div className="relative aspect-square w-full bg-gray-700 rounded-md flex items-center justify-center overflow-hidden">
                {(isLoading || isRefining) && (
                    <div className="flex flex-col items-center text-gray-400">
                        <Loader large />
                        <span className="mt-4">{isRefining ? '正在优化中...' : '请稍候，正在为您生成修改后的照片...'}</span>
                    </div>
                )}
                {error && !isLoading && !isRefining && (
                    <div className="p-4 text-center text-red-400">
                        <p className="font-semibold">生成失败</p>
                        <p>{error}</p>
                    </div>
                )}
                {editedImage && !isLoading && !isRefining && (
                    <img src={editedImage} alt="修改后的照片" className="w-full h-full object-contain" />
                )}
                {!editedImage && !isLoading && !isRefining && !error && (
                    <div className="text-center text-gray-500 p-4">
                        <PhotoIcon className="w-16 h-16 mx-auto" />
                        <p className="mt-2">您修改后的照片将显示在这里。</p>
                    </div>
                )}
            </div>
            {editedImage && !isLoading && !isRefining && !error && (
                <RefinementControls onRefine={handleRefine} isLoading={isRefining} />
            )}
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;