import React, { useEffect } from 'react';
import { Flame, Shield, Skull, Sparkles, Swords } from 'lucide-react';
import { resolveCardArt } from '../../assets/assetManifest';
import type { Card } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

interface NorseCardProps {
  card: Card;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  disabled?: boolean;
  draggable?: boolean;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent, card: Card) => void;
  disableInspector?: boolean;
  className?: string;
}

const TYPE_STYLES: Record<
  Card['type'],
  { border: string; headerBg: string; badgeBg: string; label: string }
> = {
  battle: {
    border: 'border-crimson-500/80',
    headerBg: 'from-[#6b1e16] to-[#3d110d]',
    badgeBg: 'bg-crimson-700 text-parchment-100',
    label: 'BATTLE',
  },
  upgrade: {
    border: 'border-bronze-400/85',
    headerBg: 'from-[#5e441c] to-[#2e200d]',
    badgeBg: 'bg-bronze-600 text-parchment-100',
    label: 'UPGRADE',
  },
  quest: {
    border: 'border-emerald-500/75',
    headerBg: 'from-[#1f4d34] to-[#11291c]',
    badgeBg: 'bg-emerald-800 text-emerald-100',
    label: 'QUEST',
  },
};

const SIZE_CLASSES: Record<NonNullable<NorseCardProps['size']>, string> = {
  xs: 'w-[104px] h-[142px] text-[8px]',
  sm: 'w-[138px] h-[196px] text-[10px]',
  md: 'w-[162px] h-[232px] text-[11px]',
  lg: 'w-[248px] h-[356px] text-[13px]',
};

const ROMAN: Record<1 | 2 | 3, string> = { 1: 'I', 2: 'II', 3: 'III' };

export const NorseCard: React.FC<NorseCardProps> = ({
  card,
  size = 'sm',
  selected = false,
  disabled = false,
  draggable = false,
  onClick,
  onDragStart,
  disableInspector = false,
  className = '',
}) => {
  const setHoveredCard = useGameStore((s) => s.setHoveredCard);
  const style = TYPE_STYLES[card.type];
  const artSrc = resolveCardArt(card.id, card.artKey);
  const isMonster = card.subtype === 'monster';

  useEffect(() => {
    return () => {
      if (!disableInspector && useGameStore.getState().hoveredCard?.card.id === card.id) {
        setHoveredCard(null);
      }
    };
  }, [card.id, disableInspector, setHoveredCard]);

  const handleMove = (e: React.MouseEvent) => {
    if (disableInspector || size === 'lg') return;
    setHoveredCard({ card, x: e.clientX, y: e.clientY });
  };

  return (
    <button
      type="button"
      id={`card-${card.id}`}
      draggable={draggable && !disabled}
      onDragStart={(e) => {
        if (disabled) return;
        setHoveredCard(null);
        e.dataTransfer.setData('text/plain', card.id);
        onDragStart?.(e, card);
      }}
      onClick={() => {
        setHoveredCard(null);
        if (!disabled) onClick?.();
      }}
      onMouseEnter={handleMove}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        if (!disableInspector) setHoveredCard(null);
      }}
      className={`group relative flex flex-col overflow-hidden rounded-xl border-2 bg-gradient-to-b from-oak-800 to-oak-950 text-left shadow-card transition-all duration-150 select-none ${
        SIZE_CLASSES[size]
      } ${style.border} ${
        selected
          ? 'ring-2 ring-runegold-300 -translate-y-2 shadow-magnifier'
          : disabled
          ? 'opacity-45 cursor-not-allowed grayscale-[30%]'
          : 'hover:border-runegold-300 hover:shadow-magnifier cursor-pointer'
      } ${className}`}
    >
      {/* Top Header Strip */}
      <div
        className={`flex items-center justify-between gap-1 border-b border-bronze-500/35 bg-gradient-to-r px-2 py-1 ${style.headerBg}`}
      >
        <span className="font-display truncate font-bold tracking-wide text-parchment-100">
          {card.name}
        </span>
        <span className="shrink-0 rounded bg-black/50 px-1 py-0.5 font-display text-[0.75em] font-bold text-runegold-300">
          {ROMAN[card.age]}
        </span>
      </div>

      {/* Artwork Frame */}
      <div className="relative h-[48%] w-full overflow-hidden border-b border-bronze-500/30 bg-oak-950">
        <img
          src={artSrc}
          alt={card.name}
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
        />
        {/* Rage Cost Badge (Upgrades / Monsters) */}
        {card.type === 'upgrade' && (
          <div
            title={`Rage cost: ${card.rageCost}`}
            className="absolute left-1.5 top-1.5 flex items-center gap-0.5 rounded-full border border-orange-300/70 bg-oak-950/90 px-1.5 py-0.5 font-bold text-orange-300 shadow"
          >
            <Flame className={size === 'lg' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
            <span>{card.rageCost}</span>
          </div>
        )}
        {/* Strength / Monster STR Badge */}
        {(card.type === 'battle' || isMonster) && (
          <div
            title="Strength"
            className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-full border border-runegold-300/80 bg-oak-950/92 px-1.5 py-0.5 font-display font-bold text-runegold-300 shadow"
          >
            {isMonster ? (
              <Skull className={size === 'lg' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
            ) : (
              <Swords className={size === 'lg' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
            )}
            <span>{isMonster ? card.monsterStrength : `+${card.strengthBonus}`}</span>
          </div>
        )}
        {card.type === 'quest' && card.questTarget && (
          <div className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded-full border border-emerald-300/70 bg-oak-950/90 px-1.5 py-0.5 font-bold text-emerald-200 shadow">
            <Sparkles className={size === 'lg' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'} />
            <span>+{card.questTarget.gloryReward}</span>
          </div>
        )}
      </div>

      {/* Type / Deity Sub-bar */}
      <div className="flex items-center justify-between bg-black/45 px-2 py-0.5">
        <span className={`rounded px-1 py-0.5 text-[0.68em] font-bold tracking-wider ${style.badgeBg}`}>
          {isMonster ? 'MONSTER' : card.subtype.toUpperCase()}
        </span>
        <span className="flex items-center gap-0.5 text-[0.72em] text-parchment-300/90">
          <Shield className={size === 'lg' ? 'h-3 w-3 text-runegold-400' : 'h-2.5 w-2.5 text-runegold-400'} />
          {card.deity}
        </span>
      </div>

      {/* Rules Text */}
      <div className="flex flex-1 flex-col justify-between p-2">
        <p className="leading-snug text-parchment-200/95">{card.rulesText}</p>
        {size === 'lg' && card.questTarget && (
          <div className="mt-2 rounded border border-emerald-500/40 bg-emerald-950/50 px-2 py-1 text-[11px] font-semibold text-emerald-200">
            Bonus: +{card.questTarget.gloryReward} Glory &amp; +1 {card.questTarget.statReward.toUpperCase()}
          </div>
        )}
      </div>
    </button>
  );
};
