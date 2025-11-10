import React, { useState } from 'react';
import Header from './components/Header';
import { generateImage, editImage } from './services/geminiService';
import Loader from './components/Loader';
import { PhotoIcon } from './components/Icon';
import ImageEditor from './components/ImageEditor';
import { STYLES, REALISM_PROMPTS } from './constants/styles';
import RefinementControls from './components/RefinementControls';

const App: React.FC = () => {
  const [mode, setMode] = useState<'generate' | 'edit'>('generate');
  
  // State for Text-to-Image generator
  const [prompt, setPrompt] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<string>('candid');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('请输入您想生成的场景描述。');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageBase64 = await generateImage(prompt, selectedStyle);
      setGeneratedImage(`data:image/png;base64,${imageBase64}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '发生了未知错误。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefine = async (styleId: string) => {
    if (!generatedImage) return;

    setIsRefining(true);
    setError(null);

    try {
      const base64Data = generatedImage.split(',')[1];
      const refinementPrompt = REALISM_PROMPTS[styleId];
      const imageBase64 = await editImage(base64Data, 'image/png', refinementPrompt);
      setGeneratedImage(`data:image/png;base64,${imageBase64}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '发生了未知错误。');
    } finally {
      setIsRefining(false);
    }
  };

  const getButtonClass = (buttonMode: 'generate' | 'edit') => {
    return `px-6 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500 ${
        mode === buttonMode
            ? 'bg-cyan-600 text-white shadow-md'
            : 'bg-transparent text-gray-300 hover:bg-gray-700'
    }`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center mb-8">
            <div className="bg-gray-800 p-1 rounded-lg flex space-x-1 shadow-inner">
                <button
                    onClick={() => setMode('generate')}
                    className={getButtonClass('generate')}
                    aria-current={mode === 'generate'}
                >
                    文字生成
                </button>
                <button
                    onClick={() => setMode('edit')}
                    className={getButtonClass('edit')}
                    aria-current={mode === 'edit'}
                >
                    图片编辑
                </button>
            </div>
        </div>

        {mode === 'generate' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Controls Panel */}
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col space-y-4">
              <div>
                <label htmlFor="prompt-input" className="text-xl font-semibold text-cyan-400 mb-2 block">1. 描述您想要的场景</label>
                <textarea
                  id="prompt-input"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="例如：一个年轻人独自坐在咖啡馆的窗边，看着外面的雨，神情有些落寞，桌面上的咖啡冒着热气。"
                  className="w-full h-40 p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-shadow"
                  rows={5}
                />
              </div>
              
              <div>
                <h2 className="text-xl font-semibold text-cyan-400 mb-3">2. 选择照片风格</h2>
                <div className="flex flex-wrap gap-3">
                  {STYLES.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`py-2 px-3 rounded-md text-sm font-semibold transition-colors ${
                        selectedStyle === style.id
                          ? 'bg-cyan-600 text-white'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                      }`}
                    >
                      {style.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-colors flex items-center justify-center mt-4 text-lg"
              >
                {isLoading && <Loader />}
                {isLoading ? '正在生成中...' : '生成照片'}
              </button>
            </div>

            {/* Output Panel */}
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex flex-col items-center justify-center">
              <h2 className="text-xl font-semibold text-cyan-400 mb-4 w-full text-center">3. 生成结果</h2>
              <div className="relative aspect-square w-full bg-gray-700 rounded-md flex items-center justify-center overflow-hidden">
                  {(isLoading || isRefining) && (
                      <div className="flex flex-col items-center text-gray-400">
                          <Loader large />
                          <span className="mt-4">{isRefining ? '正在优化中...' : '请稍候，正在为您生成照片...'}</span>
                      </div>
                  )}
                  {error && !isLoading && !isRefining &&(
                      <div className="p-4 text-center text-red-400">
                          <p className="font-semibold">生成失败</p>
                          <p>{error}</p>
                      </div>
                  )}
                  {generatedImage && !isLoading && !isRefining && (
                      <img src={generatedImage} alt="生成的照片" className="w-full h-full object-contain" />
                  )}
                  {!generatedImage && !isLoading && !isRefining && !error && (
                      <div className="text-center text-gray-500 p-4">
                          <PhotoIcon className="w-16 h-16 mx-auto" />
                          <p className="mt-2">您生成的照片将显示在这里。</p>
                      </div>
                  )}
              </div>
              {generatedImage && !isLoading && !isRefining && !error && (
                <RefinementControls onRefine={handleRefine} isLoading={isRefining} />
              )}
            </div>
          </div>
        ) : (
          <ImageEditor />
        )}
      </main>
    </div>
  );
};

export default App;