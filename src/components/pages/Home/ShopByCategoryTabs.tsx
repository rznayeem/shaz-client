'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type Category = {
  id: string;
  name: string;
  image: string;
  link: string;
};

type ShopByCategoryTabsProps = {
  tabs: string[];
  categories: Record<string, Category[]>;
};

export default function ShopByCategoryTabs({
  tabs,
  categories,
}: ShopByCategoryTabsProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]);

  const activeCategories = categories[activeTab] || [];

  return (
    <div className="w-full">
      <div className="flex items-center justify-start sm:justify-center gap-5 sm:gap-8 md:gap-12 border-b border-gray-200 mb-6 sm:mb-8 md:mb-10 overflow-x-auto scrollbar-none whitespace-nowrap px-1 sm:px-0">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'pb-3 sm:pb-4 text-xs sm:text-sm md:text-base font-semibold uppercase tracking-wider transition-colors relative shrink-0',
              activeTab === tab
                ? 'text-black'
                : 'text-gray-500 hover:text-gray-800',
            )}
          >
            {tab}
            {activeTab === tab && (
              <span className="absolute -bottom-px left-0 w-full h-0.5 bg-black" />
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {activeCategories.map(category => (
          <Link
            key={category.id}
            href={category.link}
            className="group relative block overflow-hidden rounded-[10px] aspect-321/350 bg-gray-100"
          >
            <Image
              src={category.image}
              alt={category.name}
              fill
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />

            <div className="absolute bottom-3 sm:bottom-6 left-0 right-0 flex justify-center px-2">
              <span className="bg-white/95 backdrop-blur-sm px-3 py-1.5 sm:px-6 sm:py-2 md:px-8 md:py-2.5 text-[11px] sm:text-[13px] md:text-[14px] font-medium leading-none tracking-normal text-center uppercase text-black rounded-sm transition-transform duration-300 group-hover:-translate-y-1 truncate max-w-[90%]">
                {category.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
