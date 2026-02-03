import { PageHeader } from "../../components/PageHeader";

const BASE_URL = 'https://hapi.dabeiliu.com/api';

interface BankRate {
  Bank: {
    Name: string;
    Code: string;
  };
  Currency: {
    Code: string;
    Name: string;
  };
  HuiIn: number;
  ChaoIn: number;
  HuiOut: number;
  ChaoOut: number;
  Date: string;
  Time: string;
}

async function getBankRates(bankCode: string) {
  try {
    const res = await fetch(`${BASE_URL}/banks?bank_code=${bankCode}`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('Failed to fetch bank rates');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

export default async function BankDetailPage({ params }: { params: { bankCode: string } }) {
  const { bankCode } = params;
  const res = await getBankRates(bankCode);
  const rates = res.data || [];

  // Get Bank Name from the first record (if available)
  const bankName = rates.length > 0 ? rates[0].Bank.Name : bankCode;

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      <div className="container mx-auto max-w-5xl">
        <PageHeader 
          title={`${bankName} 牌价`} 
          subtitle="该银行所有币种的实时汇率报价" 
        />

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/4">币种</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">现汇买入</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-blue-600 bg-blue-50/50">现汇卖出</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">现钞买入</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">现钞卖出</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-400">更新时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rates.length > 0 ? (
                  rates.map((item: BankRate, index: number) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{item.Currency.Name}</span>
                          <span className="text-gray-400 text-xs font-mono">{item.Currency.Code}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">
                        {Number(item.HuiIn).toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-blue-600 bg-blue-50/30">
                        {Number(item.HuiOut).toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">
                        {Number(item.ChaoIn).toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-gray-600">
                        {Number(item.ChaoOut).toFixed(4)}
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-gray-400 font-mono">
                        {item.Time}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      暂无该银行牌价数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <p className="mt-6 text-sm text-gray-400 text-center">
          * 数据更新可能存在延迟，实际交易请以银行柜台为准
        </p>
      </div>
    </div>
  );
}
