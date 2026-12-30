import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { convertUnit } from '@/utils/toolEngines/utilityEngines';

const UNIT_OPTIONS = {
  length: ['m', 'km', 'cm', 'mm', 'mi', 'ft', 'in'],
  weight: ['kg', 'g', 'mg', 'lb', 'oz'],
  temperature: ['C', 'F', 'K'],
  area: ['sqm', 'sqkm', 'sqft', 'acre', 'ha'],
  volume: ['l', 'ml', 'gal', 'cup'],
  speed: ['mps', 'kmh', 'mph'],
  storage: ['B', 'KB', 'MB', 'GB', 'TB'],
};

export default function UnitConverterTool() {
  const [category, setCategory] = useState('length');
  const [value, setValue] = useState(1);
  const [from, setFrom] = useState('km');
  const [to, setTo] = useState('m');

  const units = UNIT_OPTIONS[category];
  let result = '';
  try {
    result = convertUnit({ category, value: value || 0, from, to });
  } catch {
    result = '-';
  }

  return (
    <Card className="max-w-xl">
      <CardHeader><CardTitle className="text-lg">Unit Converter</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <select
          aria-label="Unit category"
          value={category}
          onChange={(e) => {
            const cat = e.target.value;
            setCategory(cat);
            setFrom(UNIT_OPTIONS[cat][0]);
            setTo(UNIT_OPTIONS[cat][1] || UNIT_OPTIONS[cat][0]);
          }}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm capitalize"
        >
          {Object.keys(UNIT_OPTIONS).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Value" />
          <select value={from} onChange={(e) => setFrom(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <select value={to} onChange={(e) => setTo(e.target.value)} className="h-10 rounded border px-3 text-sm bg-background">
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>

        <div className="rounded bg-muted p-4 text-lg font-bold text-primary">
          {value || 0} {from} = {result} {to}
        </div>
      </CardContent>
    </Card>
  );
}
