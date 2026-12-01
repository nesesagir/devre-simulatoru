// Parça listesindeki rezistör: ohm değeri burada seçilir, sonra devreye bu değerle eklenir.

import { useState } from 'react';
import { tr } from '../i18n/tr';
import type { NumberPropDef } from '../model/catalog';
import { formatSI } from '../sim/units';
import { presetLabel, valuePresets } from './propertyForm';
import { PropSlider } from './PropSlider';
import type { Settings } from './settings';
import { SymbolIcon } from './symbols';

const SLIDER: NumberPropDef = {
  kind: 'number',
  key: 'resistance',
  unit: 'Ω',
  min: { value: 0, exclusive: true },
  slider: { min: 10, max: 1_000_000, log: true },
};

export function ResistorAdder({
  settings,
  onAdd,
}: {
  settings: Settings;
  onAdd: (ohms: number) => void;
}) {
  const [ohms, setOhms] = useState(1000);
  const presets = valuePresets('resistor', 'resistance');
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-accent bg-accent-soft px-3 py-3">
      <div className="flex items-center gap-2.5">
        <SymbolIcon type="resistor" resistorStyle={settings.resistorStyle} className="max-h-[18px] w-[34px] shrink-0" />
        <span className="min-w-0 flex-1 text-[15px] font-semibold">{tr.devices.names.resistor}</span>
        <span className="font-mono text-sm tabular">{formatSI(ohms, 'Ω', { trim: true, digits: 3 })}</span>
      </div>
      <p className="m-0 text-label text-ink-2">{tr.notebook.resistorHint}</p>
      <PropSlider def={SLIDER} value={ohms} label={tr.properties.fieldLabel('resistor', 'resistance')} touch={false} onSlide={(value) => setOhms(value)} />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr.inspector.presets}>
        {presets.map((preset) => {
          const selected = Math.abs(preset - ohms) <= Math.abs(ohms) * 1e-9;
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={selected}
              onClick={() => setOhms(preset)}
              className={`h-8 rounded-sm border px-2.5 font-mono text-small font-medium ${selected ? 'border-ink bg-ink text-on-ink' : 'border-line-2 bg-panel text-ink hover:bg-panel-2'}`}
            >
              {presetLabel(preset)}
            </button>
          );
        })}
      </div>
      <button type="button" onClick={() => onAdd(ohms)} className="h-11 rounded-md bg-ink text-[15px] font-semibold text-on-ink hover:opacity-90">
        {tr.notebook.resistorPlace}
      </button>
    </div>
  );
}
