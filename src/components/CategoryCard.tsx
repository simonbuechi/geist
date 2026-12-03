import React, { useState } from 'react';
import {
  Plus,
  Check,
  X
} from 'lucide-react';
import type { Category } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useGoals } from '../context/GoalsContext';
import { GoalItem } from './GoalItem';
import { CategoryIcon } from './CategoryIcon';
import { RoughBorder } from './RoughBorder';
import { RoughBackground } from './RoughBackground';
import { SectionIconBackdrop } from './SectionIconBackdrop';
import { RoughDivider } from './RoughDivider';
import { IconButton } from './IconButton';
import { RoughButton } from './RoughButton';
import { RoughHoverBorder } from './RoughHoverBorder';
import { RoughNotationHighlight } from './RoughNotationHighlight';

interface CategoryCardProps {
  category: Category;
}

interface CategoryPencilTheme {
  iconBaseHex: string;
  titleColor: string;
  pencilHex: string;
  badgeClass: string;
  focusBorder: string;
  seed: number;
}

const categoryThemes: Record<Category, CategoryPencilTheme> = {
  body: {
    // Rich colored-pencil red (luminous bright backdrop distinct from buttons)
    iconBaseHex: '#FFF5F3',
    titleColor: 'text-[#C43E35]',
    pencilHex: '#C43E35',
    badgeClass: 'bg-[#F7E2DF] text-[#7A1D16]',
    focusBorder: 'focus:border-[#C43E35]',
    seed: 101,
  },
  mind: {
    // Rich colored-pencil blue (luminous bright backdrop distinct from buttons)
    iconBaseHex: '#F2F8FE',
    titleColor: 'text-[#2D6391]',
    pencilHex: '#2D6391',
    badgeClass: 'bg-[#DFECF7] text-[#143757]',
    focusBorder: 'focus:border-[#2D6391]',
    seed: 102,
  },
  soul: {
    // Rich colored-pencil green (luminous bright backdrop distinct from buttons)
    iconBaseHex: '#F1FBF4',
    titleColor: 'text-[#2E7847]',
    pencilHex: '#2E7847',
    badgeClass: 'bg-[#DDF0E2] text-[#134224]',
    focusBorder: 'focus:border-[#2E7847]',
    seed: 103,
  },
};

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const { t } = useLanguage();
  const {
    currentWeekPlan,
    addGoal,
    updateGoal,
    deleteGoal
  } = useGoals();

  const [isAdding, setIsAdding] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');
  const [isEmptyHovered, setIsEmptyHovered] = useState(false);

  const categoryGoals = currentWeekPlan.goals.filter(g => g.category === category);
  const categoryInfo = t.categories[category];
  const theme = categoryThemes[category];
  const goodCount = categoryGoals.filter(g => g.status === 'good').length;
  const isFinished = Boolean(currentWeekPlan.reviewedAt);

  const handleAddGoal = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (newGoalText.trim()) {
      addGoal(category, newGoalText.trim());
      setNewGoalText('');
      setIsAdding(false);
    }
  };

  return (
    <section
      aria-label={categoryInfo.title}
      className="relative flex flex-col h-full notebook-sheet rounded-xs overflow-visible"
    >
      {/* Warm dark beige single-stroke hand-sketched perimeter border */}
      <RoughBorder
        color="#8F775C"
        width={2.0}
        roughness={1.65}
        bowing={1.45}
        opacity={0.72}
        seed={theme.seed}
      />

      {/* Category Notebook Header */}
      <div className="relative px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2.5 overflow-visible bg-transparent">
        <div className="relative z-10 flex items-center gap-3 sm:gap-3.5 overflow-visible min-w-0">
          <div className="relative shrink-0 w-14 h-14 sm:w-[72px] sm:h-[72px] flex items-center justify-center overflow-visible">
            <SectionIconBackdrop
              baseFill={theme.iconBaseHex}
              fill={theme.pencilHex}
              hachureAngle={-36}
              hachureGap={5.2}
              fillWeight={1.5}
              roughness={1.9}
              bowing={1.4}
              opacity={0.2}
              seed={theme.seed + 15}
            />
            <CategoryIcon
              category={category}
              variant="base"
              size={80}
              className="relative z-10 w-11 h-11 sm:w-14 sm:h-14 brightness-[0.76] contrast-[1.18] drop-shadow-[0_1px_2px_rgba(40,30,22,0.16)]"
            />
          </div>
          <div className="flex items-center gap-2 overflow-visible">
            <RoughNotationHighlight
              type="box"
              trigger="click"
              color={theme.pencilHex}
              strokeWidth={1.4}
              padding={[3, 6, 6, 6]}
              className="cursor-pointer"
            >
              <h2 className={`text-xl sm:text-2xl font-hand font-bold tracking-normal ${theme.titleColor} leading-[1.7] pt-0.5 pb-1.5 px-1 select-none`}>
                {categoryInfo.title}
              </h2>
            </RoughNotationHighlight>
            <span className={`text-2xs px-2 py-0.5 rounded-full font-sans font-semibold ${theme.badgeClass}`}>
              {categoryGoals.length}
            </span>
          </div>
        </div>

        {/* Quick Add Button - only for unfinished weeks */}
        {!isFinished && (
          <IconButton
            onClick={() => setIsAdding(!isAdding)}
            title={isAdding ? t.actions.cancel : t.actions.addGoal}
            aria-label={isAdding ? t.actions.cancel : t.actions.addGoal}
            tone={category}
            size="md"
            className="relative z-10"
          >
            {isAdding ? <X className="w-4 h-4 stroke-[2]" /> : <Plus className="w-4 h-4 stroke-[2.2]" />}
          </IconButton>
        )}
      </div>

      <RoughDivider
        color="#8F775C"
        strokeWidth={1.65}
        opacity={0.6}
        seed={theme.seed + 10}
      />

      {/* Notebook Ruled Page Body */}
      <div className="px-4 py-3 sm:px-5 sm:py-4 flex-1 flex flex-col gap-1 overflow-y-auto relative z-10">
        {/* Inline Add Form - Subtle Notebook Entry */}
        {isAdding && !isFinished && (
          <form
            onSubmit={handleAddGoal}
            className="relative p-3 mb-2 rounded-lg bg-[#F7F1E7]/85 flex flex-col gap-2.5 animate-slide-up overflow-visible"
          >
            <div className="relative z-10 w-full">
              <textarea
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                placeholder={categoryInfo.placeholder}
                rows={2}
                autoFocus
                className="w-full text-sm px-2 py-1.5 bg-transparent border-0 text-[#3B322C] placeholder-[#9A8D82] focus:outline-none font-sans leading-relaxed resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddGoal();
                  }
                }}
              />
              <RoughDivider color={theme.pencilHex} opacity={0.45} seed={theme.seed + 30} />
            </div>
            <div className="relative z-10 flex items-center justify-end gap-2">
              <RoughButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsAdding(false)}
              >
                <span>{t.actions.cancel}</span>
              </RoughButton>
              <RoughButton
                type="submit"
                variant="primary"
                size="sm"
                disabled={!newGoalText.trim()}
                seed={55}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.3]" />
                <span>{t.actions.save}</span>
              </RoughButton>
            </div>
          </form>
        )}

        {categoryGoals.length === 0 && !isAdding ? (
          isFinished ? (
            <div className="flex-1 min-h-[120px] flex flex-col items-center justify-center p-6 text-center">
              <p className="text-sm text-[#9A8D82] font-sans max-w-[210px]">
                {t.emptyCategory}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              onMouseEnter={() => setIsEmptyHovered(true)}
              onMouseLeave={() => setIsEmptyHovered(false)}
              className="flex-1 min-h-[140px] w-full flex flex-col items-center justify-center p-6 my-1 border-0 rounded-2xl cursor-pointer group text-center"
            >
              <div className={`relative w-10 h-10 rounded-full ${theme.badgeClass} transition-colors duration-150 flex items-center justify-center mb-2 overflow-visible`}>
                <RoughBackground
                  shape="circle"
                  fillStyle="hachure"
                  fill={theme.pencilHex}
                  stroke="transparent"
                  strokeWidth={0}
                  hachureAngle={-41}
                  hachureGap={3.0}
                  fillWeight={1.15}
                  roughness={0.75}
                  opacity={0.22}
                  seed={theme.seed + 20}
                  className="rounded-full"
                />
                <RoughHoverBorder
                  active={isEmptyHovered}
                  type="circle"
                  color={theme.pencilHex}
                  strokeWidth={1.3}
                  padding={1}
                  animationDuration={320}
                />
                <Plus className="w-4 h-4 stroke-[2.2] relative z-10" />
              </div>
              <p className="text-xs sm:text-sm text-[#6E6258] font-sans max-w-[210px]">
                {t.emptyCategory}
              </p>
            </button>
          )
        ) : (
          <div className="flex flex-col">
            {categoryGoals.map((goal, idx) => (
              <GoalItem
                key={goal.id}
                goal={goal}
                category={category}
                isReadOnly={isFinished}
                isLast={idx === categoryGoals.length - 1}
                onUpdate={(desc) => updateGoal(goal.id, desc)}
                onDelete={() => deleteGoal(goal.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Notebook Sheet Footer (shown when goals are reviewed and completed) */}
      {!isAdding && categoryGoals.length > 0 && goodCount > 0 && (
        <div className="px-4 py-2 bg-transparent flex items-center justify-end text-2xs relative z-10">
          <span className="text-2xs font-sans font-semibold text-[#145928]">
            {goodCount} / {categoryGoals.length} {t.stats.goalsCompleted}
          </span>
        </div>
      )}
    </section>
  );
};
