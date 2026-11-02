export default function ShopLoading() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-x-3.5 sm:gap-x-6 gap-y-6 sm:gap-y-10">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2.5 sm:gap-4 animate-pulse">
          <div className="w-full aspect-3/4 sm:aspect-auto sm:h-95 rounded-[10px] bg-gray-100" />
          <div className="flex justify-between items-start gap-2">
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="h-4 bg-gray-100 rounded w-3/4" />
              <div className="h-3.5 bg-gray-100 rounded w-1/2" />
            </div>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gray-100 shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
