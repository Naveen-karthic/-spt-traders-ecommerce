import React, { useState } from 'react';
import { Check, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

export interface WeightOption {
  weight: string; // e.g., "1kg", "2kg", "3kg"
  price: number; // e.g., 100, 180, 250
  originalPrice?: number; // e.g., undefined, 200, 300
  isBestValue?: boolean; // Highlight best deal
}

interface WeightSelectorProps {
  weights: WeightOption[];
  selectedWeight?: string;
  onWeightSelect: (weight: WeightOption) => void;
  currency?: string;
}

const WeightSelector: React.FC<WeightSelectorProps> = ({
  weights,
  selectedWeight,
  onWeightSelect,
  currency = '₹'
}) => {
  const calculateDiscount = (option: WeightOption) => {
    if (!option.originalPrice) return 0;
    return Math.round(((option.originalPrice - option.price) / option.originalPrice) * 100);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Tag className="w-4 h-4 text-accent" />
        <span className="text-xs font-bold text-primary uppercase tracking-wider">Select Weight</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {weights.map((option, index) => {
          const discount = calculateDiscount(option);
          const isSelected = selectedWeight === option.weight;

          return (
            <motion.button
              key={option.weight}
              onClick={() => onWeightSelect(option)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-3 rounded-xl border-2 transition-all ${
                isSelected
                  ? 'border-accent bg-accent/10 shadow-lg shadow-accent/20'
                  : 'border-border/50 hover:border-accent/50 bg-white'
              }`}
            >
              {/* Best Value Badge */}
              {option.isBestValue && (
                <div className="absolute -top-2 -right-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full shadow-lg uppercase tracking-wider">
                  Best Value
                </div>
              )}

              {/* Selected Checkmark */}
              {isSelected && (
                <div className="absolute top-1 right-1 w-4 h-4 bg-accent rounded-full flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-white" />
                </div>
              )}

              {/* Weight Label */}
              <div className={`text-sm font-black ${isSelected ? 'text-accent' : 'text-primary'}`}>
                {option.weight}
              </div>

              {/* Price Display */}
              <div className="mt-1">
                {option.originalPrice ? (
                  <div className="flex flex-col items-start">
                    <span className={`text-base font-black ${isSelected ? 'text-accent' : 'text-primary'}`}>
                      {currency}{option.price}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] text-text-muted line-through">
                        {currency}{option.originalPrice}
                      </span>
                      {discount > 0 && (
                        <span className="text-[8px] font-bold text-green-600 bg-green-50 px-1 rounded">
                          {discount}% OFF
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <span className={`text-base font-black ${isSelected ? 'text-accent' : 'text-primary'}`}>
                    {currency}{option.price}
                  </span>
                )}
              </div>

              {/* Price per kg */}
              {!isSelected && (
                <div className="mt-1 text-[8px] text-text-muted">
                  {currency}{(option.price / parseFloat(option.weight)).toFixed(0)}/kg
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default WeightSelector;
