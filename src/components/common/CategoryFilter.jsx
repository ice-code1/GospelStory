import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const categories = [
  { value: 'all', label: 'All' },
  { value: 'fiction', label: 'Fiction' },
  { value: 'devotional', label: 'Devotional' },
  { value: 'biography', label: 'Biography' },
  { value: 'theology', label: 'Theology' },
  { value: 'self_help', label: 'Self Help' },
  { value: 'poetry', label: 'Poetry' },
  { value: 'children', label: 'Children' },
  { value: 'young_adult', label: 'Young Adult' },
  { value: 'romance', label: 'Romance' },
  { value: 'mystery', label: 'Mystery' },
  { value: 'historical', label: 'Historical' },
];

export default function CategoryFilter({ selected = 'all', onChange }) {
  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-2 pb-2">
        {categories.map((category) => (
          <Button
            key={category.value}
            variant={selected === category.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onChange(category.value)}
            className={`shrink-0 rounded-full ${
              selected === category.value 
                ? 'bg-stone-800 text-white hover:bg-stone-900' 
                : 'bg-white text-stone-600 hover:bg-stone-100 border-stone-200'
            }`}
          >
            {category.label}
          </Button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

export { categories };