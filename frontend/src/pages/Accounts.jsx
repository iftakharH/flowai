import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, Loader2, Plus, Trash2, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/AppLayout';
import ProGate from '../components/ProGate';
import api from '../services/api';
import useSettings from '../context/useSettings';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { formatCurrency } from '../utils/format';

const Accounts = () => {
  const { settings } = useSettings();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [removingId, setRemovingId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('cash');
  const [openingBalance, setOpeningBalance] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/accounts');
      setAccounts(data || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Your accounts could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (settings.plan !== 'pro') return undefined;
    let active = true;
    setLoading(true);
    api.get('/accounts')
      .then(({ data }) => { if (active) { setAccounts(data || []); setError(''); } })
      .catch((err) => { if (active) setError(err.response?.data?.message || 'Your accounts could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [settings.plan]);

  const create = async (event) => {
    event.preventDefault();
    if (!name.trim()) return toast.error('Give the account a name');

    setCreating(true);
    try {
      await api.post('/accounts', {
        name: name.trim(),
        type,
        openingBalance: Number(openingBalance) || 0,
      });
      setName('');
      setOpeningBalance('');
      toast.success('Account added');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Account could not be added');
    } finally {
      setCreating(false);
    }
  };

  const remove = async (account) => {
    setRemovingId(account._id);
    try {
      await api.delete(`/accounts/${account._id}`);
      setAccounts((current) => current.filter((item) => item._id !== account._id));
      toast.success('Account removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Account could not be removed');
    } finally {
      setRemovingId('');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-7 pb-4">
        <header className="page-header mb-3">
          <div>
            <p className="eyebrow">Cards and cash, together</p>
            <h1 className="page-title">Your accounts.</h1>
            <p className="page-subtitle">Keep balances and spending sources in one clear place.</p>
          </div>
          <CreditCard className="text-[var(--sage-dark)]" size={24} />
        </header>

        <ProGate title="Accounts are a Pro feature" copy="Track cards, cash accounts, and the balance behind your full financial picture.">
          {loading && (
            <div className="goals-layout">
              <Skeleton className="h-96" />
              <div className="grid gap-3"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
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
                  <div><p className="section-note">Add one</p><h2 className="section-title">New account</h2></div>
                  <Plus size={19} className="text-[var(--sage-dark)]" />
                </div>
                <form onSubmit={create} className="grid gap-4">
                  <div>
                    <label className="field-label" htmlFor="account-name">Name</label>
                    <Input id="account-name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Everyday card" />
                  </div>
                  <div>
                    <span className="field-label">Type</span>
                    <div className="segmented-control">
                      <button type="button" className={type === 'cash' ? 'segmented-active' : ''} onClick={() => setType('cash')}>Cash</button>
                      <button type="button" className={type === 'card' ? 'segmented-active' : ''} onClick={() => setType('card')}>Card</button>
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="account-opening">Starting balance</label>
                    <Input id="account-opening" type="number" step="0.01" value={openingBalance} onChange={(event) => setOpeningBalance(event.target.value)} placeholder="0.00" />
                  </div>
                  <Button type="submit" disabled={creating}>
                    {creating ? <Loader2 size={17} className="animate-spin" /> : 'Add account'}
                  </Button>
                  <p className="m-0 text-xs leading-5 text-[var(--muted)]">
                    Link entries to an account from the Transactions page; balances update from those entries.
                  </p>
                </form>
              </section>

              <section className="grid content-start gap-3" aria-live="polite">
                {accounts.length ? accounts.map((account) => (
                  <article className="panel account-card" key={account._id}>
                    <span className="account-type-icon">{account.type === 'card' ? <CreditCard size={18} /> : <Wallet size={18} />}</span>
                    <div>
                      <p className="goal-name">{account.name}</p>
                      <p className="goal-meta">{account.type === 'card' ? 'Card' : 'Cash account'}{account.last4 ? ` ending ${account.last4}` : ''}</p>
                    </div>
                    <strong>{formatCurrency(account.balance)}</strong>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => remove(account)}
                      disabled={removingId === account._id}
                      aria-label={`Remove account ${account.name}`}
                    >
                      {removingId === account._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    </button>
                  </article>
                )) : (
                  <div className="empty-state panel p-8"><p>Add an account to start your net-worth view.</p></div>
                )}
              </section>
            </div>
          )}
        </ProGate>
      </div>
    </AppLayout>
  );
};

export default Accounts;
