'use client';

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function PageHeader({ title, subtitle, className = "" }: PageHeaderProps) {
  return (
    <div className={`relative mb-8 ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl transform -skew-y-1"></div>
      <div className="relative bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-bl-full -mr-8 -mt-8"></div>
        
        <Link href="/" className="inline-flex items-center text-gray-500 hover:text-primary mb-6 transition-colors group">
          <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center mr-2 group-hover:bg-primary/10 transition-colors">
            <ArrowLeft className="w-4 h-4 group-hover:text-primary transition-colors" />
          </div>
          <span className="font-medium">返回首页</span>
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold mb-3 text-gray-900 tracking-tight">{title}</h1>
        {subtitle && <p className="text-gray-500 text-lg font-light">{subtitle}</p>}
      </div>
    </div>
  );
}
