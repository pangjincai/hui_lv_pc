import { PageHeader } from "../components/PageHeader";

const BASE_URL = 'https://hapi.dabeiliu.com/api';

interface DepositProduct {
  ID: number;
  Bank: {
    Name: string;
    Code: string;
  };
  Currency: {
    Code: string;
    Name: string;
  };
  Name: string; // 标题
  Time: string; // 期限
  Rate: string; // 年利率
  Tips: string; // 提示
}

interface GroupedDeposits {
  [bankName: string]: DepositProduct[];
}

async function getDeposits() {
  try {
    const res = await fetch(`${BASE_URL}/deposits`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('Failed to fetch deposits');
    return res.json();
  } catch (e) {
    return { code: 0, data: [] };
  }
}

export default async function Deposits() {
  const data = await getDeposits();
  const deposits: DepositProduct[] = data.data || [];

  // Group by Bank Name
  const groupedDeposits: GroupedDeposits = deposits.reduce((acc, curr) => {
    const bankName = curr.Bank.Name;
    if (!acc[bankName]) {
      acc[bankName] = [];
    }
    acc[bankName].push(curr);
    return acc;
  }, {} as GroupedDeposits);

  const bankNames = Object.keys(groupedDeposits);

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gray-50">
      <div className="container mx-auto max-w-6xl">
        <PageHeader 
          title="外币存款" 
          subtitle="各大银行外币定期存款利率对比，助您财富增值" 
        />

        {bankNames.length > 0 ? (
          <div className="space-y-12">
            {bankNames.map((bankName) => (
              <div key={bankName} className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
                    <span className="text-orange-600 font-bold text-lg">{bankName.charAt(0)}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{bankName}</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupedDeposits[bankName].map((item, index) => (
                    <div key={index} className="bg-gray-50 rounded-2xl p-5 hover:bg-orange-50/30 transition-colors border border-gray-100/50 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start mb-3">
                           <h3 className="font-bold text-gray-900 line-clamp-2">{item.Name}</h3>
                           <span className="bg-white text-gray-800 text-xs px-2 py-1 rounded-md font-medium border border-gray-100 whitespace-nowrap ml-2">
                             {item.Currency.Name}
                           </span>
                        </div>
                        
                        <div className="flex items-baseline gap-1 mb-2">
                          <span className="text-3xl font-bold text-red-500">{item.Rate}</span>
                          {/* If Rate doesn't contain %, add it, otherwise assume it's in the string */}
                          {!item.Rate.includes('%') && <span className="text-sm text-red-500 font-medium">%</span>}
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-500 mb-2">
                          <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded mr-2">期限</span>
                          {item.Time}
                        </div>
                      </div>

                      {item.Tips && (
                        <div className="mt-3 pt-3 border-t border-gray-200/50 text-xs text-gray-400">
                          <span className="bg-yellow-50 text-yellow-600 px-1.5 py-0.5 rounded mr-1">Tips</span>
                          {item.Tips}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
           <div className="bg-white rounded-3xl p-12 text-center text-gray-400 shadow-sm border border-gray-100">
             暂无外币存款数据
           </div>
        )}
      </div>
    </div>
  );
}
