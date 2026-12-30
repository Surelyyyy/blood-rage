import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

const TABS = [
  { id: 'loop', label: '3-Age Loop' },
  { id: 'actions', label: 'Actions' },
  { id: 'combat', label: 'Combat' },
  { id: 'scoring', label: 'Glory & Ragnarok' },
] as const;

export const RulesModal: React.FC = () => {
  const show = useGameStore((s) => s.showRules);
  const setShow = useGameStore((s) => s.setShowRules);
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('loop');

  if (!show) return null;

  return (
    <div
      id="rules-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setShow(false)}
    >
      <div
        className="norse-panel flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-bronze-500/35 px-5 py-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-runegold-400" />
            <h2 className="font-display text-lg font-bold text-runegold-300">
              Saga Rules Quick-Reference
            </h2>
          </div>
          <button
            id="btn-close-rules"
            type="button"
            onClick={() => setShow(false)}
            className="norse-btn norse-btn-ghost p-1.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-bronze-500/25 px-5 py-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                tab === t.id
                  ? 'bg-bronze-600 text-parchment-100'
                  : 'bg-oak-800 text-parchment-300 hover:bg-oak-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="norse-scroll space-y-3 overflow-y-auto p-5 text-sm leading-relaxed text-parchment-200">
          {tab === 'loop' && (
            <>
              <p><strong>1. Gods&apos; Gifts (Draft):</strong> Each clan receives 8 cards, picks 1, and passes the rest (Clockwise in Ages I &amp; III, Counter-Clockwise in Age II) until holding 6 cards.</p>
              <p><strong>2. Action Phase:</strong> Take turns spending Rage until all clans pass.</p>
              <p><strong>3. Quest Resolution:</strong> Reveal committed Quests, award Glory &amp; +1 stat rewards, and discard down to 1 card (2 with Frigg&apos;s Bounty).</p>
              <p><strong>4. Ragnarok:</strong> The Age&apos;s Doomed Province is destroyed! Figures there go to Valhalla for +2 (Age I), +3 (Age II), or +4 (Age III) Glory each.</p>
              <p><strong>5. Valhalla Release:</strong> All slain figures return to Clan reserves for the next Age.</p>
            </>
          )}
          {tab === 'actions' && (
            <>
              <p><strong>Invade:</strong> Place a Warrior (1R), Leader (0R), or Ship (2R; 1R with Sea Wolves) onto any outer province or fjord with an open slot, up to your <strong>Horns</strong> limit. You cannot invade Yggdrasil directly.</p>
              <p><strong>March (1R):</strong> Move figures from 1 location to any open province (including Yggdrasil!), or Ships between fjords.</p>
              <p><strong>Upgrade / Monster (Card Cost):</strong> Equip to your Clan Mat. Monsters summon onto the board immediately for 0 extra Rage!</p>
              <p><strong>Quest (0R):</strong> Commit a Quest card face-down to score at Age end.</p>
              <p><strong>Pillage (0R):</strong> Start a battle in an unpillaged province where you have figures.</p>
            </>
          )}
          {tab === 'combat' && (
            <>
              <p><strong>Call to Battle:</strong> Adjacent rival figures may join for free while village slots remain open (Yggdrasil never fills!).</p>
              <p><strong>Battle Cards:</strong> Every clan in the province (or supporting via an adjacent fjord Ship) locks 1 Battle Card face-down.</p>
              <p><strong>Resolution:</strong> Highest total STR wins <strong>Axes Glory</strong> + bonuses and discards their card; losers go to Valhalla and keep non-Loki cards. <strong>Ties</strong> slay everyone in the province to Valhalla without pillaging!</p>
            </>
          )}
          {tab === 'scoring' && (
            <>
              <p>Earn Glory through <strong>Combat</strong> (Axes stat + cards/upgrades), <strong>Pillaging</strong> (+5 Glory or stat boosts), <strong>Quests</strong>, and dying nobly in <strong>Ragnarok / Loki effects</strong>.</p>
              <p><strong>End-Game Stat Milestones (Age III):</strong> For each track (Rage, Axes, Horns), rank 8–9 awards <strong>+10 Glory</strong> and rank 10+ awards <strong>+20 Glory</strong>.</p>
              <p className="text-xs text-parchment-400">Shortcuts: <strong>R</strong> Overview Camera · <strong>M</strong> Clan Mat · <strong>L</strong> Chronicle Log · <strong>Esc</strong> Cancel/Close.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
