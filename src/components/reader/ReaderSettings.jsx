import React from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Settings, Sun, Moon, Type, AlignLeft } from 'lucide-react';

export default function ReaderSettings({ preferences, onPreferencesChange, open, onOpenChange }) {
  const { fontSize = 'medium', theme = 'light', lineHeight = 'normal' } = preferences;

  const fontSizes = [
    { value: 'small', label: 'S' },
    { value: 'medium', label: 'M' },
    { value: 'large', label: 'L' },
    { value: 'xlarge', label: 'XL' },
  ];

  const themes = [
    { value: 'light', label: 'Light', icon: Sun, bg: 'bg-white', text: 'text-stone-800' },
    { value: 'sepia', label: 'Sepia', icon: Sun, bg: 'bg-amber-50', text: 'text-amber-900' },
    { value: 'dark', label: 'Dark', icon: Moon, bg: 'bg-stone-900', text: 'text-white' },
  ];

  const lineHeights = [
    { value: 'tight', label: 'Tight' },
    { value: 'normal', label: 'Normal' },
    { value: 'wide', label: 'Wide' },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Settings className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-3xl">
        <SheetHeader className="mb-6">
          <SheetTitle className="font-serif">Reading Settings</SheetTitle>
        </SheetHeader>
        
        <div className="space-y-8 pb-6">
          {/* Font Size */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Type className="w-4 h-4 text-stone-500" />
              <span className="text-sm font-medium text-stone-700">Font Size</span>
            </div>
            <div className="flex gap-2">
              {fontSizes.map((size) => (
                <Button
                  key={size.value}
                  variant={fontSize === size.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onPreferencesChange({ ...preferences, fontSize: size.value })}
                  className={`flex-1 ${fontSize === size.value ? 'bg-stone-800' : ''}`}
                >
                  {size.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sun className="w-4 h-4 text-stone-500" />
              <span className="text-sm font-medium text-stone-700">Theme</span>
            </div>
            <div className="flex gap-2">
              {themes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => onPreferencesChange({ ...preferences, theme: t.value })}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    theme === t.value 
                      ? 'border-stone-800 shadow-sm' 
                      : 'border-transparent hover:border-stone-200'
                  } ${t.bg} ${t.text}`}
                >
                  <span className="text-sm font-medium">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Line Height */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <AlignLeft className="w-4 h-4 text-stone-500" />
              <span className="text-sm font-medium text-stone-700">Line Spacing</span>
            </div>
            <div className="flex gap-2">
              {lineHeights.map((lh) => (
                <Button
                  key={lh.value}
                  variant={lineHeight === lh.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onPreferencesChange({ ...preferences, lineHeight: lh.value })}
                  className={`flex-1 ${lineHeight === lh.value ? 'bg-stone-800' : ''}`}
                >
                  {lh.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}