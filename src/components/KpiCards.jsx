import { useState } from 'react';
import './KpiCards.css';

const KPI_OPTIONS = [
  {
    id: 'paidROI',
    title: '付费 ROI',
    getValue: (r) => r.settledROI,
    format: (v) => v.toFixed(2),
    subLabel: '实时',
    getSubValue: (r) => r.realROI,
    formatSub: (v) => v.toFixed(2),
    desc: '倒推目标结算值',
    color: '#5b7fff',
  },
  {
    id: 'breakevenROI',
    title: '推广保本 ROI',
    getValue: (r) => r.breakevenROIRealtime,
    format: (v) => v.toFixed(2),
    subLabel: '真实保本',
    getSubValue: (r) => r.breakevenROI,
    formatSub: (v) => v.toFixed(2),
    desc: '低于此值即亏损（实时口径）',
    color: '#f97316',
  },
  {
    id: 'dailyGMV',
    title: '每日 GMV',
    getValue: (r) => r.toDaily(r.yearGMV),
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#10b981',
  },
  {
    id: 'yearPromoFee',
    title: '年度推广费',
    getValue: (r) => r.yearPromoFee,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '年度总预算池',
    color: '#8b5cf6',
  },
];

const EXTRA_OPTIONS = [
  {
    id: 'yearProfit',
    title: '年度净利润',
    getValue: (r) => r.targetProfit,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#10b981',
  },
  {
    id: 'netProfitRate',
    title: '净利率',
    getValue: (r) => r.netProfitRate,
    format: (v) => v.toFixed(2) + '%',
    desc: '',
    color: '#10b981',
  },
  {
    id: 'yearGMV',
    title: '年度 GMV',
    getValue: (r) => r.yearGMV,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#10b981',
  },
  {
    id: 'yearNetSales',
    title: '年度净销售额',
    getValue: (r) => r.yearNetSales,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#3b82f6',
  },
  {
    id: 'contributionMargin',
    title: '贡献毛利',
    getValue: (r) => r.contributionMargin,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#06b6d4',
  },
  {
    id: 'yearTax',
    title: '年度税费',
    getValue: (r) => r.yearTax,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#ef4444',
  },
  {
    id: 'yearLoss',
    title: '年度损耗',
    getValue: (r) => r.yearLoss,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#f59e0b',
  },
  {
    id: 'dailyProfit',
    title: '每日净利润',
    getValue: (r) => r.toDaily(r.targetProfit),
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#10b981',
  },
  {
    id: 'monthlyProfit',
    title: '月度净利润',
    getValue: (r) => r.toMonthly(r.targetProfit),
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#10b981',
  },
  {
    id: 'promoSales',
    title: '推广成交额',
    getValue: (r) => r.promoSales,
    format: (v) => '¥' + Math.round(v).toLocaleString(),
    desc: '',
    color: '#8b5cf6',
  },
];

const ALL_OPTIONS = [...KPI_OPTIONS, ...EXTRA_OPTIONS];

const DEFAULT_CARDS_REVERSE = ['paidROI', 'breakevenROI', 'dailyGMV', 'yearPromoFee'];
const DEFAULT_CARDS_FORECAST = ['yearProfit', 'breakevenROI', 'dailyGMV', 'netProfitRate'];

export default function KpiCards({ result, mode }) {
  const defaultCards = mode === 'forecast' ? DEFAULT_CARDS_FORECAST : DEFAULT_CARDS_REVERSE;
  const [cardKeys, setCardKeys] = useState(defaultCards);
  const [openMenu, setOpenMenu] = useState(null);

  const handleTitleClick = (cardIndex) => {
    setOpenMenu(openMenu === cardIndex ? null : cardIndex);
  };

  const handleSelect = (cardIndex, optionId) => {
    const newKeys = [...cardKeys];
    newKeys[cardIndex] = optionId;
    setCardKeys(newKeys);
    setOpenMenu(null);
  };

  return (
    <div className="kpi-cards">
      {cardKeys.map((key, idx) => {
        const opt = ALL_OPTIONS.find(o => o.id === key);
        if (!opt) return null;
        const value = opt.getValue(result);
        const subValue = opt.getSubValue ? opt.getSubValue(result) : null;

        return (
          <div className="kpi-card" key={idx} style={{ '--accent': opt.color }}>
            <div className="kpi-card-header">
              <button className="kpi-title-btn" onClick={() => handleTitleClick(idx)}>
                {opt.title}
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" style={{ marginLeft: 4 }}>
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
              {openMenu === idx && (
                <div className="kpi-menu">
                  {ALL_OPTIONS.map(o => (
                    <button
                      key={o.id}
                      className={`kpi-menu-item ${o.id === key ? 'active' : ''}`}
                      onClick={() => handleSelect(idx, o.id)}
                    >
                      {o.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="kpi-value" style={{ color: opt.color }}>
              {opt.format(value)}
            </div>
            {subValue !== null && (
              <div className="kpi-sub">
                <span className="kpi-sub-label">{opt.subLabel}</span>
                <span className="kpi-sub-value">≈ {opt.formatSub(subValue)}</span>
              </div>
            )}
            {opt.desc && <div className="kpi-desc">{opt.desc}</div>}
          </div>
        );
      })}
    </div>
  );
}
