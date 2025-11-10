import React from 'react';
import { STYLES } from '../constants/styles';
import Loader from './Loader';

interface RefinementControlsProps {
  onRefine: (styleId: string) => void;
  isLoading: boolean;
}

const RefinementControls: React.FC<RefinementControlsProps> = ({ onRefine, isLoading }) => {
  return (
    <div className="mt-4 w-full">
      <div className="p-4 bg-gray-700/50 rounded-lg">
        <h3 className="text-md font-semibold text-cyan-300 mb-3 text-center">
          不满意？点击风格再次优化
        </h3>
        {isLoading && (
          <div className="flex justify-center items-center my-2">
            <Loader />
            <span className="ml-2 text-gray-300">正在优化中...</span>
          </div>
        )}
        <div className="flex flex-wrap gap-3 justify-center">
          {STYLES.map((style) => (
            <button
              key={style.id}
              onClick={() => onRefine(style.id)}
              disabled={isLoading}
              className="py-2 px-3 rounded-md text-sm font-semibold transition-colors bg-gray-600 hover:bg-gray-500 disabled:bg-gray-800 disabled:cursor-not-allowed text-gray-200"
            >
              {style.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RefinementControls;
