import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 shadow-md">
      <div className="container mx-auto px-4 py-4">
        <h1 className="text-2xl md:text-3xl font-bold text-cyan-400">
          AI 真实生活摄影师
        </h1>
        <p className="text-gray-400 mt-1">
          记录下从个人日常到家庭欢聚的每一个真实瞬间。
        </p>
      </div>
    </header>
  );
};

export default Header;