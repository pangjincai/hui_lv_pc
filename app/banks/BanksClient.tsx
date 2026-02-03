'use client';

import { useState } from 'react';
import { PageHeader } from "../components/PageHeader";
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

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
}

interface Currency {
  Code: string;
  Name: string;
}

// Client Component for interactivity
export default function Banks({ initialRates, currencies }: { initialRates: BankRate[], currencies: Currency[] }) {
  const [selectedCurrency, setSelectedCurrency] = useState('USD');

  // Filter rates by selected currency
  const filteredRates = initialRates
    .filter(r => r.Currency.Code === selectedCurrency && (r.HuiOut > 0 || r.HuiIn > 0))
    .sort((a, b) => a.HuiOut - b.HuiOut); // Sort by Lowest Selling Rate (Best for buying)

  const currentCurrencyName = currencies.find(c => c.Code === selectedCurrency)?.Name || selectedCurrency;

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      <div className="container mx-auto max-w-6xl">
        <PageHeader 
          title="银行牌价" 
          subtitle="各大银行实时汇率对比，助您找到最优兑换价格" 
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-800">当前币种: {currentCurrencyName} ({selectedCurrency})</h2>
            <p className="text-sm text-gray-500">按现汇卖出价（银行卖给您）从低到高排序</p>
          </div>
          
          <div className="flex items-center gap-2">
            <label htmlFor="currency-select" className="text-sm font-medium text-gray-700 whitespace-nowrap">选择币种:</label>
            <select 
              id="currency-select"
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="block w-full md:w-48 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md border bg-gray-50"
            >
              {currencies.map(c => (
                <option key={c.Code} value={c.Code}>{c.Name} ({c.Code})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 w-1/4">银行</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">现汇买入</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-blue-600 bg-blue-50/50">现汇卖出</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">现钞买入</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">现钞卖出</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredRates.length > 0 ? (
                  filteredRates.map((item: BankRate, index: number) => (
                    <tr key={index} className={`hover:bg-gray-50 transition-colors ${index === 0 ? 'bg-yellow-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <Link href={`/banks/${item.Bank.Code}`} className="flex items-center gap-2 group cursor-pointer">
                          <span className="font-medium text-gray-900 group-hover:text-primary transition-colors">{item.Bank.Name}</span>
                          <ArrowRight className="w-4 h-4 text-gray-300 opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all -ml-1" />
                          {index === 0 && (
                            <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap">最优卖出</span>
                          )}
                        </Link>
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
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                      暂无 {currentCurrencyName} 牌价数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <p className="mt-6 text-sm text-gray-400 text-center">
          * 现汇卖出价：银行卖给您的价格（越低越划算）<br/>
          * 现汇买入价：银行买入您的外汇的价格（越高越划算）<br/>
          * 数据仅供参考，交易时请以银行柜台成交价为准
        </p>
      </div>
    </div>
  );
}
