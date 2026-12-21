import React, { useCallback, useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Loader2, Plus, Target, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/AppLayout';
import ProGate from '../components/ProGate';
import api from '../services/api';
import useSettings from '../context/useSettings';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { formatCurrency } from '../utils/format';
import { formatDateOnly, localDateOnly } from '../utils/date';

const DAY_MS = 24 * 60 * 60 * 1000;

const goalInsight = (goal) => {
  const target = Number(goal.targetAmount) || 0;
  const saved = Number(goal.savedAmount) || 0;
  const percent = target > 0 ? Math.min(100, Math.max(0, (saved / target) * 100)) : 0;
  const remaining = Math.max(0, target - saved);
  const deadline = new Date(goal.deadline);
  const today = new Date(`${localDateOnly()}T00:00:00.000Z`);
  const daysLeft = Number.isNaN(deadline.getTime())
    ? 0
    : Math.ceil((deadline.getTime() - today.getTime()) / DAY_MS);
  const completed = target > 0 && saved >= target;
  let pace = null;
  if (!completed && remaining > 0) {
    const monthsLeft = Math.max(1, Math.ceil(Math.max(1, daysLeft) / 30));
    pace = remaining / monthsLeft;
  }
  return { percent, remaining, completed, daysLeft, pace, overdue: !completed && daysLeft < 0 };
};

const Goals = () => {
  const { settings } = useSettings();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [savedDraft, setSavedDraft] = useState('');
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/goals');
      setGoals(data || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Your goals could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (settings.plan !== 'pro') return undefined;
    let active = true;
    setLoading(true);
    api.get('/goals')
      .then(({ data }) => { if (active) { setGoals(data || []); setError(''); } })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Your goals could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [settings.plan]);

  const create = async (event) => {
    event.preventDefault();
    const amount = Number(targetAmount);
    if (!name.trim()) return toast.error('Give your goal a name');
    if (!amount || amount <= 0) return toast.error('Enter a target greater than zero');

    setCreating(true);
    try {
      await api.post('/goals', {
        name: name.trim(),
        targetAmount: amount,
        savedAmount: 0,
        deadline,
      });
      setName('');
      setTargetAmount('');
      setDeadline('');
      toast.success('Goal created');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Goal could not be created');
    } finally {
      setCreating(false);
    }
  };

  const remove = async (goal) => {
    setBusyId(goal._id);
    try {
      await api.delete(`/goals/${goal._id}`);
      setGoals((current) => current.filter((item) => item._id !== goal._id));
      toast.success('Goal removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Goal could not be removed');
    } finally {
      setBusyId('');
    }
  };

  const startEdit = (goal) => {
    setEditingId(goal._id);
    setSavedDraft(String(Number(goal.savedAmount) || 0));
  };

  const saveSaved = async (goal) => {
    const saved = Number(savedDraft);
    if (Number.isNaN(saved) || saved < 0) return toast.error('Saved amount cannot be negative');

    setBusyId(goal._id);
    try {
      const { data } = await api.put(`/goals/${goal._id}`, { savedAmount: saved });
      setGoals((current) => current.map((item) => (item._id === goal._id ? { ...item, ...data } : item)));
      setEditingId('');
      toast.success('Savings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Savings could not be updated');
    } finally {
      setBusyId('');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-7 pb-4">
        <header className="page-header mb-3">
          <div>
            <p className="eyebrow">A future worth making room for</p>
            <h1 className="page-title">Savings goals.</h1>
            <p className="page-subtitle">Give a number a name, a date, and a path forward.</p>
          </div>
          <Target className="text-[var(--sage-dark)]" size={24} />
        </header>

        <ProGate title="Goals are a Pro feature" copy="Use targets and deadlines to make surplus money feel tangible.">
          {loading && (
            <div className="goals-layout">
              <Skeleton className="h-96" />
              <div className="grid gap-3"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>
            </div>
          )}

          {!loading && error && (
            <div className="empty-state panel p-8">
              <div><p className="m-0 text-sm">{error}</p><button type="button" className="button-primary mt-4" onClick={load}>Try again</button></div>
            </div>
          )}

          {!loading && !error && (
            <div className="goals-layout">
              <section className="panel p-5 md:p-7">
                <div className="section-heading">
                  <div><p className="section-note">Start one</p><h2 className="section-title">New goal</h2></div>
                  <Plus size={19} className="text-[var(--sage-dark)]" />
                </div>
                <form onSubmit={create} className="grid gap-4">
                  <div>
                    <label className="field-label" htmlFor="goal-name">Goal name</label>
                    <Input id="goal-name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Emergency fund" />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="goal-target">Target amount</label>
                    <Input id="goal-target" required type="number" min="1" step="0.01" value={targetAmount} onChange={(event) => setTargetAmount(event.target.value)} placeholder="5000" />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="goal-deadline">Deadline</label>
                    <Input id="goal-deadline" required type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
                  </div>
                  <Button type="submit" disabled={creating}>
                    {creating ? <Loader2 size={17} className="animate-spin" /> : 'Create goal'}
                  </Button>
                </form>
              </section>

              <section className="grid content-start gap-3" aria-live="polite">
                {goals.length ? goals.map((goal) => {
                  const insight = goalInsight(goal);
                  const isEditing = editingId === goal._id;
                  return (
                    <article className="panel goal-card" key={goal._id}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="goal-name">{goal.name} {insight.completed && <CheckCircle2 size={15} className="inline text-[var(--sage-dark)]" aria-label="Completed" />}</p>
                          <p className="goal-meta">
                            <CalendarClock size={13} /> due {formatDateOnly(goal.deadline, { month: 'short', day: 'numeric', year: 'numeric' })}
                            {insight.overdue && <span className="status-negative"> · overdue</span>}
                            {insight.completed && <span className="status-positive"> · completed</span>}
                          </p>
                        </div>
                        <button type="button" className="icon-button" onClick={() => remove(goal)} disabled={busyId === goal._id} aria-label={`Delete goal ${goal.name}`}>
                          {busyId === goal._id && !isEditing ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                        </button>
                      </div>

                      <div className="flex items-end justify-between gap-3">
                        <strong>{formatCurrency(goal.savedAmount)}</strong>
                        <span>of {formatCurrency(goal.targetAmount)} · {Math.round(insight.percent)}%</span>
                      </div>
                      <div className="budget-meter"><span className="budget-meter-safe" style={{ width: `${insight.percent}%` }} /></div>

                      <div className="goal-footer">
                        {insight.completed ? (
                          <span className="goal-pace status-positive">You reached this goal.</span>
                        ) : (
                          <span className="goal-pace">
                            {insight.daysLeft > 0 && insight.pace !== null
                              ? `Put aside about ${formatCurrency(insight.pace)}/month to make it on time.`
                              : insight.overdue ? 'The deadline has passed — adjust the saved amount or add a new goal.' : ''}
                          </span>
                        )}

                        {isEditing ? (
                          <div className="goal-edit-row">
                            <Input
                              id={`goal-saved-${goal._id}`}
                              type="number"
                              min="0"
                              step="0.01"
                              value={savedDraft}
                              onChange={(event) => setSavedDraft(event.target.value)}
                              aria-label={`Saved amount for ${goal.name}`}
                            />
                            <Button type="button" onClick={() => saveSaved(goal)} disabled={busyId === goal._id}>
                              {busyId === goal._id ? <Loader2 size={15} className="animate-spin" /> : 'Save'}
                            </Button>
                            <button type="button" className="button-quiet" onClick={() => setEditingId('')}>Cancel</button>
                          </div>
                        ) : (
                          <button type="button" className="button-quiet" onClick={() => startEdit(goal)}>Update saved amount</button>
                        )}
                      </div>
                    </article>
                  );
                }) : (
                  <div className="empty-state panel p-8"><p>Set a goal to give your surplus somewhere useful to go.</p></div>
                )}
              </section>
            </div>
          )}
        </ProGate>
      </div>
    </AppLayout>
  );
};

export default Goals;
