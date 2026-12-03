import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  CheckCircle2, 
  MinusCircle, 
  XCircle,
  History,
  ArrowLeft,
  Quote
} from 'lucide-react';
import { useGoals } from '../context/GoalsContext';
import { useLanguage } from '../context/LanguageContext';
import { parseWeekId, formatWeekRange } from '../utils/dateUtils';
import type { Category, GoalStatus } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { IconButton } from './IconButton';
import { RoughBorder } from './RoughBorder';
import { RoughBackground } from './RoughBackground';
import { RoughDivider } from './RoughDivider';
import { RoughButton } from './RoughButton';

interface HistoryViewProps {
  onClose: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onClose }) => {
  const { t, language } = useLanguage();
  const { allWeekPlans, selectWeek } = useGoals();
  const [expandedWeekId, setExpandedWeekId] = useState<string | null>(null);

  // Sort week plans in descending order (newest first)
  const sortedPlans = Object.values(allWeekPlans).sort((a, b) => {
    return b.id.localeCompare(a.id);
  });

  const getCategoryIcon = (category: Category) => {
    return <CategoryIcon category={category} variant="base" size={18} className="w-4.5 h-4.5 object-contain" />;
  };

  const getGoalStatusIcon = (category: Category, status: GoalStatus) => {
    switch (status) {
      case 'good':
      case 'partly':
      case 'poor':
        return <CategoryIcon category={category} status={status} size={18} className="w-4.5 h-4.5 object-contain" />;
      default:
        return <div className="w-2.5 h-2.5 rounded-full bg-[#8C7E72]/40 mt-1.5" />;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-1 sm:px-2 py-2 sm:py-4 space-y-5 animate-fade-in pb-20 md:pb-6">
      {/* Header Bar with notebook sheet styling */}
      <div className="relative flex items-center justify-between gap-3 p-4 sm:p-5 bg-[#FDFBF7]/45 shadow-notebook overflow-visible">
        <RoughBorder width={1.9} color="#8F775C" opacity={0.7} seed={601} />
        <div className="relative z-10 flex items-center gap-3.5">
          <IconButton
            onClick={onClose}
            title={t.actions.cancel || 'Zurück'}
            aria-label="Zurück"
            variant="default"
            size="md"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
          </IconButton>
          <div>
            <h2 className="text-xl sm:text-2xl font-hand font-bold text-[#3B322C] leading-[1.7] py-0.5 tracking-wide">
              {t.historyTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#7A6F66] font-sans">
              Deine bisherigen Wochen und Notizen im Rückblick
            </p>
          </div>
        </div>
      </div>

      {sortedPlans.length === 0 ? (
        <div className="relative p-10 sm:p-14 text-center bg-[#FDFBF7]/45 shadow-notebook space-y-2.5 overflow-visible">
          <RoughBorder width={1.9} color="#8F775C" opacity={0.7} seed={602} />
          <History className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-[#8C7E72] stroke-[1.8]" />
          <h3 className="text-xl sm:text-2xl font-sans font-semibold text-[#332B25]">
            {t.historyView.noHistoryYet}
          </h3>
          <p className="text-xs sm:text-sm text-[#7A6F66] max-w-sm mx-auto font-sans">
            {t.historyView.noHistorySub}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {sortedPlans.map((plan, idx) => {
            const { weekNumber, year, startDate, endDate } = parseWeekId(plan.id);
            const isExpanded = expandedWeekId === plan.id;
            const goals = plan.goals || [];
            const goodCount = goals.filter(g => g.status === 'good').length;
            const partlyCount = goals.filter(g => g.status === 'partly').length;
            const poorCount = goals.filter(g => g.status === 'poor').length;

            const outcomeTier: 'green' | 'yellow' | 'red' | 'pending' = !plan.reviewedAt
              ? 'pending'
              : goals.length > 0 && goodCount / goals.length > 0.5
              ? 'green'
              : goals.length > 0 && poorCount / goals.length > 0.5
              ? 'red'
              : 'yellow';

            const tierStyles = {
              green: {
                cardBg: 'bg-[#E2F4E7]/85',
                hoverBg: 'hover:bg-[#D5EFE0]/65',
                borderColor: '#1F7A3A',
                borderWidth: 1.45,
                borderOpacity: 0.82,
                weekPill: 'bg-[#1F7A3A] text-white',
                badge: 'bg-[#D5EFE0] text-[#145928] border border-[#1F7A3A]/65',
                label: t.status.good,
              },
              yellow: {
                cardBg: 'bg-[#FEF2D6]/85',
                hoverBg: 'hover:bg-[#FDE7B2]/65',
                borderColor: '#C97A00',
                borderWidth: 1.45,
                borderOpacity: 0.82,
                weekPill: 'bg-[#C97A00] text-white',
                badge: 'bg-[#FDE7B2] text-[#7A4800] border border-[#C97A00]/70',
                label: t.status.partly,
              },
              red: {
                cardBg: 'bg-[#FCE4E4]/85',
                hoverBg: 'hover:bg-[#FAD4D4]/65',
                borderColor: '#C62828',
                borderWidth: 1.45,
                borderOpacity: 0.82,
                weekPill: 'bg-[#C62828] text-white',
                badge: 'bg-[#FAD4D4] text-[#8E1919] border border-[#C62828]/70',
                label: t.status.poor,
              },
              pending: {
                cardBg: 'bg-[#FDFBF7]/45',
                hoverBg: 'hover:bg-[#F3EDE2]/45',
                borderColor: '#8F775C',
                borderWidth: 1.9,
                borderOpacity: 0.7,
                weekPill: 'bg-[#EFE6D8] text-[#3B322C]',
                badge: '',
                label: '',
              },
            }[outcomeTier];

            return (
              <div
                key={plan.id}
                className={`relative ${tierStyles.cardBg} shadow-notebook overflow-visible`}
              >
                <RoughBorder
                  width={tierStyles.borderWidth}
                  color={tierStyles.borderColor}
                  opacity={tierStyles.borderOpacity}
                  seed={610 + idx}
                />

                {/* Week summary header */}
                <div
                  onClick={() => setExpandedWeekId(isExpanded ? null : plan.id)}
                  className={`relative z-10 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${tierStyles.hoverBg}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`px-3 py-1 rounded-full ${tierStyles.weekPill} font-sans font-semibold text-sm flex items-center justify-center shrink-0 whitespace-nowrap`}>
                      {t.week} {weekNumber}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base sm:text-lg font-sans font-semibold text-[#3B322C] flex items-center gap-2 flex-wrap">
                        <span>{t.week} {weekNumber} ({year})</span>
                        {plan.reviewedAt && (
                          <span className={`text-2xs px-2 py-0.5 rounded-full font-sans font-semibold whitespace-nowrap ${tierStyles.badge}`}>
                            {tierStyles.label}
                          </span>
                        )}
                      </h4>
                      <p className="text-xs text-[#6E6258] truncate font-sans">
                        {formatWeekRange(startDate, endDate, language)}
                      </p>
                    </div>
                  </div>

                  {/* Goal Outcome Pills */}
                  <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
                    <div className="flex items-center gap-1.5 text-xs font-sans font-semibold">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D5EFE0] text-[#145928]">
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.3]" />
                        {goodCount}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDE7B2] text-[#7A4800]">
                        <MinusCircle className="w-3.5 h-3.5 stroke-[2.3]" />
                        {partlyCount}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAD4D4] text-[#8E1919]">
                        <XCircle className="w-3.5 h-3.5 stroke-[2.3]" />
                        {poorCount}
                      </span>
                    </div>

                    <div className="px-2.5 py-0.5 rounded-full bg-[#FDFBF7]/80 text-2xs font-sans font-semibold text-[#5C524B]">
                      {goals.length} {t.historyView.totalGoals}
                    </div>

                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#5C524B] stroke-[2.2]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#5C524B] stroke-[2.2]" />
                    )}
                  </div>
                </div>

                {/* Expanded Detailed Breakdown */}
                {isExpanded && (
                  <div className="relative z-10 px-4 sm:px-5 pb-5 pt-1 space-y-4 animate-slide-up">
                    <RoughDivider color="#8C7E72" opacity={0.25} seed={600 + idx} />

                    {/* General Reflection if available */}
                    {plan.generalReflection && (
                      <div className="p-3.5 rounded-lg bg-[#FAF4E8]/80 flex items-start gap-2.5">
                        <Quote className="w-4 h-4 text-[#B88028] shrink-0 mt-0.5" />
                        <p className="text-sm sm:text-base text-[#5C524B] font-hand leading-relaxed">
                          &ldquo;{plan.generalReflection}&rdquo;
                        </p>
                      </div>
                    )}

                    {/* Goals List organized by Dimension */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(['body', 'mind', 'soul'] as Category[]).map((cat, catIdx) => {
                        const catGoals = goals.filter(g => g.category === cat);
                        const catStyles: Record<Category, { hex: string; title: string }> = {
                          body: { hex: '#C43E35', title: 'text-[#C43E35]' },
                          mind: { hex: '#2D6391', title: 'text-[#2D6391]' },
                          soul: { hex: '#2E7847', title: 'text-[#2E7847]' },
                        };

                        return (
                          <div key={cat} className="relative p-3.5 rounded-lg bg-[#FDFBF7]/35 space-y-2.5 overflow-hidden">
                            <RoughBackground
                              fill={catStyles[cat].hex}
                              fillStyle="hachure"
                              hachureAngle={-38}
                              hachureGap={6.5}
                              fillWeight={1.0}
                              roughness={0.85}
                              opacity={0.13}
                              stroke="transparent"
                              strokeWidth={0}
                              seed={640 + idx * 10 + catIdx}
                            />
                            <div className={`relative z-10 flex items-center gap-1.5 font-sans font-semibold text-base ${catStyles[cat].title}`}>
                              {getCategoryIcon(cat)}
                              <span className="capitalize">{t.categories[cat].title}</span>
                              <span className="text-xs text-[#7A6F66] font-sans font-normal">({catGoals.length})</span>
                            </div>
                            {catGoals.length === 0 ? (
                              <p className="relative z-10 text-sm text-[#7A6F66] font-hand">Keine Notizen</p>
                            ) : (
                              <div className="relative z-10 space-y-2">
                                {catGoals.map(g => (
                                  <div key={g.id} className="p-2.5 rounded-md bg-[#FDFBF7]/45 text-xs sm:text-sm flex items-start gap-2">
                                    <span className="shrink-0 mt-0.5">{getGoalStatusIcon(g.category, g.status)}</span>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[#332B25] font-sans leading-snug break-words">
                                        {g.description}
                                      </p>
                                      {g.comment && (
                                        <p className="text-sm text-[#7A6F66] font-hand mt-0.5">
                                          &ldquo;{g.comment}&rdquo;
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Switch to this week button */}
                    <div className="flex justify-end pt-1">
                      <RoughButton
                        onClick={() => {
                          selectWeek(plan.id);
                          onClose();
                        }}
                        variant="primary"
                        size="md"
                        seed={700 + idx}
                        className="w-full sm:w-auto"
                      >
                        <span>
                          Diese Woche öffnen & bearbeiten →
                        </span>
                      </RoughButton>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
