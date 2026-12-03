import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { GoalStatus, Category } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useGoals } from '../context/GoalsContext';
import { formatWeekRange, parseWeekId, getNextWeekId } from '../utils/dateUtils';
import { CategoryIcon } from './CategoryIcon';
import { RoughDivider } from './RoughDivider';
import { RoughBorder } from './RoughBorder';
import { RoughButton } from './RoughButton';
import { IconButton } from './IconButton';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, onComplete }) => {
  const { t, language } = useLanguage();
  const { currentWeekId, currentWeekPlan, submitWeeklyReview } = useGoals();
  
  const { weekNumber, startDate, endDate } = parseWeekId(currentWeekId);
  const nextWeekId = getNextWeekId(currentWeekId);
  const nextWeekDetails = parseWeekId(nextWeekId);

  // Local state for evaluations during review
  const [evaluations, setEvaluations] = useState<Record<string, { status: GoalStatus; comment: string }>>({});
  const [generalReflection, setGeneralReflection] = useState(currentWeekPlan.generalReflection || '');
  const [carryOverIds, setCarryOverIds] = useState<string[]>([]);
  const [hoveredEvalButton, setHoveredEvalButton] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const initial: Record<string, { status: GoalStatus; comment: string }> = {};
      currentWeekPlan.goals.forEach(goal => {
        initial[goal.id] = {
          status: goal.status === 'pending' ? 'good' : goal.status,
          comment: goal.comment || ''
        };
      });
      setEvaluations(initial);
      setGeneralReflection(currentWeekPlan.generalReflection || '');
      setCarryOverIds([]);
    }
  }, [isOpen, currentWeekPlan]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleStatusChange = (goalId: string, status: GoalStatus) => {
    setEvaluations(prev => ({
      ...prev,
      [goalId]: {
        ...prev[goalId],
        status
      }
    }));
  };

  const handleCommentChange = (goalId: string, comment: string) => {
    setEvaluations(prev => ({
      ...prev,
      [goalId]: {
        ...prev[goalId],
        comment
      }
    }));
  };

  const toggleCarryOver = (goalId: string) => {
    setCarryOverIds(prev => 
      prev.includes(goalId) ? prev.filter(id => id !== goalId) : [...prev, goalId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const goalEvalArray = currentWeekPlan.goals.map(goal => ({
      goalId: goal.id,
      status: evaluations[goal.id]?.status || 'good',
      comment: evaluations[goal.id]?.comment || ''
    }));

    submitWeeklyReview(
      currentWeekId,
      goalEvalArray,
      carryOverIds,
      generalReflection
    );

    onClose();
    onComplete?.();
  };

  const getCategoryIcon = (cat: Category, status?: GoalStatus) => {
    return <CategoryIcon category={cat} status={status} size={28} className="w-7 h-7 object-contain" />;
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#332B25]/45 backdrop-blur-xs animate-fade-in"
    >
      <div className="relative w-full max-w-2xl bg-[#FCF9F4] rounded-t-2xl sm:rounded-2xl shadow-pencil-lg h-[92dvh] sm:h-auto sm:max-h-[88dvh] flex flex-col overflow-hidden animate-slide-up sm:animate-scale-in">
        
        {/* Header */}
        <div className="relative px-4 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0 bg-[#F7F1E7]/75">
          <div className="relative z-10 flex items-center gap-3">
            <div>
              <h3 className="text-xl sm:text-2xl font-hand font-bold tracking-wide text-[#3B322C] leading-[1.7] py-0.5">
                {t.reviewModal.title}
              </h3>
              <p className="text-xs text-[#7A6F66] font-sans">
                {t.week} {weekNumber} • {formatWeekRange(startDate, endDate, language)}
              </p>
            </div>
          </div>
          <IconButton
            onClick={onClose}
            title={t.actions.cancel || 'Schließen'}
            aria-label="Schließen"
            variant="ghost"
            size="md"
            className="relative z-10"
          >
            <X className="w-4 h-4 stroke-[2]" />
          </IconButton>
        </div>

        <RoughDivider color="#7A6A5E" opacity={0.24} seed={301} />

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 overscroll-contain">
            <p className="text-sm sm:text-base text-[#7A6F66] font-sans">
              {t.reviewModal.description}
            </p>

            {/* Section 1: Evaluate Goals */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#7A6F66] font-sans">
                {t.reviewModal.step1Title}
              </h4>

              {currentWeekPlan.goals.length === 0 ? (
                <div className="p-5 bg-[#F3EDE2]/60 rounded-xl border border-dashed border-[#8C7E72]/35 text-[#7A6F66] text-base text-center font-hand">
                  Für diese Woche wurden keine Ziele hinterlegt.
                </div>
              ) : (
                <div className="space-y-4">
                  {currentWeekPlan.goals.map((goal, idx) => {
                    const currentEval = evaluations[goal.id] || { status: 'good', comment: '' };
                    const isCarried = carryOverIds.includes(goal.id);

                    return (
                      <div key={goal.id} className="space-y-3">
                        <div className="relative flex flex-col gap-2.5 overflow-visible">
                          {/* Goal Item Description */}
                          <div className="relative z-10 flex items-center gap-2.5">
                            <span className="shrink-0 flex items-center justify-center">
                              {getCategoryIcon(goal.category, currentEval.status)}
                            </span>
                            <span className="text-sm font-sans text-[#332B25] flex-1 leading-relaxed">
                              {goal.description}
                            </span>
                          </div>

                          {/* Status Radio Buttons (Good / Partly / Poor) — rectangular rough-border buttons */}
                          <div className="relative z-10 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(goal.id, 'good')}
                              onMouseEnter={() => setHoveredEvalButton(`${goal.id}-good`)}
                              onMouseLeave={() => setHoveredEvalButton(null)}
                              className={`group relative py-1.5 px-3 rounded-none border-0 text-xs font-sans font-semibold inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[32px] transition-colors duration-150 active:opacity-85 overflow-visible ${
                                currentEval.status === 'good'
                                  ? 'bg-[#1F7A3A] text-white'
                                  : 'bg-[#F3EDE2]/80 hover:bg-[#E7F3EA] text-[#5C524B]'
                              }`}
                            >
                              <RoughBorder
                                color={currentEval.status === 'good' ? '#145928' : '#1F7A3A'}
                                width={1.2}
                                roughness={1.35}
                                bowing={1.1}
                                opacity={hoveredEvalButton === `${goal.id}-good` ? 0.96 : currentEval.status === 'good' ? 0.78 : 0.35}
                                seed={401}
                                traceActive={hoveredEvalButton === `${goal.id}-good`}
                                traceDuration={320}
                              />
                              <CategoryIcon category={goal.category} variant="achieved" size={16} className="w-4 h-4 shrink-0 relative z-10" />
                              <span className="relative z-10 truncate">{t.status.good}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(goal.id, 'partly')}
                              onMouseEnter={() => setHoveredEvalButton(`${goal.id}-partly`)}
                              onMouseLeave={() => setHoveredEvalButton(null)}
                              className={`group relative py-1.5 px-3 rounded-none border-0 text-xs font-sans font-semibold inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[32px] transition-colors duration-150 active:opacity-85 overflow-visible ${
                                currentEval.status === 'partly'
                                  ? 'bg-[#C97A00] text-white'
                                  : 'bg-[#F3EDE2]/80 hover:bg-[#FEF2D6] text-[#5C524B]'
                              }`}
                            >
                              <RoughBorder
                                color={currentEval.status === 'partly' ? '#8A5200' : '#C97A00'}
                                width={1.2}
                                roughness={1.35}
                                bowing={1.1}
                                opacity={hoveredEvalButton === `${goal.id}-partly` ? 0.96 : currentEval.status === 'partly' ? 0.78 : 0.35}
                                seed={402}
                                traceActive={hoveredEvalButton === `${goal.id}-partly`}
                                traceDuration={320}
                              />
                              <CategoryIcon category={goal.category} variant="partial" size={16} className="w-4 h-4 shrink-0 relative z-10" />
                              <span className="relative z-10 truncate">{t.status.partly}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(goal.id, 'poor')}
                              onMouseEnter={() => setHoveredEvalButton(`${goal.id}-poor`)}
                              onMouseLeave={() => setHoveredEvalButton(null)}
                              className={`group relative py-1.5 px-3 rounded-none border-0 text-xs font-sans font-semibold inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[32px] transition-colors duration-150 active:opacity-85 overflow-visible ${
                                currentEval.status === 'poor'
                                  ? 'bg-[#C62828] text-white'
                                  : 'bg-[#F3EDE2]/80 hover:bg-[#FCE4E4] text-[#5C524B]'
                              }`}
                            >
                              <RoughBorder
                                color={currentEval.status === 'poor' ? '#8E1919' : '#C62828'}
                                width={1.2}
                                roughness={1.35}
                                bowing={1.1}
                                opacity={hoveredEvalButton === `${goal.id}-poor` ? 0.96 : currentEval.status === 'poor' ? 0.78 : 0.35}
                                seed={403}
                                traceActive={hoveredEvalButton === `${goal.id}-poor`}
                                traceDuration={320}
                              />
                              <CategoryIcon category={goal.category} variant="not_achieved" size={16} className="w-4 h-4 shrink-0 relative z-10" />
                              <span className="relative z-10 truncate">{t.status.poor}</span>
                            </button>
                          </div>

                          {/* Optional Goal Comment — hand-drawn notebook line */}
                          <div className="relative z-10 w-full">
                            <input
                              type="text"
                              value={currentEval.comment}
                              onChange={(e) => handleCommentChange(goal.id, e.target.value)}
                              placeholder="Kurze Reflexion notieren..."
                              className="w-full text-xs sm:text-sm px-2.5 py-2 rounded-t-md border-0 bg-[#F7F1E7]/55 text-[#3B322C] placeholder-[#8C7E72] focus:outline-none font-sans"
                            />
                            <RoughDivider color="#8A6A46" opacity={0.4} seed={420 + idx} />
                          </div>

                          {/* Carry over toggle */}
                          <div className="relative z-10 flex items-center justify-between text-xs">
                            <label className="flex items-center gap-2.5 cursor-pointer select-none text-[#7A6F66] py-1 font-sans">
                              <input
                                type="checkbox"
                                checked={isCarried}
                                onChange={() => toggleCarryOver(goal.id)}
                                className="w-4 h-4 rounded-xs border-[#8C7E72]/50 accent-[#3B322C]"
                              />
                              <span>{t.actions.carryOver} (KW {nextWeekDetails.weekNumber})</span>
                            </label>
                          </div>
                        </div>

                        {idx < currentWeekPlan.goals.length - 1 && (
                          <RoughDivider color="#8C7E72" opacity={0.22} seed={310 + idx} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <RoughDivider color="#8C7E72" opacity={0.25} seed={305} />

            {/* Section 2: General Weekly Reflection */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#7A6F66] font-sans">
                {t.actions.addReflection}
              </h4>
              <div className="w-full">
                <textarea
                  value={generalReflection}
                  onChange={(e) => setGeneralReflection(e.target.value)}
                  placeholder={t.reviewModal.generalReflectionPlaceholder}
                  rows={3}
                  className="w-full text-sm p-3 rounded-t-md border-0 bg-[#F7F1E7]/55 text-[#3B322C] placeholder-[#8C7E72] focus:outline-none font-sans leading-relaxed"
                />
                <RoughDivider color="#8A6A46" opacity={0.4} seed={308} />
              </div>
            </div>
          </div>

          <RoughDivider color="#7A6A5E" opacity={0.2} seed={309} />

          {/* Sticky Submit Action Bar */}
          <div className="p-3.5 sm:p-4 bg-[#F7F1E7]/90 flex items-center justify-between gap-3 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom,0px))]">
            <RoughButton
              type="button"
              onClick={onClose}
              variant="secondary"
              size="md"
            >
              <span>{t.actions.cancel}</span>
            </RoughButton>
            <RoughButton
              type="submit"
              variant="primary"
              size="md"
              seed={66}
            >
              <span className="truncate">{t.reviewModal.finishButton}</span>
            </RoughButton>
          </div>
        </form>
      </div>
    </div>
  );
};
