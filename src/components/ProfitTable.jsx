import './ProfitTable.css';

const fmt = (v) => '¥' + Math.round(v).toLocaleString('zh-CN');
const fmtRatio = (v) => v.toFixed(2) + '%';

export default function ProfitTable({ result, mode }) {
  const { toDaily, toMonthly, toRatio } = result;
  const isForecast = mode === 'forecast';

  const rows = [
    {
      label: 'GMV（销售额）',
      note: isForecast ? '预测计算' : '倒推计算',
      yearly: result.yearGMV,
      type: 'normal',
    },
    {
      label: '(-) 退货',
      yearly: result.yearReturn,
      type: 'negative',
    },
    {
      label: '(-) 未发货退款',
      yearly: result.yearUnshippedRefund,
      type: 'negative',
    },
    {
      label: '= 净销售额',
      note: 'Net Sales',
      yearly: result.yearNetSales,
      type: 'subtotal',
    },
    {
      label: '(-) 货品与履约总成本',
      note: '含进货价+快递费',
      yearly: result.yearGoodsFulfillment,
      type: 'negative',
    },
    {
      label: '　　其中：快递打包费',
      yearly: result.yearExpressPacking,
      type: 'child',
      showDailyMonthly: false,
    },
    {
      label: '　　其中：货品进货成本',
      yearly: result.yearPurchaseCost,
      type: 'child',
      showDailyMonthly: false,
    },
    {
      label: '= 贡献毛利',
      note: 'Net Sales × 实际毛利率',
      yearly: result.contributionMargin,
      type: 'subtotal',
    },
    {
      label: '(-) 推广费',
      note: isForecast ? '已知投入' : '倒推预算',
      yearly: result.yearPromoFee,
      type: 'negative',
    },
    {
      label: '(-) 税费',
      note: `${(result.yearNetSales > 0 ? result.yearTax / result.yearNetSales * 100 : 0).toFixed(1)}%`,
      yearly: result.yearTax,
      type: 'negative',
    },
    {
      label: '(-) 损耗',
      yearly: result.yearLoss,
      type: 'negative',
    },
    {
      label: '(-) 管理费',
      yearly: result.yearOtherCost,
      type: 'negative',
    },
    {
      label: '= 净利润',
      yearly: result.targetProfit,
      type: 'total',
    },
  ];

  return (
    <div className="profit-table-wrap">
      <h3 className="table-title">{isForecast ? '运营预测损益表' : '运营倒推损益表'}</h3>
      <div className="table-scroll">
        <table className="profit-table">
          <thead>
            <tr>
              <th className="col-item">项目</th>
              <th className="col-num">单日数据</th>
              <th className="col-num">月度数据</th>
              <th className="col-num">年度数据</th>
              <th className="col-ratio">占比</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const ratio = toRatio(row.yearly);
              const showDM = row.showDailyMonthly !== false;
              return (
                <tr key={i} className={`row-${row.type}`}>
                  <td className="col-item">
                    <span className="item-label">{row.label}</span>
                    {row.note && <span className="item-note">{row.note}</span>}
                  </td>
                  <td className="col-num">{showDM ? fmt(toDaily(row.yearly)) : ''}</td>
                  <td className="col-num">{showDM ? fmt(toMonthly(row.yearly)) : ''}</td>
                  <td className="col-num">{fmt(row.yearly)}</td>
                  <td className="col-ratio">
                    {i === 0 ? '100.00%' : fmtRatio(ratio)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
