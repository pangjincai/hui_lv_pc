import Link from "next/link";
import { ArrowRight, Globe, Building2, Coins, TrendingUp } from "lucide-react";
import { StatCarousel } from "./components/StatCarousel";

const BASE_URL = 'https://hapi.dabeiliu.com/api';

// Types
interface ExchangeRate {
  Currency: {
    Code: string;
    Name: string;
  };
  Rate: number;
}

interface BankRate {
  Bank: {
    Name: string;
  };
  Currency: {
    Code: string;
  };
  HuiOut: number; // 现汇卖出
  HuiIn: number; // 现汇买入
}

interface Metal {
  TradingVenue: string;
  Symbol: string;
  Type: string;
  Title: string;
  Price: number;
  PrevClose: number;
  KpPrice: number;
}

async function getRates() {
  try {
    const res = await fetch(`${BASE_URL}/rates/latest`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('Failed to fetch rates');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

async function getMetals() {
  try {
    const res = await fetch(`${BASE_URL}/metals`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('Failed to fetch metals');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

async function getBankRates() {
  try {
    const res = await fetch(`${BASE_URL}/banks`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('Failed to fetch bank rates');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

export default async function Home() {
  const ratesData = await getRates();
  const metalsData = await getMetals();
  const bankRatesData = await getBankRates();

  // 1. Process Rates (Carousel 1)
  const targetCurrencies = [
    { code: 'USD', name: '美元' },
    { code: 'JPY', name: '日元' },
    { code: 'GBP', name: '英镑' },
    { code: 'EUR', name: '欧元' }
  ];

  const rateItems = targetCurrencies.map(curr => {
    const found = ratesData.data?.find((r: ExchangeRate) => r.Currency.Code === curr.code);
    return {
      name: `${curr.name}/人民币`,
      rate: found ? (found.Rate).toFixed(4) : '--'
    };
  });

  // Split into 2 groups: [USD, JPY] and [GBP, EUR]
  const rateSlides = [
    <div key="g1" className="w-full space-y-2">
      {rateItems.slice(0, 2).map((item, i) => (
        <div key={i} className="flex justify-between items-center px-4">
          <span className="text-gray-600">{item.name}</span>
          <span className="text-2xl font-bold text-primary">{item.rate}</span>
        </div>
      ))}
    </div>,
    <div key="g2" className="w-full space-y-2">
      {rateItems.slice(2, 4).map((item, i) => (
        <div key={i} className="flex justify-between items-center px-4">
          <span className="text-gray-600">{item.name}</span>
          <span className="text-2xl font-bold text-primary">{item.rate}</span>
        </div>
      ))}
    </div>
  ];

  // 2. Process Bank Rates (Carousel 2)
  // Only for USD (Currency Code = 'USD')
  const validBankRates = bankRatesData.data?.filter((r: BankRate) => 
    r.HuiOut > 0 && r.HuiIn > 0 && r.Currency.Code === 'USD'
  ) || [];
  
  // Sort by HuiOut ASC (Lowest Sell - Best for buying foreign currency)
  const bestSell = [...validBankRates].sort((a, b) => a.HuiOut - b.HuiOut)[0];
  // Sort by HuiIn DESC (Highest Buy - Best for selling foreign currency)
  const bestBuy = [...validBankRates].sort((a, b) => b.HuiIn - a.HuiIn)[0];

  const bankSlides = [
    <div key="sell" className="flex flex-col items-center">
       <span className="text-sm text-gray-500 mb-1">最低卖出 (美元)</span>
       <span className="text-3xl font-bold text-green-600 mb-1">{bestSell ? Number(bestSell.HuiOut).toFixed(4) : '--'}</span>
       <span className="text-sm font-medium bg-green-50 text-green-700 px-3 py-0.5 rounded-full">{bestSell?.Bank?.Name || '--'}</span>
    </div>,
    <div key="buy" className="flex flex-col items-center">
       <span className="text-sm text-gray-500 mb-1">最高买入 (美元)</span>
       <span className="text-3xl font-bold text-red-600 mb-1">{bestBuy ? Number(bestBuy.HuiIn).toFixed(4) : '--'}</span>
       <span className="text-sm font-medium bg-red-50 text-red-700 px-3 py-0.5 rounded-full">{bestBuy?.Bank?.Name || '--'}</span>
    </div>
  ];


  // 3. Process Metals (Carousel 3)
  const getMetalDisplay = (m: Metal | undefined, name: string) => {
    if (!m) return { name, price: '--', change: 0, percent: '0.00' };
    const base = m.PrevClose > 0 ? m.PrevClose : m.KpPrice;
    const change = m.Price - base;
    const percent = base > 0 ? (change / base) * 100 : 0;
    return {
      name,
      price: m.Price.toFixed(2),
      change,
      percent: percent.toFixed(2)
    };
  };

  // Find metals
  const nyGold = metalsData.data?.find((m: Metal) => (m.TradingVenue === 'COMEX' || m.TradingVenue.includes('纽约')) && m.Type === '黄金');
  const nySilver = metalsData.data?.find((m: Metal) => (m.TradingVenue === 'COMEX' || m.TradingVenue.includes('纽约')) && m.Type === '白银');
  const ldGold = metalsData.data?.find((m: Metal) => m.Symbol === 'XAU' && m.TradingVenue.includes('伦敦'));
  const ldSilver = metalsData.data?.find((m: Metal) => m.Symbol === 'XAG' && m.TradingVenue.includes('伦敦'));
  // Domestic Market (SGE - Shanghai Gold Exchange)
  const shGold = metalsData.data?.find((m: Metal) => m.TradingVenue === 'SGE' && m.Type === '黄金');
  const shSilver = metalsData.data?.find((m: Metal) => m.TradingVenue === 'SGE' && m.Type === '白银');


  const nyGroup = [getMetalDisplay(nyGold, '纽约金'), getMetalDisplay(nySilver, '纽约银')];
  const ldGroup = [getMetalDisplay(ldGold, '伦敦金'), getMetalDisplay(ldSilver, '伦敦银')];
  const shGroup = [getMetalDisplay(shGold, '上海金'), getMetalDisplay(shSilver, '上海银')];

  const renderMetalSlide = (items: any[], title: string) => (
    <div className="w-full px-2">
      <h3 className="text-gray-500 text-sm mb-2 font-medium text-center">{title}</h3>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex justify-between items-center">
            <span className="text-gray-700 text-sm font-medium">{item.name}</span>
            <div className="text-right">
              <div className={`text-lg font-bold leading-none ${item.change >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                {item.price}
              </div>
              <div className={`text-xs ${item.change >= 0 ? 'text-red-400' : 'text-green-400'}`}>
                {item.change >= 0 ? '+' : ''}{item.percent}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const metalSlides = [
    renderMetalSlide(nyGroup, '纽约市场(USD)'),
    renderMetalSlide(ldGroup, '伦敦市场(USD)'),
    renderMetalSlide(shGroup, '国内市场(CNY)')
  ];

  return (
    <main className="flex min-h-screen flex-col items-center">
      {/* Header */}
      <header className="w-full bg-gradient-to-r from-primary to-secondary text-white py-12 px-4 md:px-8 text-center rounded-b-[3rem] shadow-lg mb-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">汇率助手</h1>
        <p className="text-xl md:text-2xl opacity-90 font-light">您的全球金融伴侣</p>
        <p className="text-sm md:text-base mt-2 opacity-75">Currency Assistant</p>
      </header>

      <div className="container max-w-6xl px-4 w-full">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 -mt-20 relative z-10">
          
          {/* Card 1: Rates Carousel */}
          <Link href="/rates" className="block">
            <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center text-center h-48 md:h-56 bg-white transition-transform hover:-translate-y-1 duration-300 cursor-pointer">
              <h3 className="text-gray-500 text-lg mb-2 font-medium">主要汇率</h3>
              <div className="w-full h-24">
                <StatCarousel slides={rateSlides} delay={4000} />
              </div>
            </div>
          </Link>

          {/* Card 2: Bank Rates Carousel */}
          <Link href="/banks" className="block">
            <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center text-center h-48 md:h-56 bg-white transition-transform hover:-translate-y-1 duration-300 cursor-pointer">
              <h3 className="text-gray-500 text-lg mb-2 font-medium">银行牌价最优</h3>
              <div className="w-full h-24">
                <StatCarousel slides={bankSlides} delay={5000} />
              </div>
            </div>
          </Link>

          {/* Card 3: Metals Carousel */}
          <Link href="/metals" className="block">
            <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center text-center h-48 md:h-56 bg-white transition-transform hover:-translate-y-1 duration-300 cursor-pointer">
              <div className="w-full h-32">
                <StatCarousel slides={metalSlides} delay={6000} />
              </div>
            </div>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <Link href="/rates" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex items-center h-full">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mr-6 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">实时汇率</h3>
                <p className="text-gray-500">Real-time Rates</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-blue-600 transition-colors" />
            </div>
          </Link>

          <Link href="/banks" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex items-center h-full">
              <div className="w-16 h-16 bg-cyan-50 rounded-full flex items-center justify-center mr-6 group-hover:scale-110 transition-transform">
                <Building2 className="w-8 h-8 text-cyan-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">银行牌价</h3>
                <p className="text-gray-500">Bank Settlement</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-cyan-600 transition-colors" />
            </div>
          </Link>

          <Link href="/deposits" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex items-center h-full">
              <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mr-6 group-hover:scale-110 transition-transform">
                <Coins className="w-8 h-8 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">外币存款</h3>
                <p className="text-gray-500">Currency Deposits</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-orange-600 transition-colors" />
            </div>
          </Link>

          <Link href="/metals" className="group">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex items-center h-full">
              <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mr-6 group-hover:scale-110 transition-transform">
                <Globe className="w-8 h-8 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-1">金银行情</h3>
                <p className="text-gray-500">Precious Metals</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-300 group-hover:text-yellow-600 transition-colors" />
            </div>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full bg-gray-50 py-8 text-center text-gray-400 text-sm mt-auto border-t border-gray-100">
        <p>© 2026 小汇手. All rights reserved.</p>
        <p className="mt-2">数据均来自网络，仅供参考</p>
      </footer>
    </main>
  );
}
