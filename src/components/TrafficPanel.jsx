import './TrafficPanel.css';

const fmt = (v) => Math.round(v).toLocaleString('zh-CN');
const fmtDaily = (v) => Math.round(v / 365).toLocaleString('zh-CN');

export default function TrafficPanel({ result }) {
  const items = [
    { label: '买家数（年）', yearly: result.yearBuyers, unit: '人' },
    { label: '访客数（年）', yearly: result.yearVisitors, unit: '人' },
  ];

  return (
    <div className="traffic-panel">
      <h3 className="traffic-title">流量倒推</h3>
      <p className="traffic-subtitle">为达成目标利润所需最低流量</p>
      <div className="traffic-grid">
        {items.map((item, i) => (
          <div className="traffic-item" key={i}>
            <div className="traffic-label">{item.label}</div>
            <div className="traffic-value">{fmt(item.yearly)}<span className="traffic-unit">{item.unit}</span></div>
            <div className="traffic-daily">日均 {fmtDaily(item.yearly)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
