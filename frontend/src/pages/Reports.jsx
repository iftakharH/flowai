import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileText,
  PieChart as PieChartIcon,
  Printer,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import ProGate from '../components/ProGate';
import api from '../services/api';
import useSettings from '../context/useSettings';
import { formatCurrency } from '../utils/format';
import { localDateOnly, shiftMonth } from '../utils/date';
import { Skeleton } from '../components/ui/Skeleton';
import { Button } from '../components/ui/Button';

const CHART_COLORS = ['#657b67', '#c97958', '#b68c4a', '#5f8394', '#886b86', '#8a9a8c', '#d6a27a', '#7f8f99'];
const compactMoney = (value) => {
  const number = Number(value) || 0;
  if (Math.abs(number) >= 1000) return `$${(number / 1000).toFixed(Math.abs(number) % 1000 === 0 ? 0 : 1)}k`;
  return `$${Math.round(number)}`;
};

const Delta = ({ current, previous, goodWhenUp = true }) => {
  if (!previous && !current) return <span className="report-delta report-delta-flat">No activity yet</span>;
  if (!previous) return <span className="report-delta report-delta-flat">First month with data</span>;
  const pct = Math.round(((current - previous) / previous) * 100);
  const up = pct >= 0;
  const good = up === goodWhenUp;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`report-delta ${good ? 'report-delta-good' : 'report-delta-bad'}`}>
      <Icon size={13} /> {up ? '+' : ''}{pct}% vs last month
    </span>
  );
};

const CategoryTooltip = ({ active, payload, total }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const share = total > 0 ? Math.round((item.value / total) * 100) : 0;
  return (
    <div className="chart-tooltip">
      <p>{item.name}</p>
      <span className="chart-tooltip-row"><i style={{ background: item.payload?.fill }} /> Spent <strong>{formatCurrency(item.value, { maximumFractionDigits: 2 })}</strong></span>
      <span className="chart-tooltip-row"><i style={{ background: 'transparent' }} /> Share <strong>{share}%</strong></span>
    </div>
  );
};

const PaceTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload || {};
  return (
    <div className="chart-tooltip">
      <p>Day {label}</p>
      <span className="chart-tooltip-row"><i style={{ background: '#c97958' }} /> Spent so far <strong>{formatCurrency(point.expense, { maximumFractionDigits: 2 })}</strong></span>
      <span className="chart-tooltip-row"><i style={{ background: '#657b67' }} /> Income so far <strong>{formatCurrency(point.income, { maximumFractionDigits: 2 })}</strong></span>
    </div>
  );
};

const Reports = () => {
  const { settings } = useSettings();
  const currentMonth = localDateOnly().slice(0, 7);
  const [report, setReport] = useState(null);
  const [month, setMonth] = useState(currentMonth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReport = useCallback(async (targetMonth) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/reports/monthly', { params: { month: targetMonth, today: localDateOnly() } });
      setReport(data);
    } catch (err) {
      setReport(null);
      setError(err.response?.data?.message || 'The report could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (settings.plan !== 'pro') return undefined;
    loadReport(month);
  }, [month, settings.plan, loadReport]);

  const monthLabel = useMemo(() => {
    const [year, monthNumber] = String(month).split('-').map(Number);
    if (!year || !monthNumber) return month;
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
  }, [month]);

  const generatedOn = useMemo(() => new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date()), []);

  const incomeRow = report?.totals?.find((item) => item._id === 'income');
  const expenseRow = report?.totals?.find((item) => item._id === 'expense');
  const prevIncomeRow = report?.previous?.find((item) => item._id === 'income');
  const prevExpenseRow = report?.previous?.find((item) => item._id === 'expense');
  const income = Number(incomeRow?.total) || 0;
  const spent = Number(expenseRow?.total) || 0;
  const prevIncome = Number(prevIncomeRow?.total) || 0;
  const prevSpent = Number(prevExpenseRow?.total) || 0;
  const net = income - spent;
  const prevNet = prevIncome - prevSpent;
  const topCategory = report?.categories?.[0]?.total || 1;

  const categories = useMemo(
    () => (report?.categories || []).map((item, index) => ({
      name: item._id,
      value: Number(item.total) || 0,
      count: item.count || 0,
      fill: CHART_COLORS[index % CHART_COLORS.length],
    })),
    [report],
  );

  // Cumulative spending and income by day so the pace is easy to read.
  const paceData = useMemo(() => {
    if (!report) return [];
    const byDay = new Map((report.daily || []).map((row) => [row._id, row]));
    const days = report.daysInMonth || 31;
    const [year, monthNumber] = String(report.month).split('-').map(Number);
    let cumulativeExpense = 0;
    let cumulativeIncome = 0;
    return Array.from({ length: days }, (_, index) => {
      const day = index + 1;
      const key = `${year}-${String(monthNumber).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const row = byDay.get(key) || { income: 0, expense: 0 };
      cumulativeExpense += Number(row.expense) || 0;
      cumulativeIncome += Number(row.income) || 0;
      return { day: String(day), expense: cumulativeExpense, income: cumulativeIncome };
    });
  }, [report]);

  const hasPaceData = useMemo(
    () => paceData.some((point) => point.expense > 0 || point.income > 0),
    [paceData],
  );

  const changeMonth = (nextMonth) => {
    if (!nextMonth) return;
    setMonth(nextMonth);
  };

  return (
    <AppLayout>
      <div className="space-y-7 pb-4">
        <header className="page-header print-hide">
          <div>
            <p className="eyebrow">A monthly read</p>
            <h1 className="page-title">Reports that tell a story.</h1>
            <p className="page-subtitle">See where the month went and what changed from the inside out.</p>
          </div>
          <FileText className="text-[var(--sage-dark)]" size={24} />
        </header>

        <ProGate
          title="Monthly reports are a Pro feature"
          copy="Turn your ledger into a clean monthly review you can save or share."
        >
          <section className="panel print-hide flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="section-note">Choose a month</p>
              <div className="report-month-controls">
                <button type="button" className="icon-button" onClick={() => changeMonth(shiftMonth(month, -1))} aria-label="Previous month">
                  <ChevronLeft size={17} />
                </button>
                <input
                  className="field-control"
                  type="month"
                  value={month}
                  onChange={(event) => changeMonth(event.target.value)}
                  aria-label="Report month"
                />
                <button type="button" className="icon-button" onClick={() => changeMonth(shiftMonth(month, 1))} aria-label="Next month">
                  <ChevronRight size={17} />
                </button>
                {month !== currentMonth && (
                  <button type="button" className="button-quiet text-sm" onClick={() => changeMonth(currentMonth)}>This month</button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => loadReport(month)}>
                Refresh
              </Button>
              <button type="button" className="button-secondary" onClick={() => window.print()}>
                <Printer size={16} /> Print / save
              </button>
            </div>
          </section>

          {loading && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-28" />)}
              </div>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <Skeleton className="h-72" />
                <Skeleton className="h-72" />
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="empty-state panel p-8">
              <div>
                <p className="m-0 text-sm">{error}</p>
                <button type="button" className="button-primary mt-4" onClick={() => loadReport(month)}>Try again</button>
              </div>
            </div>
          )}

          {!loading && !error && report && (
            <div className="report-document">
              <div className="print-report-head">
                <div className="brand-lockup">
                  <span className="brand-mark"><FileText size={17} /></span>
                  <span><span className="brand-name">FlowAI</span><span className="brand-note">personal finance</span></span>
                </div>
                <div className="print-report-title">
                  <span>Monthly report</span>
                  <strong>{monthLabel}</strong>
                </div>
                <div className="print-report-meta">
                  <span>Generated</span>
                  <strong>{generatedOn}</strong>
                </div>
              </div>

              <section className="report-totals">
                <div className="report-total-card">
                  <span>Money in</span>
                  <strong>{formatCurrency(income)}</strong>
                  <small>{incomeRow?.count || 0} entries</small>
                  <Delta current={income} previous={prevIncome} goodWhenUp />
                </div>
                <div className="report-total-card">
                  <span>Money out</span>
                  <strong>{formatCurrency(spent)}</strong>
                  <small>{expenseRow?.count || 0} entries</small>
                  <Delta current={spent} previous={prevSpent} goodWhenUp={false} />
                </div>
                <div className="report-total-card">
                  <span>Net change</span>
                  <strong className={net >= 0 ? 'status-positive' : 'status-negative'}>
                    {net >= 0 ? '+' : '-'}{formatCurrency(Math.abs(net))}
                  </strong>
                  <small>Last month: {prevNet >= 0 ? '+' : '-'}{formatCurrency(Math.abs(prevNet))}</small>
                  <Delta current={net} previous={prevNet} goodWhenUp />
                </div>
                <div className="report-total-card">
                  <span>Top category</span>
                  <strong>{report.categories?.[0]?._id || 'None yet'}</strong>
                  <small>{formatCurrency(report.categories?.[0]?.total || 0)} this month</small>
                </div>
              </section>

              <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="panel p-5 md:p-7">
                  <div className="section-heading">
                    <div><p className="section-note">Where it went</p><h2 className="section-title">Spending by category</h2></div>
                    <PieChartIcon size={19} className="text-[var(--sage-dark)]" />
                  </div>
                  {categories.length ? (
                    <div className="report-split">
                      <div className="donut-wrap" role="img" aria-label={`Spending by category for ${monthLabel}`}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categories}
                              dataKey="value"
                              nameKey="name"
                              innerRadius="58%"
                              outerRadius="88%"
                              paddingAngle={2}
                              stroke="none"
                              animationDuration={650}
                            >
                              {categories.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                            </Pie>
                            <Tooltip content={<CategoryTooltip total={spent} />} />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="donut-center">
                          <strong>{formatCurrency(spent)}</strong>
                          <span>total spent</span>
                        </div>
                      </div>
                      <div className="report-categories">
                        {categories.slice(0, 6).map((item) => (
                          <div key={item.name}>
                            <div className="flex items-center justify-between gap-3">
                              <span className="report-category-name"><i style={{ background: item.fill }} />{item.name}</span>
                              <strong>{formatCurrency(item.value)}</strong>
                            </div>
                            <div className="health-track">
                              <span style={{ width: `${Math.min(100, (item.value / topCategory) * 100)}%`, background: item.fill }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--muted)]">No expenses in this month yet.</p>
                  )}
                </div>

                <div className="panel p-5 md:p-7">
                  <div className="section-heading">
                    <div><p className="section-note">The shape of the month</p><h2 className="section-title">Spending pace</h2></div>
                    <BarChart3 size={19} className="text-[var(--sage-dark)]" />
                  </div>
                  {hasPaceData ? (
                    <div className="chart-wrap chart-wrap-md" role="img" aria-label={`Cumulative spending and income by day for ${monthLabel}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={paceData} margin={{ top: 10, right: 8, bottom: 0, left: -8 }}>
                          <defs>
                            <linearGradient id="reportPaceArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#c97958" stopOpacity={0.28} />
                              <stop offset="100%" stopColor="#c97958" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--soft-line)" />
                          <XAxis dataKey="day" tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} interval={Math.max(0, Math.floor((report.daysInMonth || 31) / 6) - 1)} dy={6} />
                          <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={52} tickFormatter={compactMoney} />
                          <Tooltip content={<PaceTooltip />} cursor={{ stroke: 'var(--line)', strokeDasharray: '4 4' }} />
                          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                          <Area type="monotone" dataKey="expense" name="Spent so far" stroke="#c97958" strokeWidth={2.4} fill="url(#reportPaceArea)" activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }} animationDuration={700} />
                          <Line type="monotone" dataKey="income" name="Income so far" stroke="#657b67" strokeWidth={2.2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#ffffff' }} animationDuration={700} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--muted)]">No activity in this month yet.</p>
                  )}
                </div>
              </section>

              <div className="print-report-footer">
                <span>FlowAI · Private financial clarity</span>
                <span>{monthLabel} · Generated {generatedOn}</span>
              </div>
            </div>
          )}
        </ProGate>
      </div>
    </AppLayout>
  );
};

export default Reports;
