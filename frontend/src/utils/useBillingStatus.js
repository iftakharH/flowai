import { useEffect, useState } from 'react';
import api from '../services/api';

// One shared request per browser session. A failed call is not cached so a
// later page can retry.
let cachedStatus = null;

const loadBillingStatus = () => {
  if (!cachedStatus) {
    cachedStatus = api.get('/billing/status')
      .then(({ data }) => Boolean(data?.configured))
      .catch(() => {
        cachedStatus = null;
        return false;
      });
  }
  return cachedStatus;
};

const useBillingStatus = () => {
  const [state, setState] = useState({ loading: true, configured: false });

  useEffect(() => {
    let active = true;
    loadBillingStatus().then((configured) => {
      if (active) setState({ loading: false, configured });
    });
    return () => { active = false; };
  }, []);

  return state;
};

export default useBillingStatus;
