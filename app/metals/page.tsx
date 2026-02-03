import { PageHeader } from "../components/PageHeader";

const BASE_URL = 'https://hapi.dabeiliu.com/api';

interface Metal {
  TradingVenue: string;
  Symbol: string;
  Type: string;
  Title: string;
  Price: number;
  PrevClose: number;
  KpPrice: number;
  MaxPrice: number;
  MinPrice: number;
  Unit: string;
  Currency: {
    Name: string;
  };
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

export default async function Metals() {
  const data = await getMetals();
  const metals = data.data || [];

  // Group by Type (Gold/Silver)
  const golds = metals.filter((m: Metal) => m.Type === '黄金');
  const silvers = metals.filter((m: Metal) => m.Type === '白银');

  const MetalCard = ({ item }: { item: Metal }) => {
    const base = item.PrevClose > 0 ? item.PrevClose : item.KpPrice;
    const change = item.Price - base;
    const percent = base > 0 ? (change / base) * 100 : 0;
    const isUp = change >= 0;

    let exchangeName = item.TradingVenue;
    if (item.TradingVenue === 'SGE') exchangeName = '上海黄金交易所';
    else if (item.TradingVenue === 'COMEX') exchangeName = '纽约商品交易所';
    else if (item.TradingVenue === 'LONDON') exchangeName = '伦敦金银市场';

    return (
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{item.Title}</h3>
            <span className="inline-block mt-1 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md font-medium">
              {exchangeName}
            </span>
          </div>
          <div className="text-right">
             <div className={`text-2xl font-bold ${isUp ? 'text-red-500' : 'text-green-500'}`}>
               {item.Price.toFixed(2)}
             </div>
             <div className={`text-sm font-medium ${isUp ? 'text-red-500' : 'text-green-500'}`}>
               {isUp ? '+' : ''}{change.toFixed(2)} ({isUp ? '+' : ''}{percent.toFixed(2)}%)
             </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-gray-400">最高</span>
            <span className="font-mono text-gray-700">{item.MaxPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-gray-400">最低</span>
            <span className="font-mono text-gray-700">{item.MinPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-gray-400">开盘</span>
            <span className="font-mono text-gray-700">{item.KpPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-gray-400">昨收</span>
            <span className="font-mono text-gray-700">{item.PrevClose > 0 ? item.PrevClose.toFixed(2) : '--'}</span>
          </div>
        </div>
        
        <div className="mt-4 pt-3 border-t border-gray-50 text-right">
          <span className="text-xs text-gray-400">单位：{item.Currency?.Name || '人民币'}/{item.Unit}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      <div className="container mx-auto max-w-6xl">
        <PageHeader 
          title="金银行情" 
          subtitle="全球主要市场贵金属实时报价，把握投资良机" 
        />

        {/* Gold Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">👑</span>
            <h2 className="text-xl font-bold text-gray-800">黄金行情</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {golds.map((item: Metal, index: number) => (
              <MetalCard key={`gold-${index}`} item={item} />
            ))}
          </div>
        </div>

        {/* Silver Section */}
        <div>
           <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">⚪</span>
            <h2 className="text-xl font-bold text-gray-800">白银行情</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {silvers.map((item: Metal, index: number) => (
              <MetalCard key={`silver-${index}`} item={item} />
            ))}
          </div>
        </div>

        {metals.length === 0 && (
           <div className="bg-white rounded-3xl p-12 text-center text-gray-400 shadow-sm border border-gray-100">
             暂无数据
           </div>
        )}
      </div>
    </div>
  );
}
