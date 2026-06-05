import { useState, useMemo, useEffect } from 'react';

// ========== 利润倒推模式 ==========

const REVERSE_DEFAULTS = {
  targetProfit: 500000,
  targetProfitRate: 15,
  grossMarginRate: 50,
  expressFee: 1.8,
  packingFee: 0.7,
  aov: 65,
  conversionRate: 3,
  returnRate: 20,
  unshippedRefundRate: 3,
  promoSalesRatio: 30,
  inflationFactor: 1.5,
  taxRate: 6.5,
  lossRate: 2,
  customCosts: [{ id: 'cost_1', name: '超级工厂', amount: 106800 }],
};

// ========== 运营预测模式 ==========

const FORECAST_DEFAULTS = {
  dailyPromoBudget: 2000,
  currentROI: 2.5,
  grossMarginRate: 50,
  expressFee: 1.8,
  packingFee: 0.7,
  aov: 65,
  paidTrafficRatio: 30,
  inflationFactor: 1.5,
  conversionRate: 3,
  returnRate: 20,
  unshippedRefundRate: 3,
  taxRate: 6.5,
  lossRate: 2,
  customCosts: [{ id: 'cost_1', name: '超级工厂', amount: 106800 }],
};

function loadParams(key, defaults) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaults, ...parsed };
    }
  } catch {}
  return { ...defaults };
}

function saveParams(key, params) {
  try {
    localStorage.setItem(key, JSON.stringify(params));
  } catch {}
}

// ========== 利润倒推计算 ==========

function calcReverse(params) {
  const {
    targetProfit, targetProfitRate, grossMarginRate,
    expressFee, packingFee, aov,
    returnRate, unshippedRefundRate,
    promoSalesRatio, inflationFactor,
    taxRate, lossRate, customCosts,
    conversionRate,
  } = params;

  const yearOtherCost = (customCosts || []).reduce((sum, c) => sum + (c.amount || 0), 0);

  // 1. 基本销售额倒推
  const yearNetSales = targetProfit / (targetProfitRate / 100);
  const yearGMV = yearNetSales / (1 - returnRate / 100 - unshippedRefundRate / 100);
  const yearReturn = yearGMV * (returnRate / 100);
  const yearUnshippedRefund = yearGMV * (unshippedRefundRate / 100);

  // 2. 货品与履约总成本
  const yearOrders = yearGMV / aov;
  const yearExpressPacking = yearOrders * (expressFee + packingFee);
  const yearGoodsFulfillment = yearNetSales * (1 - grossMarginRate / 100);
  const yearPurchaseCost = yearGoodsFulfillment - yearExpressPacking;

  // 3. 扣除项与推广预算
  const contributionMargin = yearNetSales * (grossMarginRate / 100);
  const yearTax = yearNetSales * (taxRate / 100);
  const yearLoss = yearGMV * (lossRate / 100);
  const yearPromoFee = contributionMargin - targetProfit - yearTax - yearLoss - yearOtherCost;

  // 4. KPI 计算
  const promoSales = yearGMV * (promoSalesRatio / 100);
  const realROI = yearPromoFee > 0 ? promoSales / yearPromoFee : 0;
  const settledROI = realROI * inflationFactor;
  const netMarginPerGMV = (1 - returnRate / 100 - unshippedRefundRate / 100) * (grossMarginRate / 100) - lossRate / 100;
  const breakevenROI = netMarginPerGMV > 0 ? 1 / netMarginPerGMV : 0;
  const breakevenROIRealtime = breakevenROI / inflationFactor;

  // 5. 流量倒推
  const yearBuyers = yearOrders;
  const yearVisitors = conversionRate > 0 ? yearBuyers / (conversionRate / 100) : 0;

  const toDaily = (v) => v / 365;
  const toMonthly = (v) => v / 12;
  const toRatio = (v) => yearGMV > 0 ? (v / yearGMV * 100) : 0;

  return {
    yearGMV, yearNetSales, yearReturn, yearUnshippedRefund,
    yearOrders, yearExpressPacking, yearGoodsFulfillment, yearPurchaseCost,
    contributionMargin, yearPromoFee, yearTax, yearLoss, yearOtherCost,
    targetProfit, netProfitRate: targetProfitRate,
    realROI, settledROI, breakevenROI, breakevenROIRealtime,
    promoSales,
    yearBuyers, yearVisitors,
    toDaily, toMonthly, toRatio,
  };
}

// ========== 运营预测计算 ==========

function calcForecast(params) {
  const {
    dailyPromoBudget, currentROI, grossMarginRate,
    expressFee, packingFee, aov,
    paidTrafficRatio, inflationFactor,
    returnRate, unshippedRefundRate,
    taxRate, lossRate, customCosts,
    conversionRate,
  } = params;

  const yearOtherCost = (customCosts || []).reduce((sum, c) => sum + (c.amount || 0), 0);

  // 1. 正向推算GMV
  const dailyPromoSales = dailyPromoBudget * currentROI;
  const dailyGMV = paidTrafficRatio > 0 ? dailyPromoSales / (paidTrafficRatio / 100) : 0;
  const yearGMV = dailyGMV * 365;
  const yearPromoFee = dailyPromoBudget * 365;

  // 2. 净销售额
  const yearNetSales = yearGMV * (1 - returnRate / 100 - unshippedRefundRate / 100);
  const yearReturn = yearGMV * (returnRate / 100);
  const yearUnshippedRefund = yearGMV * (unshippedRefundRate / 100);

  // 3. 货品与履约总成本
  const yearOrders = yearGMV / aov;
  const yearExpressPacking = yearOrders * (expressFee + packingFee);
  const yearGoodsFulfillment = yearNetSales * (1 - grossMarginRate / 100);
  const yearPurchaseCost = yearGoodsFulfillment - yearExpressPacking;

  // 4. 扣除项
  const contributionMargin = yearNetSales * (grossMarginRate / 100);
  const yearTax = yearNetSales * (taxRate / 100);
  const yearLoss = yearGMV * (lossRate / 100);

  // 5. 净利润
  const yearNetProfit = contributionMargin - yearPromoFee - yearTax - yearLoss - yearOtherCost;
  const netProfitRate = yearNetSales > 0 ? (yearNetProfit / yearNetSales * 100) : 0;

  // 6. KPI
  const promoSales = yearGMV * (paidTrafficRatio / 100);
  const settledROI = currentROI * inflationFactor;
  const netMarginPerGMV = (1 - returnRate / 100 - unshippedRefundRate / 100) * (grossMarginRate / 100) - lossRate / 100;
  const breakevenROI = netMarginPerGMV > 0 ? 1 / netMarginPerGMV : 0;
  const breakevenROIRealtime = breakevenROI / inflationFactor;

  // 7. 流量
  const yearBuyers = yearOrders;
  const yearVisitors = conversionRate > 0 ? yearBuyers / (conversionRate / 100) : 0;

  const toDaily = (v) => v / 365;
  const toMonthly = (v) => v / 12;
  const toRatio = (v) => yearGMV > 0 ? (v / yearGMV * 100) : 0;

  return {
    yearGMV, yearNetSales, yearReturn, yearUnshippedRefund,
    yearOrders, yearExpressPacking, yearGoodsFulfillment, yearPurchaseCost,
    contributionMargin, yearPromoFee, yearTax, yearLoss, yearOtherCost,
    targetProfit: yearNetProfit, netProfitRate,
    realROI: currentROI, settledROI, breakevenROI, breakevenROIRealtime,
    promoSales,
    yearBuyers, yearVisitors,
    toDaily, toMonthly, toRatio,
  };
}

// ========== Hooks ==========

export function useReverseCalc() {
  const [params, setParams] = useState(() => loadParams('fm_reverse', REVERSE_DEFAULTS));

  useEffect(() => { saveParams('fm_reverse', params); }, [params]);

  const updateParam = (key, value) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const result = useMemo(() => calcReverse(params), [params]);

  return { params, updateParam, result };
}

export function useForecastCalc() {
  const [params, setParams] = useState(() => loadParams('fm_forecast', FORECAST_DEFAULTS));

  useEffect(() => { saveParams('fm_forecast', params); }, [params]);

  const updateParam = (key, value) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const result = useMemo(() => calcForecast(params), [params]);

  return { params, updateParam, result };
}

export { REVERSE_DEFAULTS, FORECAST_DEFAULTS };
