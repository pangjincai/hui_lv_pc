import BanksClient from './BanksClient';

const BASE_URL = 'https://hapi.dabeiliu.com/api';

async function getBankRates() {
  try {
    const res = await fetch(`${BASE_URL}/banks`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('Failed to fetch bank rates');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

async function getCurrencies() {
  try {
    const res = await fetch(`${BASE_URL}/currencies`, { next: { revalidate: 3600 } }); // Cache currencies longer
    if (!res.ok) throw new Error('Failed to fetch currencies');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

export default async function BanksPage() {
  const [ratesRes, currenciesRes] = await Promise.all([
    getBankRates(),
    getCurrencies()
  ]);

  const initialRates = ratesRes.data || [];
  const currencies = currenciesRes.data || [
    { Code: 'USD', Name: '美元' },
    { Code: 'EUR', Name: '欧元' },
    { Code: 'JPY', Name: '日元' },
    { Code: 'HKD', Name: '港币' },
    { Code: 'GBP', Name: '英镑' },
    { Code: 'AUD', Name: '澳元' },
    { Code: 'CAD', Name: '加元' },
    { Code: 'SGD', Name: '加元' },
    { Code: 'CHF', Name: '瑞郎' },
  ];

  return <BanksClient initialRates={initialRates} currencies={currencies} />;
}
