import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  FlaskConical,
  Home,
  Lock,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  Sofa,
  Sprout,
  Trees,
  Users,
  X,
} from 'lucide-react';
import {
  CITY_HOUSES,
  CITY_LANDMARKS,
  type CityHouse,
  type CityLandmark,
  type CityWorkContext,
} from '../world/cityData';
import type { ShopTab } from './ShopModal';

interface CityMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  petName: string;
  isWorking: boolean;
  hasGardeningKit: boolean;
  hasFishingKit: boolean;
  onGoHome: () => void;
  onEnterPark: () => void;
  onOpenShopTab: (tab: ShopTab) => void;
  onOpenWorkContext: (context: CityWorkContext) => void;
}

const TREE_SPOTS: Array<{ x: number; y: number; scale?: number }> = [
  { x: 58, y: 118, scale: 1 },
  { x: 200, y: 122, scale: 0.9 },
  { x: 340, y: 118, scale: 0.95 },
  { x: 480, y: 122, scale: 0.9 },
  { x: 620, y: 116, scale: 1 },
  { x: 780, y: 112, scale: 1.05 },
  { x: 878, y: 125, scale: 0.95 },
  { x: 58, y: 445, scale: 0.95 },
  { x: 200, y: 446, scale: 0.9 },
  { x: 340, y: 448, scale: 0.9 },
  { x: 480, y: 446, scale: 0.95 },
  { x: 620, y: 448, scale: 0.9 },
  { x: 785, y: 448, scale: 1.05 },
  { x: 878, y: 442, scale: 0.95 },
];

const LAMP_SPOTS: Array<{ x: number; y: number }> = [
  { x: 96, y: 208 },
  { x: 245, y: 208 },
  { x: 430, y: 208 },
  { x: 615, y: 208 },
  { x: 790, y: 208 },
  { x: 96, y: 356 },
  { x: 245, y: 356 },
  { x: 430, y: 356 },
  { x: 615, y: 356 },
  { x: 790, y: 356 },
];

export const CityMapModal: React.FC<CityMapModalProps> = ({
  isOpen,
  onClose,
  petName,
  isWorking,
  hasGardeningKit,
  hasFishingKit,
  onGoHome,
  onEnterPark,
  onOpenShopTab,
  onOpenWorkContext,
}) => {
  const [selectedHouse, setSelectedHouse] = useState<CityHouse | null>(null);
  const [mercadoModalOpen, setMercadoModalOpen] = useState(false);

  if (!isOpen) return null;

  const handleHouseClick = (house: CityHouse) => {
    if (house.isPlayerHouse) {
      setSelectedHouse(null);
      setMercadoModalOpen(false);
      onGoHome();
      return;
    }
    setMercadoModalOpen(false);
    setSelectedHouse(house);
  };

  const handleLandmarkClick = (landmark: CityLandmark) => {
    setSelectedHouse(null);
    if (landmark.id === 'mercado') {
      setMercadoModalOpen(true);
      return;
    }
    setMercadoModalOpen(false);
    if (landmark.id === 'loja_moveis') {
      onOpenShopTab('furniture');
      return;
    }
    if (landmark.id === 'parque') {
      onEnterPark();
      return;
    }
    if (landmark.workContext) {
      onOpenWorkContext(landmark.workContext);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#1B1612]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Minimapa da Cidade e Vizinhança"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#E5DDD0] bg-[#F5EFE6] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520] truncate">
                Mapa da Cidade &amp; Vizinhança
              </h2>
              <p className="text-[11px] sm:text-xs text-[#6C6054] truncate">
                Toque em um ponto do bairro para passear no Parque, fazer compras ou trabalhar com{' '}
                <strong>{petName}</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoHome}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3D352E] cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              Voltar p/ Casa
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar mapa da cidade"
              className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick-Access Location Chips */}
        <div className="px-4 py-2 border-b border-[#EFE8DC] bg-[#FAF7F2] flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold whitespace-nowrap hover:bg-amber-200 cursor-pointer"
          >
            🏠 Sua Casa (Nº 101)
          </button>
          <button
            type="button"
            onClick={onEnterPark}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold whitespace-nowrap hover:bg-emerald-700 cursor-pointer shadow-xs"
          >
            🌳 Parque Municipal
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedHouse(null);
              setMercadoModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🛒 Mercadinho
          </button>
          <button
            type="button"
            onClick={() => onOpenShopTab('furniture')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🛋️ Loja de Móveis
          </button>
          <button
            type="button"
            onClick={() => onOpenWorkContext('prefeitura')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🏛️ Prefeitura
          </button>
          <button
            type="button"
            onClick={() => onOpenWorkContext('laboratorio')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE8DC] text-[#2B2520] text-xs font-semibold whitespace-nowrap hover:bg-[#E5DDD0] cursor-pointer"
          >
            🔬 Laboratório
          </button>
        </div>

        {/* Interactive Pixel-Art Top-Down / Isometric Neighborhood Map */}
        <div className="flex-1 overflow-auto bg-[#CFE8B4] p-2 sm:p-4">
          <div className="min-w-[740px] max-w-[940px] mx-auto rounded-2xl border-2 border-[#A8C686] shadow-inner overflow-hidden bg-[#9CCF6F]">
            <svg
              viewBox="0 0 940 560"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Mapa ilustrado do bairro com 10 casas, comércios, empregos e Parque Municipal"
            >
              <defs>
                <pattern id="grassDots" width="28" height="28" patternUnits="userSpaceOnUse">
                  <rect width="28" height="28" fill="#9CCF6F" />
                  <circle cx="7" cy="9" r="1.5" fill="#8BC05E" />
                  <circle cx="21" cy="20" r="1.5" fill="#ACDC81" />
                </pattern>
                <filter id="cardShadow" x="-15%" y="-15%" width="130%" height="140%">
                  <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#1E2916" floodOpacity="0.24" />
                </filter>
              </defs>

              {/* Base Grass */}
              <rect x="0" y="0" width="940" height="560" fill="url(#grassDots)" />

              {/* Residential Block Plots (North & South) */}
              <rect x="30" y="26" width="880" height="148" rx="18" fill="#B6DC8D" stroke="#90BA66" strokeWidth="2" />
              <rect x="30" y="388" width="880" height="148" rx="18" fill="#B6DC8D" stroke="#90BA66" strokeWidth="2" />

              {/* North Sidewalk */}
              <rect x="24" y="172" width="892" height="24" rx="6" fill="#E8DFCF" stroke="#CBBCA5" strokeWidth="2" />
              {/* South Sidewalk */}
              <rect x="24" y="366" width="892" height="24" rx="6" fill="#E8DFCF" stroke="#CBBCA5" strokeWidth="2" />

              {/* Main Horizontal Avenue (connecting all districts) */}
              <rect x="0" y="196" width="940" height="170" fill="#525866" />
              <rect x="0" y="196" width="940" height="4" fill="#6B7280" />
              <rect x="0" y="362" width="940" height="4" fill="#3F4451" />

              {/* Central Commercial / Park Median Plaza */}
              <rect x="76" y="230" width="810" height="102" rx="16" fill="#E8DFCF" stroke="#CBBCA5" strokeWidth="2.5" />
              {/* Park green patch inside median */}
              <rect x="424" y="236" width="166" height="90" rx="12" fill="#86EFAC" stroke="#22C55E" strokeWidth="2" />

              {/* Crosswalks */}
              {[52, 232, 405, 598, 765, 892].map((cx) => (
                <g key={cx}>
                  {[0, 1, 2, 3].map((stripe) => (
                    <rect
                      key={`n-${stripe}`}
                      x={cx + stripe * 7}
                      y={202}
                      width="4"
                      height="22"
                      rx="1"
                      fill="#F8FAFC"
                      opacity="0.88"
                    />
                  ))}
                  {[0, 1, 2, 3].map((stripe) => (
                    <rect
                      key={`s-${stripe}`}
                      x={cx + stripe * 7}
                      y={338}
                      width="4"
                      height="22"
                      rx="1"
                      fill="#F8FAFC"
                      opacity="0.88"
                    />
                  ))}
                </g>
              ))}

              {/* Dashed Lane Lines */}
              <line
                x1="12"
                y1="213"
                x2="928"
                y2="213"
                stroke="#FDE047"
                strokeWidth="2.5"
                strokeDasharray="16 14"
                opacity="0.75"
              />
              <line
                x1="12"
                y1="349"
                x2="928"
                y2="349"
                stroke="#FDE047"
                strokeWidth="2.5"
                strokeDasharray="16 14"
                opacity="0.75"
              />

              {/* District Labels */}
              <text
                x="44"
                y="46"
                fontSize="11"
                fontWeight="800"
                fill="#3E5C25"
                letterSpacing="0.8"
              >
                ALAMEDA NORTE · RESIDÊNCIAS
              </text>
              <text
                x="44"
                y="528"
                fontSize="11"
                fontWeight="800"
                fill="#3E5C25"
                letterSpacing="0.8"
              >
                ALAMEDA SUL · VIZINHOS &amp; AMIGOS (EM BREVE)
              </text>

              {/* Streetlamps */}
              {LAMP_SPOTS.map((lamp, idx) => (
                <g key={idx} transform={`translate(${lamp.x}, ${lamp.y})`}>
                  <line x1="0" y1="0" x2="0" y2="-16" stroke="#334155" strokeWidth="2.5" />
                  <circle cx="0" cy="-18" r="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" />
                </g>
              ))}

              {/* Decorative Neighborhood Trees */}
              {TREE_SPOTS.map((t, idx) => (
                <g
                  key={idx}
                  transform={`translate(${t.x}, ${t.y}) scale(${t.scale ?? 1})`}
                  pointerEvents="none"
                >
                  <ellipse cx="0" cy="14" rx="14" ry="5" fill="#1F3B12" opacity="0.22" />
                  <rect x="-3" y="2" width="6" height="12" rx="2" fill="#78350F" />
                  <circle cx="-7" cy="-3" r="10" fill="#2E7D32" />
                  <circle cx="7" cy="-3" r="10" fill="#2E7D32" />
                  <circle cx="0" cy="-10" r="12" fill="#43A047" />
                  <circle cx="-2" cy="-12" r="5" fill="#66BB6A" opacity="0.7" />
                </g>
              ))}

              {/* 10 Varied Residential Houses */}
              {CITY_HOUSES.map((house) => {
                const isLarge = house.sizeVariant === 'mansao';
                const isMedium = house.sizeVariant === 'sobrado';
                const w = isLarge ? 92 : isMedium ? 76 : 64;
                const h = isLarge ? 56 : isMedium ? 50 : 42;
                const roofPeak = isLarge ? 30 : isMedium ? 26 : 21;
                const isSelected = selectedHouse?.id === house.id;

                return (
                  <g
                    key={house.id}
                    transform={`translate(${house.x}, ${house.y})`}
                    onClick={() => handleHouseClick(house)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${house.number} ${house.label}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleHouseClick(house);
                      }
                    }}
                  >
                    {/* Driveway */}
                    <rect
                      x="-12"
                      y={house.y < 250 ? 22 : -52}
                      width="24"
                      height="32"
                      rx="3"
                      fill="#DDD4C3"
                    />

                    {/* Player House Golden Highlight Halo */}
                    {house.isPlayerHouse && (
                      <rect
                        x={-w / 2 - 8}
                        y={-h / 2 - 14}
                        width={w + 16}
                        height={h + 38}
                        rx="14"
                        fill="#FEF08A"
                        opacity="0.55"
                        stroke="#F59E0B"
                        strokeWidth="2.5"
                      />
                    )}

                    {/* Selected Neighbor Ring */}
                    {isSelected && (
                      <rect
                        x={-w / 2 - 7}
                        y={-h / 2 - 13}
                        width={w + 14}
                        height={h + 36}
                        rx="13"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.8"
                      />
                    )}

                    {/* House Shadow & Base Facade */}
                    <g filter="url(#cardShadow)">
                      <rect
                        x={-w / 2}
                        y={-h / 2 + 8}
                        width={w}
                        height={h - 6}
                        rx="4"
                        fill={house.facadeColor}
                        stroke={house.trimColor}
                        strokeWidth="2"
                      />
                      {/* Pitched Pixel-Style Roof */}
                      <polygon
                        points={`${-w / 2 - 6},${-h / 2 + 10} 0,${-h / 2 + 10 - roofPeak} ${w / 2 + 6},${-h / 2 + 10}`}
                        fill={house.roofColor}
                        stroke={house.trimColor}
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      {/* Roof Ridge */}
                      <rect
                        x={w / 4}
                        y={-h / 2 + 10 - roofPeak + 4}
                        width="8"
                        height="11"
                        rx="1.5"
                        fill={house.trimColor}
                      />
                    </g>

                    {/* Door */}
                    <rect
                      x="-7"
                      y={h / 2 - 18}
                      width="14"
                      height="20"
                      rx="2"
                      fill={house.trimColor}
                    />
                    <circle cx="3" cy={h / 2 - 8} r="1.4" fill="#FDE047" />

                    {/* Windows */}
                    <rect
                      x={-w / 2 + 9}
                      y={-h / 2 + 17}
                      width="12"
                      height="11"
                      rx="2"
                      fill="#BAE6FD"
                      stroke={house.trimColor}
                      strokeWidth="1.4"
                    />
                    <rect
                      x={w / 2 - 21}
                      y={-h / 2 + 17}
                      width="12"
                      height="11"
                      rx="2"
                      fill="#BAE6FD"
                      stroke={house.trimColor}
                      strokeWidth="1.4"
                    />
                    {(isMedium || isLarge) && (
                      <rect
                        x="-6"
                        y={-h / 2 + 15}
                        width="12"
                        height="9"
                        rx="2"
                        fill="#BAE6FD"
                        stroke={house.trimColor}
                        strokeWidth="1.4"
                      />
                    )}
                    {isLarge && (
                      <>
                        <rect
                          x={-w / 2 + 9}
                          y={h / 2 - 14}
                          width="12"
                          height="10"
                          rx="1.5"
                          fill="#BAE6FD"
                          stroke={house.trimColor}
                          strokeWidth="1.4"
                        />
                        <rect
                          x={w / 2 - 21}
                          y={h / 2 - 14}
                          width="12"
                          height="10"
                          rx="1.5"
                          fill="#BAE6FD"
                          stroke={house.trimColor}
                          strokeWidth="1.4"
                        />
                      </>
                    )}

                    {/* Number / Name Plate */}
                    <rect
                      x={-44}
                      y={h / 2 + 6}
                      width={88}
                      height={18}
                      rx="6"
                      fill={house.isPlayerHouse ? '#D97706' : '#2B2520'}
                    />
                    <text
                      x="0"
                      y={h / 2 + 18}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#FAF7F2"
                    >
                      {house.isPlayerHouse ? `🏠 ${house.number}` : `${house.number}`}
                    </text>

                    {/* Owner badge */}
                    {house.isPlayerHouse ? (
                      <g transform={`translate(0, ${-h / 2 - 22})`}>
                        <rect
                          x="-36"
                          y="-10"
                          width="72"
                          height="17"
                          rx="8"
                          fill="#B45309"
                          stroke="#FEF3C7"
                          strokeWidth="1.5"
                        />
                        <text
                          x="0"
                          y="2"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          SUA CASA
                        </text>
                      </g>
                    ) : house.ownerType === 'friend_slot' ? (
                      <g transform={`translate(${w / 2 - 4}, ${-h / 2 + 4})`}>
                        <circle cx="0" cy="0" r="8" fill="#1E293B" stroke="#FFFFFF" strokeWidth="1.2" />
                        <text x="0" y="3" textAnchor="middle" fontSize="8.5" fill="#FDE047">
                          🔒
                        </text>
                      </g>
                    ) : null}
                  </g>
                );
              })}

              {/* 5 Commercial / City / Park Landmarks */}
              {CITY_LANDMARKS.map((lm) => {
                const isPark = lm.id === 'parque';
                const cardW = isPark ? 142 : 122;
                const cardH = 74;

                return (
                  <g
                    key={lm.id}
                    transform={`translate(${lm.x}, ${lm.y})`}
                    onClick={() => handleLandmarkClick(lm)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${lm.title} - ${lm.subtitle}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleLandmarkClick(lm);
                      }
                    }}
                  >
                    <g filter="url(#cardShadow)">
                      <rect
                        x={-cardW / 2}
                        y={-cardH / 2}
                        width={cardW}
                        height={cardH}
                        rx="12"
                        fill={lm.facadeColor}
                        stroke={lm.accentColor}
                        strokeWidth="2.5"
                      />
                      {isPark ? (
                        <>
                          {/* Mini Park Pond & Bridge Preview */}
                          <ellipse cx="-16" cy="-4" rx="22" ry="12" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
                          <rect x="-24" y="-14" width="12" height="20" rx="2" fill="#B45309" />
                          <circle cx="26" cy="-10" r="11" fill="#22C55E" />
                          <circle cx="38" cy="-4" r="9" fill="#16A34A" />
                        </>
                      ) : (
                        <>
                          <rect
                            x={-cardW / 2 + 6}
                            y={-cardH / 2 + 4}
                            width={cardW - 12}
                            height="16"
                            rx="5"
                            fill={lm.roofColor}
                          />
                          <text x="0" y="-5" textAnchor="middle" fontSize="20">
                            {lm.emoji}
                          </text>
                        </>
                      )}
                    </g>

                    {isPark && (
                      <text x="-38" y="-18" textAnchor="middle" fontSize="14">
                        🌳
                      </text>
                    )}

                    {/* Title Pill inside Landmark */}
                    <rect
                      x={-cardW / 2 + 6}
                      y={11}
                      width={cardW - 12}
                      height="20"
                      rx="6"
                      fill={lm.accentColor}
                    />
                    <text
                      x="0"
                      y="24"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {lm.shortTitle}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Bottom Legend Bar */}
        <div className="px-4 py-2.5 border-t border-[#E5DDD0] bg-[#F5EFE6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C5044]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>🏠 <strong>10 Casas</strong> (Sua Casa + 9 vizinhos/amigos)</span>
            <span>🛒 <strong>3 Locais de Emprego</strong> (Mercado, Prefeitura, Laboratório)</span>
            <span>🌳 <strong>Parque Municipal</strong> (Lago, Ponte, Bancos e Trilha)</span>
          </div>
          {isWorking && (
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-200/80 text-amber-950 font-bold">
              💼 {petName} está em turno no momento
            </span>
          )}
        </div>

        {/* Neighbor House Locked Card Overlay */}
        {selectedHouse && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#1B1612]/45 backdrop-blur-[1px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedHouse(null);
            }}
          >
            <div className="w-full max-w-sm bg-[#FAF7F2] border-2 border-[#DFD5C5] rounded-3xl shadow-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl border-2 flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: selectedHouse.facadeColor,
                      borderColor: selectedHouse.roofColor,
                    }}
                  >
                    {selectedHouse.ownerType === 'friend_slot' ? (
                      <Users className="w-5 h-5 text-[#2B2520]" />
                    ) : (
                      <Home className="w-5 h-5 text-[#2B2520]" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-[#2B2520] text-[#FAF7F2] text-[10px] font-bold">
                        {selectedHouse.number}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#EFE8DC] text-[#5C5044] text-[10px] font-bold">
                        {selectedHouse.sizeLabel}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#2B2520] mt-1">
                      {selectedHouse.label}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedHouse(null)}
                  aria-label="Fechar cartão da casa"
                  className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#5C5044] leading-relaxed">{selectedHouse.hint}</p>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-3 flex items-center gap-2.5 text-xs font-bold text-amber-950">
                <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>🔒 Em breve: visitar vizinhos e amigos</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedHouse(null)}
                className="w-full py-2.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-xs font-bold hover:bg-[#3B332C] cursor-pointer"
              >
                Voltar ao Mapa
              </button>
            </div>
          </div>
        )}

        {/* Mercadinho Choice Card Overlay */}
        {mercadoModalOpen && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-[#1B1612]/45 backdrop-blur-[1px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMercadoModalOpen(false);
            }}
          >
            <div className="w-full max-w-md bg-[#FAF7F2] border-2 border-[#DFD5C5] rounded-3xl shadow-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-[#2B2520]">
                      🛒 Mercadinho do Bairro
                    </h3>
                    <p className="text-xs text-[#6C6054]">
                      Escolha se quer fazer compras para a casa ou trabalhar no mercado.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMercadoModalOpen(false)}
                  aria-label="Fechar opções do mercadinho"
                  className="p-1.5 rounded-xl text-[#6C6054] hover:bg-[#E5DDD0] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMercadoModalOpen(false);
                    onOpenShopTab('food');
                  }}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-700 text-white hover:bg-emerald-800 transition-colors cursor-pointer text-left shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-sm">
                        🛍️ Comprar Ingredientes e Sementes
                      </p>
                      <p className="text-[11px] text-emerald-100">
                        Abre o Mercadinho: comidas prontas, despensa, receitas e horta
                      </p>
                    </div>
                  </div>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMercadoModalOpen(false);
                      onOpenShopTab('recipes');
                    }}
                    className="px-3 py-2 rounded-xl bg-white border border-[#DFD5C5] text-[#2B2520] text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                  >
                    📖 Ingredientes &amp; Receitas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMercadoModalOpen(false);
                      onOpenShopTab('garden');
                    }}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#DFD5C5] text-[#2B2520] text-xs font-semibold hover:bg-[#F5EFE6] cursor-pointer"
                  >
                    <Sprout className="w-3.5 h-3.5 text-lime-700" />
                    Sementes {hasGardeningKit ? '' : '(Kit)'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMercadoModalOpen(false);
                    onOpenWorkContext('mercado');
                  }}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-600 text-white hover:bg-amber-700 transition-colors cursor-pointer text-left shadow-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-sm">
                        💼 Trabalhar no Mercado
                      </p>
                      <p className="text-[11px] text-amber-100">
                        Turnos de 2h/4h/8h e bico Separador Express (Carisma &amp; Culinária)
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tiny icon usage reference keeps unused imports clean */}
      <span className="sr-only">
        <Building2 />
        <FlaskConical />
        <Sofa />
        <Trees />
        {hasFishingKit ? 'pesca' : ''}
      </span>
    </div>
  );
};
