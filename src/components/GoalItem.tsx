import React, { useState, useMemo } from 'react';
import {
  Check,
  X,
  Trash2,
  Edit3,
  Quote
} from 'lucide-react';
import type { Goal, Category } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { CategoryIcon } from './CategoryIcon';
import { IconButton } from './IconButton';
import { RoughDivider } from './RoughDivider';

interface GoalItemProps {
  goal: Goal;
  category?: Category;
  isReadOnly?: boolean;
  isLast?: boolean;
  onUpdate: (desc: string) => void;
  onDelete: () => void;
}

const categoryAccents: Record<Category, { bulletBorder: string; bulletFill: string; quoteColor: string; focusBorder: string }> = {
  body: {
    bulletBorder: 'border-[#C43E35]',
    bulletFill: 'bg-[#C43E35]/28',
    quoteColor: 'text-[#C43E35]',
    focusBorder: 'focus:border-[#C43E35]',
  },
  mind: {
    bulletBorder: 'border-[#2D6391]',
    bulletFill: 'bg-[#2D6391]/28',
    quoteColor: 'text-[#2D6391]',
    focusBorder: 'focus:border-[#2D6391]',
  },
  soul: {
    bulletBorder: 'border-[#2E7847]',
    bulletFill: 'bg-[#2E7847]/28',
    quoteColor: 'text-[#2E7847]',
    focusBorder: 'focus:border-[#2E7847]',
  },
};

export const GoalItem: React.FC<GoalItemProps> = ({
  goal,
  category = goal.category,
  isReadOnly = false,
  isLast = false,
  onUpdate,
  onDelete
}) => {
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(goal.description);
  const [isActionsOpen, setIsActionsOpen] = useState(false);

  const handleSaveEdit = () => {
    if (editText.trim() && editText !== goal.description) {
      onUpdate(editText.trim());
    }
    setIsEditing(false);
    setIsActionsOpen(false);
  };

  const cat = category || goal.category;
  const accent = categoryAccents[cat];

  // Deterministic seed from goal id for unique hand-drawn divider line
  const dividerSeed = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < goal.id.length; i++) {
      hash = (hash << 5) - hash + goal.id.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) % 1000 + 1;
  }, [goal.id]);

  // Strong, immediately clear review outcome badges
  const getStatusBadge = () => {
    switch (goal.status) {
      case 'good':
        return {
          icon: <CategoryIcon category={cat} status="good" size={24} className="w-6 h-6 object-contain" />,
          label: t.status.good,
          classes: 'bg-[#D5EFE0] text-[#145928] border border-[#1F7A3A]/65',
        };
      case 'partly':
        return {
          icon: <CategoryIcon category={cat} status="partly" size={24} className="w-6 h-6 object-contain" />,
          label: t.status.partly,
          classes: 'bg-[#FDE7B2] text-[#7A4800] border border-[#C97A00]/70',
        };
      case 'poor':
        return {
          icon: <CategoryIcon category={cat} status="poor" size={24} className="w-6 h-6 object-contain" />,
          label: t.status.poor,
          classes: 'bg-[#FAD4D4] text-[#8E1919] border border-[#C62828]/70',
        };
      default:
        return null;
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div
      className={`group relative pt-2.5 pb-1 px-1 transition-colors rounded-sm ${
        isActionsOpen ? 'bg-[#F7F1E6]/70 sm:bg-transparent' : 'hover:bg-[#F7F1E6]/50'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-2.5 relative z-10 pb-2">
        {/* Left Journal Bullet / Status Marker + Goal Text */}
        {isEditing ? (
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="w-full">
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveEdit();
                  if (e.key === 'Escape') {
                    setIsEditing(false);
                    setIsActionsOpen(false);
                  }
                }}
                autoFocus
                className="w-full text-sm px-2 py-1.5 bg-[#F8F3EB]/70 border-0 text-[#3B322C] font-sans focus:outline-none"
              />
              <RoughDivider color="#8F775C" strokeWidth={1.6} opacity={0.7} seed={dividerSeed + 5} />
            </div>
            <div className="flex items-center justify-end gap-1.5 shrink-0">
              <IconButton
                onClick={handleSaveEdit}
                title={t.actions.save}
                aria-label={t.actions.save}
                tone={cat}
                size="sm"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.2]" />
              </IconButton>
              <IconButton
                onClick={() => {
                  setIsEditing(false);
                  setIsActionsOpen(false);
                }}
                title={t.actions.cancel}
                aria-label={t.actions.cancel}
                tone={cat}
                size="sm"
              >
                <X className="w-3.5 h-3.5 stroke-[2.2]" />
              </IconButton>
            </div>
          </div>
        ) : (
          <div
            onClick={() => {
              if (!isReadOnly) {
                setIsActionsOpen((prev) => !prev);
              }
            }}
            className={`flex items-start gap-2.5 flex-1 min-w-0 ${!isReadOnly ? 'cursor-pointer sm:cursor-default' : ''}`}
          >
            {/* Hand-drawn bullet journal dot or status icon */}
            <div className="mt-1.5 shrink-0 flex items-center justify-center">
              {statusBadge ? (
                <span className="inline-flex items-center justify-center">
                  {statusBadge.icon}
                </span>
              ) : (
                <span
                  className={`w-2.5 h-2.5 rounded-full border-[1.5px] ${accent.bulletBorder} ${accent.bulletFill} inline-block`}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-sans font-normal leading-relaxed text-[#3B322C] break-words">
                {goal.description}
              </p>

              {/* Optional Review Status Stamp or Handwritten Reflection Note */}
              {(statusBadge || goal.comment) && (
                <div className="flex flex-col gap-1 mt-1.5">
                  {statusBadge && (
                    <div className="flex items-center">
                      <span
                        className={`px-2 py-0.5 rounded-full inline-flex items-center gap-1 font-sans font-semibold text-2xs ${statusBadge.classes}`}
                      >
                        <span>{statusBadge.label}</span>
                      </span>
                    </div>
                  )}
                  {goal.comment && (
                    <div className="flex items-start gap-1.5 text-[#6E6258] font-hand text-base sm:text-lg leading-snug pt-0.5">
                      <Quote className={`w-3 h-3 ${accent.quoteColor} shrink-0 mt-1 opacity-75`} />
                      <span>{goal.comment}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action icons (Edit / Delete) — tap goal to reveal on mobile, hover on desktop */}
        {!isEditing && !isReadOnly && (
          <div
            className={`${
              isActionsOpen ? 'flex' : 'hidden sm:flex'
            } items-center justify-end gap-2 sm:gap-1 pl-5 sm:pl-0 shrink-0 sm:opacity-55 sm:group-hover:opacity-100 transition-opacity`}
          >
            <IconButton
              onClick={() => {
                setEditText(goal.description);
                setIsEditing(true);
              }}
              title={t.actions.edit}
              aria-label={t.actions.edit}
              tone={cat}
              size="sm"
            >
              <Edit3 className="w-3.5 h-3.5 stroke-[1.9]" />
            </IconButton>
            <IconButton
              onClick={() => {
                if (window.confirm(t.actions.deleteConfirm)) {
                  onDelete();
                }
              }}
              title={t.actions.delete}
              aria-label={t.actions.delete}
              tone={cat}
              size="sm"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[1.9]" />
            </IconButton>
          </div>
        )}
      </div>

      {/* Hand-sketched dark beige pencil rule line separating notebook rows */}
      {!isLast && (
        <RoughDivider
          color="#9C8468"
          strokeWidth={1.4}
          roughness={1.5}
          bowing={1.3}
          opacity={0.52}
          seed={dividerSeed}
        />
      )}
    </div>
  );
};
