import { PageHeader } from "../components/PageHeader";

const BASE_URL = 'https://hapi.dabeiliu.com/api';

interface ExchangeRate {
  Currency: {
    Code: string;
    Name: string;
  };
  Rate: number;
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

export default async function Rates() {
  const ratesData = await getRates();
  const rates = ratesData.data || [];

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      <div className="container mx-auto max-w-4xl">
        <PageHeader 
          title="实时汇率" 
          subtitle="全球主要货币对人民币实时汇率查询 (基准货币: CNY)" 
        />

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500">币种</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">代码</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">汇率 (100外币)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rates.map((item: ExchangeRate, index: number) => (
                  <tr key={index} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{item.Currency.Name}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-gray-500 font-mono">{item.Currency.Code}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-xl font-bold text-primary font-mono">{Number(item.Rate).toFixed(4)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {rates.length === 0 && (
             <div className="p-12 text-center text-gray-400">
               暂无数据
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
