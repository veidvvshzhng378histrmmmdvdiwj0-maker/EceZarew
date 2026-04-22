/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, Delete, RotateCcw, Equal, X, Minus, Plus, Divide, Percent } from 'lucide-react';
import { HistoryItem } from '../types';

export const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, [display, equation]);

  const handleNumber = (num: string) => {
    if (lastResult && !equation) {
      setDisplay(num);
      setLastResult(null);
      return;
    }

    if (display === '0' || lastResult) {
      setDisplay(num);
      setLastResult(null);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOperator = (op: string) => {
    setLastResult(null);
    if (display === 'Error') setDisplay('0');
    
    // If we have a result and start a new operation, use the result as the base
    const currentVal = display === 'Error' ? '0' : display;
    
    setEquation(`${currentVal} ${op} `);
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
    setLastResult(null);
  };

  const handleDelete = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handleCalculate = () => {
    try {
      if (!equation) return;

      const fullExpression = equation + display;
      // Using Function constructor for a simple calculator evaluation. 
      // In a production app with complex inputs, a math parser like mathjs would be better.
      // But for basic arithmetic, this is efficient.
      const sanitizedExpression = fullExpression.replace(/×/g, '*').replace(/÷/g, '/');
      const result = Function(`"use strict"; return (${sanitizedExpression})`)();
      
      const formattedResult = Number.isInteger(result) 
        ? result.toString() 
        : parseFloat(result.toFixed(8)).toString();

      setHistory([{
        expression: fullExpression,
        result: formattedResult,
        timestamp: Date.now()
      }, ...history.slice(0, 19)]);

      setDisplay(formattedResult);
      setEquation('');
      setLastResult(formattedResult);
    } catch (error) {
      setDisplay('Error');
      setEquation('');
    }
  };

  const handlePercentage = () => {
    const val = parseFloat(display);
    setDisplay((val / 100).toString());
  };

  const toggleSign = () => {
    if (display.startsWith('-')) {
      setDisplay(display.substring(1));
    } else if (display !== '0') {
      setDisplay('-' + display);
    }
  };

  const renderButton = (label: string, onClick: () => void, className = "") => {
    const isOperator = ['+', '-', '×', '÷', '='].includes(label);
    const isSpecialAction = ['C', '±', '%'].includes(label);
    const isDelete = label === 'DEL';
    
    let btnClass = "bg-[#fafaf8] text-[#5A5A40]"; // btn-number default
    if (isOperator) {
      btnClass = "bg-[#5A5A40] text-white hover:bg-[#4a4a35]";
    } else if (isSpecialAction) {
      btnClass = "bg-[#D9D2C5] text-[#5A5A40] hover:bg-[#cfc8bc]";
    } else if (isDelete) {
      btnClass = "bg-[#f0f0eb] text-[#8C8C70] hover:bg-[#e8e8e1]";
    }
    
    return (
      <motion.button
        key={label}
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.02 }}
        onClick={onClick}
        id={`btn-${label}`}
        className={`h-[68px] flex items-center justify-center rounded-[34px] text-[20px] font-medium transition-all shadow-sm ${btnClass} ${className}`}
      >
        {label === 'DEL' ? <Delete size={20} /> : label}
      </motion.button>
    );
  };

  return (
    <div className="relative w-full max-w-[380px] bg-white p-[40px] rounded-[48px] shadow-[0_40px_100px_-20px_rgba(90,90,64,0.1)] border border-[#e5e5df]">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <span className="text-[10px] uppercase tracking-[2px] text-[#A89F91] font-semibold">Calculator App v2.0</span>
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#E8E8E1]" />
          <button 
            onClick={() => setShowHistory(!showHistory)}
            id="toggle-history"
            className="w-2 h-2 rounded-full bg-[#5A5A40] cursor-pointer hover:scale-125 transition-transform" 
          />
        </div>
      </div>

      {/* Display Section */}
      <div className="h-[180px] flex flex-col justify-end items-end pb-8 border-b border-[#f0f0eb] mb-8">
        <div className="h-6 text-right text-[#A89F91] font-serif italic text-sm overflow-hidden whitespace-nowrap mb-1">
          {equation}
        </div>
        <div 
          ref={displayRef}
          className="text-right text-6xl font-serif text-[#5A5A40] tracking-tight overflow-x-auto whitespace-nowrap scrollbar-hide"
        >
          {display}
        </div>
      </div>

      {/* Buttons Grid */}
      <div className="grid grid-cols-4 gap-4">
        {renderButton('C', handleClear)}
        {renderButton('±', toggleSign)}
        {renderButton('%', handlePercentage)}
        {renderButton('÷', () => handleOperator('/'))}

        {renderButton('7', () => handleNumber('7'))}
        {renderButton('8', () => handleNumber('8'))}
        {renderButton('9', () => handleNumber('9'))}
        {renderButton('×', () => handleOperator('*'))}

        {renderButton('4', () => handleNumber('4'))}
        {renderButton('5', () => handleNumber('5'))}
        {renderButton('6', () => handleNumber('6'))}
        {renderButton('-', () => handleOperator('-'))}

        {renderButton('1', () => handleNumber('1'))}
        {renderButton('2', () => handleNumber('2'))}
        {renderButton('3', () => handleNumber('3'))}
        {renderButton('+', () => handleOperator('+'))}

        {renderButton('0', () => handleNumber('0'), 'col-span-2 w-full')}
        {renderButton('.', () => handleNumber('.'))}
        {renderButton('=', handleCalculate)}
      </div>

      {/* Footer Navigation */}
      <div className="mt-8 flex justify-center space-x-8">
        <div className="text-[10px] uppercase tracking-widest text-[#A89F91] border-b border-[#D9D2C5] pb-1 cursor-pointer">Science</div>
        <div 
          className="text-[10px] uppercase tracking-widest text-[#D9D2C5] pb-1 cursor-pointer hover:text-[#A89F91]"
          onClick={() => setShowHistory(true)}
        >
          History
        </div>
        <div className="text-[10px] uppercase tracking-widest text-[#D9D2C5] pb-1 cursor-pointer hover:text-[#A89F91]">Tools</div>
      </div>

      {/* History Panel Overlay */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-0 bg-[#f5f5f0] z-20 p-8 flex flex-col rounded-[48px]"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif text-2xl text-[#5A5A40]">Calculation Log</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => setHistory([])}
                  className="p-2 text-[#A89F91] hover:text-[#5A5A40] transition-colors"
                  title="Clear History"
                >
                  <RotateCcw size={18} />
                </button>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 text-[#A89F91] hover:text-[#5A5A40]"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-6 scrollbar-hide">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#A89F91] gap-4">
                  <History size={48} className="opacity-20" />
                  <p className="font-serif italic">No recent activity</p>
                </div>
              ) : (
                history.map((item) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={item.timestamp} 
                    className="text-right group cursor-pointer border-b border-[#e5e5df] pb-4"
                    onClick={() => {
                        setDisplay(item.result);
                        setShowHistory(false);
                    }}
                  >
                    <p className="text-sm text-[#A89F91] font-serif italic group-hover:text-[#5A5A40] transition-colors mb-1">{item.expression}</p>
                    <p className="text-3xl font-serif text-[#5A5A40]">={item.result}</p>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
