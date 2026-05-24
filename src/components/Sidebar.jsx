import './Sidebar.css';

const REVERSE_GROUPS = [
  {
    title: '1. 利润目标',
    items: [
      { key: 'targetProfit', label: '目标净利润（年度）', unit: '元' },
      { key: 'targetProfitRate', label: '目标净利率', unit: '%' },
    ],
  },
  {
    title: '2. 商品与履约',
    items: [
      { key: 'grossMarginRate', label: '实际毛利率', unit: '%', hint: '已扣除运费后的毛利' },
      { key: 'expressFee', label: '快递费', unit: '元' },
      { key: 'packingFee', label: '打包费', unit: '元' },
      { key: 'aov', label: '客单价 (AOV)', unit: '元' },
    ],
  },
  {
    title: '3. 退款',
    items: [
      { key: 'returnRate', label: '退货率', unit: '%' },
      { key: 'unshippedRefundRate', label: '未发货退款率', unit: '%' },
    ],
  },
  {
    title: '4. 流量与推广',
    items: [
      { key: 'promoSalesRatio', label: '推广成交额占比', unit: '%' },
      { key: 'inflationFactor', label: '推广数据膨胀系数', unit: '', hint: 'T+1日统计，15天归因机制' },
    ],
  },
  {
    title: '5. 其他成本',
    items: [
      { key: 'taxRate', label: '税率', unit: '%', hint: '基于净销售额' },
      { key: 'lossRate', label: '损耗率', unit: '%', hint: '基于GMV' },
    ],
    hasCustomCosts: true,
  },
  {
    title: '6. 流量参数',
    items: [
      { key: 'conversionRate', label: '转化率', unit: '%' },
    ],
  },
];

const FORECAST_GROUPS = [
  {
    title: '1. 推广预算',
    items: [
      { key: 'dailyPromoBudget', label: '日均推广预算', unit: '元' },
      { key: 'currentROI', label: '当前实时ROI', unit: '' },
    ],
  },
  {
    title: '2. 商品与履约',
    items: [
      { key: 'grossMarginRate', label: '实际毛利率', unit: '%', hint: '已扣除运费后的毛利' },
      { key: 'expressFee', label: '快递费', unit: '元' },
      { key: 'packingFee', label: '打包费', unit: '元' },
      { key: 'aov', label: '客单价 (AOV)', unit: '元' },
    ],
  },
  {
    title: '3. 退款',
    items: [
      { key: 'returnRate', label: '退货率', unit: '%' },
      { key: 'unshippedRefundRate', label: '未发货退款率', unit: '%' },
    ],
  },
  {
    title: '4. 流量与推广',
    items: [
      { key: 'paidTrafficRatio', label: '付费流量占比', unit: '%' },
      { key: 'inflationFactor', label: '推广数据膨胀系数', unit: '', hint: 'T+1日统计，15天归因机制' },
    ],
  },
  {
    title: '5. 其他成本',
    items: [
      { key: 'taxRate', label: '税率', unit: '%', hint: '基于净销售额' },
      { key: 'lossRate', label: '损耗率', unit: '%', hint: '基于GMV' },
    ],
    hasCustomCosts: true,
  },
  {
    title: '6. 流量参数',
    items: [
      { key: 'conversionRate', label: '转化率', unit: '%' },
    ],
  },
];

export default function Sidebar({ mode, params, updateParam }) {
  const groups = mode === 'forecast' ? FORECAST_GROUPS : REVERSE_GROUPS;

  const handleChange = (key, value) => {
    const num = parseFloat(value);
    updateParam(key, isNaN(num) ? 0 : num);
  };

  const handleCostNameChange = (id, name) => {
    const costs = [...(params.customCosts || [])];
    const idx = costs.findIndex(c => c.id === id);
    if (idx >= 0) {
      costs[idx] = { ...costs[idx], name };
      updateParam('customCosts', costs);
    }
  };

  const handleCostAmountChange = (id, amount) => {
    const costs = [...(params.customCosts || [])];
    const idx = costs.findIndex(c => c.id === id);
    if (idx >= 0) {
      costs[idx] = { ...costs[idx], amount: parseFloat(amount) || 0 };
      updateParam('customCosts', costs);
    }
  };

  const handleAddCost = () => {
    const costs = [...(params.customCosts || [])];
    costs.push({ id: 'cost_' + Date.now(), name: '', amount: 0 });
    updateParam('customCosts', costs);
  };

  const handleRemoveCost = (id) => {
    const costs = (params.customCosts || []).filter(c => c.id !== id);
    updateParam('customCosts', costs);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-scroll">
        {groups.map((group) => (
          <div key={group.title} className="param-group">
            <div className="group-title">{group.title}</div>
            {group.items.map((item) => (
              <div key={item.key} className="param-item">
                <label className="param-label">
                  {item.label}
                  {item.hint && <span className="param-hint">{item.hint}</span>}
                </label>
                <div className="param-input-wrap">
                  <input
                    type="number"
                    className="param-input"
                    value={params[item.key]}
                    onChange={(e) => handleChange(item.key, e.target.value)}
                    step={item.unit === '%' || item.unit === '' ? '0.1' : '1'}
                  />
                  {item.unit && <span className="param-unit">{item.unit}</span>}
                </div>
              </div>
            ))}
            {group.hasCustomCosts && (
              <div className="custom-costs">
                {(params.customCosts || []).map((cost) => (
                  <div key={cost.id} className="custom-cost-item">
                    <div className="custom-cost-row">
                      <input
                        type="text"
                        className="custom-cost-name"
                        value={cost.name}
                        onChange={(e) => handleCostNameChange(cost.id, e.target.value)}
                        placeholder="费用名称"
                      />
                      <div className="custom-cost-amount-wrap">
                        <input
                          type="number"
                          className="custom-cost-amount"
                          value={cost.amount}
                          onChange={(e) => handleCostAmountChange(cost.id, e.target.value)}
                        />
                        <span className="param-unit">元</span>
                      </div>
                      <button
                        className="custom-cost-remove"
                        onClick={() => handleRemoveCost(cost.id)}
                        title="删除"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
                <button className="custom-cost-add" onClick={handleAddCost}>
                  + 添加费用项
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}
