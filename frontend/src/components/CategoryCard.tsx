import React from 'react';

interface CategoryCardProps {
  _id: string;
  name: string;
  image: string;
  itemCount?: number;
  onClick: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({
  _id,
  name,
  image,
  itemCount,
  onClick
}) => {
  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
    >
      {/* Category Image - Minimal Padding */}
      <div className="aspect-square bg-gray-100 overflow-hidden relative p-1">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />
      </div>

      {/* Category Info - Minimal Padding */}
      <div className="p-1.5">
        <h3 className="text-[10px] font-medium text-gray-800 mb-0.5 line-clamp-2 leading-tight">
          {name}
        </h3>
        <div className="flex items-center mb-0.5">
          <div className="bg-green-600 text-white text-[8px] px-0.5 py-0.5 rounded flex items-center">
            <span>4.5</span>
            <span className="ml-0.5">★</span>
          </div>
          <span className="text-[8px] text-gray-500 ml-0.5">({itemCount || 0})</span>
        </div>
        {itemCount > 0 && (
          <div className="flex items-center space-x-1">
            <span className="text-[10px] font-bold text-gray-900">
              {itemCount} items
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryCard;
