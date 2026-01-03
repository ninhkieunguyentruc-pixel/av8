
import React, { useState, useEffect, useMemo } from 'react';
import { QuizQuestion, QuizType, QuizStats } from './types';
import { INITIAL_QUIZ_DATA, CATEGORIES } from './constants';
import { Header } from './components/Header';

const QUESTIONS_PER_PAGE = 10;

const App: React.FC = () => {
  const [allQuestions] = useState<QuizQuestion[]>(INITIAL_QUIZ_DATA);
  const [currentType, setCurrentType] = useState<string>('all');
  const [currentRoundQuestions, setCurrentRoundQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number | string, string>>({});
  const [stats, setStats] = useState<QuizStats>({ correct: 0, total: 0, streak: 0 });
  const [currentPage, setCurrentPage] = useState(0);

  // Lọc kho câu hỏi theo danh mục
  const filteredPool = useMemo(() => {
    if (currentType === 'all') return allQuestions;
    return allQuestions.filter(q => {
      if (currentType === 'pronunciation') return q.type === 'pronunciation';
      if (currentType === 'stress') return q.type === 'stress';
      if (currentType === 'grammar') return q.type === 'grammar';
      return true;
    });
  }, [allQuestions, currentType]);

  // Khởi tạo bộ câu hỏi khi đổi chuyên đề
  const startNewRound = () => {
    const shuffled = [...filteredPool].sort(() => 0.5 - Math.random());
    setCurrentRoundQuestions(shuffled);
    setUserAnswers({});
    setCurrentPage(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    startNewRound();
  }, [currentType]);

  const handleSelectOption = (questionId: number | string, option: string, correctAnswer: string) => {
    if (userAnswers[questionId]) return;

    setUserAnswers(prev => ({ ...prev, [questionId]: option }));

    const isCorrect = option === correctAnswer;
    setStats(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
      streak: isCorrect ? prev.streak + 1 : 0
    }));
  };

  const resetStats = () => {
    if (confirm("Xóa lịch sử điểm số và bắt đầu lại?")) {
      setStats({ correct: 0, total: 0, streak: 0 });
      startNewRound();
    }
  };

  const visibleQuestions = useMemo(() => {
    const start = currentPage * QUESTIONS_PER_PAGE;
    return currentRoundQuestions.slice(start, start + QUESTIONS_PER_PAGE);
  }, [currentRoundQuestions, currentPage]);

  const totalPages = Math.ceil(currentRoundQuestions.length / QUESTIONS_PER_PAGE);

  return (
    <div className="flex flex-col min-h-screen bg-sky-100 font-sans antialiased">
      <Header stats={stats} onReset={resetStats} />

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 py-8 space-y-8">
        {/* Thanh chọn Chuyên đề */}
        <section className="bg-white/80 backdrop-blur-md p-2 rounded-3xl shadow-lg border border-white/50 flex overflow-x-auto no-scrollbar scroll-smooth">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCurrentType(cat.id)}
              className={`flex-shrink-0 flex items-center space-x-2 px-6 py-3.5 rounded-2xl transition-all duration-300 ${
                currentType === cat.id 
                ? `${cat.color} text-white shadow-xl scale-105 z-10 font-black` 
                : 'text-blue-700 hover:bg-blue-50 font-bold'
              }`}
            >
              <i className={`fas ${cat.icon}`}></i>
              <span className="whitespace-nowrap">{cat.name}</span>
            </button>
          ))}
        </section>

        {/* Thông tin Phân trang & Tiến trình */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-blue-100 shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl font-black text-blue-900 flex items-center">
              <span className="bg-blue-600 text-white px-4 py-1.5 rounded-2xl text-sm font-black mr-4 shadow-md">
                TRANG {currentPage + 1} / {totalPages}
              </span>
              {CATEGORIES.find(c => c.id === currentType)?.name}
            </h2>
            <div className="flex items-center space-x-4 mt-3">
               <p className="text-blue-500 font-bold text-sm">Câu {currentPage * QUESTIONS_PER_PAGE + 1} - {Math.min((currentPage + 1) * QUESTIONS_PER_PAGE, currentRoundQuestions.length)}</p>
               <span className="h-4 w-px bg-blue-100"></span>
               <p className="text-pink-500 text-sm font-black uppercase tracking-tight">Tổng kho: {currentRoundQuestions.length} câu</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 z-10">
            <button 
              disabled={currentPage === 0}
              onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 transition-all ${currentPage === 0 ? 'opacity-20 cursor-not-allowed border-blue-50' : 'bg-white hover:bg-blue-50 border-blue-100 text-blue-600 shadow-lg active:scale-90'}`}
            >
              <i className="fas fa-chevron-left text-lg"></i>
            </button>
            <button 
              disabled={currentPage === totalPages - 1}
              onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`px-8 h-14 rounded-2xl flex items-center justify-center font-black border-2 transition-all ${currentPage === totalPages - 1 ? 'opacity-20 cursor-not-allowed border-blue-50' : 'bg-white hover:bg-blue-50 border-blue-100 text-blue-600 shadow-lg active:scale-95'}`}
            >
              Trang tiếp <i className="fas fa-chevron-right ml-3"></i>
            </button>
          </div>
          {/* Decorative ocean circles */}
          <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-blue-50 rounded-full opacity-40"></div>
          <div className="absolute -left-10 -top-10 w-32 h-32 bg-sky-50 rounded-full opacity-30"></div>
        </div>

        {/* Danh sách 10 câu hỏi / trang */}
        <div className="space-y-8 pb-40">
          {visibleQuestions.map((q, localIdx) => {
            const globalIdx = currentPage * QUESTIONS_PER_PAGE + localIdx;
            const selectedOption = userAnswers[q.id];
            const hasAnswered = !!selectedOption;

            return (
              <div key={q.id} className={`group bg-white rounded-[2.5rem] shadow-xl border-4 transition-all duration-500 overflow-hidden ${
                hasAnswered 
                  ? (selectedOption === q.answer ? 'border-emerald-500 bg-emerald-50/10' : 'border-rose-500 bg-rose-50/10')
                  : 'border-white hover:border-blue-200'
              }`}>
                <div className="p-8 sm:p-10">
                  <div className="flex items-center justify-between mb-8">
                    <span className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl shadow-sm ${
                      hasAnswered 
                        ? (selectedOption === q.answer ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white')
                        : 'bg-blue-50 text-blue-600'
                    }`}>
                      {globalIdx + 1}
                    </span>
                    {hasAnswered && (
                      <div className={`flex items-center space-x-2 px-5 py-2 rounded-full font-black text-xs uppercase tracking-widest ${
                        selectedOption === q.answer ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                      }`}>
                        <i className={`fas ${selectedOption === q.answer ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
                        <span>{selectedOption === q.answer ? 'Chính xác' : 'Cần xem lại'}</span>
                      </div>
                    )}
                  </div>

                  <h3 className="text-2xl font-black text-blue-900 mb-10 leading-snug">
                    {q.question}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {(Object.entries(q.options) as [string, string][]).map(([key, value]) => {
                      const isOptionCorrect = hasAnswered && key === q.answer;
                      const isOptionWrong = hasAnswered && selectedOption === key && key !== q.answer;

                      let btnClasses = "border-slate-100 bg-slate-50/50 hover:bg-blue-50 hover:border-blue-200 text-slate-700 font-bold";
                      
                      if (isOptionCorrect) {
                        btnClasses = "border-emerald-500 bg-emerald-500 text-white ring-8 ring-emerald-100 scale-[1.03] shadow-xl z-10";
                      } else if (isOptionWrong) {
                        btnClasses = "border-rose-500 bg-rose-500 text-white ring-8 ring-rose-100 scale-[1.03] z-10";
                      } else if (hasAnswered) {
                        btnClasses = "border-slate-100 bg-slate-50 text-slate-300 opacity-40";
                      }

                      return (
                        <button
                          key={key}
                          disabled={hasAnswered}
                          onClick={() => handleSelectOption(q.id, key, q.answer)}
                          className={`flex items-center p-5 rounded-[1.5rem] border-2 text-left transition-all duration-300 ${btnClasses}`}
                        >
                          <span className={`w-12 h-12 rounded-xl flex items-center justify-center font-black mr-5 shrink-0 transition-colors ${
                            (isOptionCorrect || isOptionWrong) 
                              ? 'bg-white/20 text-white' 
                              : (selectedOption === key ? 'bg-blue-600 text-white' : 'bg-white text-blue-300 shadow-inner')
                          }`}>
                            {key}
                          </span>
                          <span className="text-lg">{value}</span>
                        </button>
                      );
                    })}
                  </div>

                  {hasAnswered && (
                    <div className="mt-10 p-6 bg-blue-50/50 rounded-3xl border border-blue-100 flex items-start space-x-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                       <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0">
                         <i className="fas fa-comment-dots text-pink-500 text-xl"></i>
                       </div>
                       <div>
                         <h5 className="font-black text-blue-900 text-sm uppercase tracking-wider">Lời giải chi tiết</h5>
                         <p className="text-blue-800 text-lg mt-2 font-medium italic leading-relaxed">{q.meaning}</p>
                       </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Nút điều hướng chân trang */}
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 z-40">
          <div className="bg-white/90 backdrop-blur-lg p-4 rounded-[2rem] shadow-2xl border border-blue-200 flex items-center justify-between gap-6">
             <button
               disabled={currentPage === 0}
               onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
               className={`px-6 py-4 rounded-2xl font-black flex items-center space-x-3 transition-all ${currentPage === 0 ? 'text-blue-200' : 'text-blue-600 hover:bg-blue-50 active:scale-90'}`}
             >
               <i className="fas fa-arrow-left"></i>
               <span className="hidden sm:inline">Quay lại</span>
             </button>

             <div className="text-center">
                <span className="text-[10px] font-black text-blue-300 block uppercase tracking-widest mb-1">Đang xem trang</span>
                <span className="text-blue-800 font-black text-xl">{currentPage + 1} <span className="text-blue-200 mx-1">/</span> {totalPages}</span>
             </div>

             {currentPage < totalPages - 1 ? (
               <button
                 onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                 className="px-10 py-4 bg-blue-900 text-white rounded-2xl font-black shadow-lg hover:bg-black active:scale-95 transition-all flex items-center space-x-3"
               >
                 <span>Trang {(currentPage + 2)}</span>
                 <i className="fas fa-arrow-right text-xs"></i>
               </button>
             ) : (
               <button
                 onClick={startNewRound}
                 className="px-10 py-4 bg-pink-500 text-white rounded-2xl font-black shadow-lg hover:bg-pink-600 active:scale-95 transition-all flex items-center space-x-3"
               >
                 <i className="fas fa-redo-alt text-xs"></i>
                 <span>Luyện tập lại</span>
               </button>
             )}
          </div>
        </div>
      </main>

      <footer className="py-16 bg-white/50 border-t border-blue-100 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-blue-400 text-xs font-black uppercase tracking-[0.3em]">Hệ thống Ninh Kiều &bull; Anh Văn 8 Mastery</p>
        </div>
      </footer>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
