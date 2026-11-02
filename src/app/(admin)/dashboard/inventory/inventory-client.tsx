'use client';

import { useState } from 'react';
import { LowStockAlerts } from '@/components/dashboard/inventory/low-stock-alerts';
import { InventoryTable } from '@/components/dashboard/inventory/inventory-table';
import { StockMovementLog } from '@/components/dashboard/inventory/stock-movement-log';
import { StockAdjustmentDialog } from '@/components/dashboard/inventory/stock-adjustment-dialog';

interface InventoryPageClientProps {
  products: any[];
  lowStockProducts: any[];
  outOfStockCount: number;
}

export function InventoryPageClient({
  products,
  lowStockProducts,
  outOfStockCount,
}: InventoryPageClientProps) {
  const [adjustProduct, setAdjustProduct] = useState<any>(null);
  const [adjustVariant, setAdjustVariant] = useState<{
    color: string;
    size: string;
  } | null>(null);

  return (
    <>
      {/* Low Stock Alerts */}
      <LowStockAlerts
        products={lowStockProducts}
        outOfStockCount={outOfStockCount}
        onAdjustStock={(product, variant) => {
          setAdjustProduct(product);
          setAdjustVariant(variant || null);
        }}
      />

      {/* Tabbed Content: Stock Overview vs Movement Log */}
      <div className="space-y-4">
        <div className="flex border-b">
          <TabView products={products} />
        </div>
      </div>

      {/* Adjustment Dialog from Alerts */}
      <StockAdjustmentDialog
        open={!!adjustProduct}
        onOpenChange={(open) => {
          if (!open) {
            setAdjustProduct(null);
            setAdjustVariant(null);
          }
        }}
        product={adjustProduct}
        initialColor={adjustVariant?.color}
        initialSize={adjustVariant?.size}
      />
    </>
  );
}

function TabView({ products }: { products: any[] }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'log'>('overview');

  return (
    <div className="w-full space-y-4">
      <div className="flex gap-1 rounded-lg bg-muted p-1 w-fit">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'overview'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Stock Overview
        </button>
        <button
          onClick={() => setActiveTab('log')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'log'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Movement Log
        </button>
      </div>

      {activeTab === 'overview' ? (
        <InventoryTable products={products} />
      ) : (
        <StockMovementLog />
      )}
    </div>
  );
}
