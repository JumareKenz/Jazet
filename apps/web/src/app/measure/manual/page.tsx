'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useMeasurementStore } from '@/store/measurement';
import { cmToInch, inchToCm } from '@/services/measurement';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

type Unit = 'cm' | 'in';

interface MeasurementField {
  key: string;
  label: string;
  hint: string;
  icon: string;
}

const fields: MeasurementField[] = [
  { key: 'height', label: 'Height', hint: 'Stand straight against a wall', icon: '↕' },
  { key: 'chest', label: 'Chest / Bust', hint: 'Fullest part of chest, arms relaxed', icon: '○' },
  { key: 'waist', label: 'Waist', hint: 'Narrowest part of your natural waist', icon: '○' },
  { key: 'hips', label: 'Hips', hint: 'Fullest part of your hips and seat', icon: '○' },
  { key: 'shoulderWidth', label: 'Shoulder Width', hint: 'Across back from shoulder point to shoulder point', icon: '↔' },
  { key: 'sleeveLength', label: 'Sleeve Length', hint: 'Shoulder point to wrist bone, arm slightly bent', icon: '↕' },
  { key: 'garmentLength', label: 'Garment Length', hint: 'Back neck base to desired hemline', icon: '↕' },
  { key: 'neck', label: 'Neck', hint: 'Around the base of your neck', icon: '○' },
  { key: 'armHole', label: 'Arm Hole', hint: 'Around the arm hole / upper arm depth', icon: '○' },
  { key: 'wrist', label: 'Wrist', hint: 'Around the wrist bone', icon: '○' },
  { key: 'thigh', label: 'Thigh', hint: 'Fullest part of upper thigh', icon: '○' },
  { key: 'weight', label: 'Weight (optional)', hint: 'Helps with garment drape recommendations', icon: '⊖' },
];

export default function ManualPage() {
  const router = useRouter();
  const { setPending } = useMeasurementStore();

  const [unit, setUnit] = useState<Unit>('cm');
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleChange(key: string, val: string) {
    setValues((v) => ({ ...v, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    const required = fields.filter((f) => f.key !== 'weight');

    for (const field of required) {
      const raw = values[field.key];
      if (!raw || raw.trim() === '') {
        newErrors[field.key] = 'Required';
        continue;
      }
      const num = parseFloat(raw);
      if (isNaN(num) || num <= 0) {
        newErrors[field.key] = 'Must be a positive number';
        continue;
      }
      const cm = unit === 'cm' ? num : inchToCm(num);
      if (field.key === 'height' && (cm < 100 || cm > 250)) {
        newErrors[field.key] = 'Height must be 100–250 cm';
      } else if (field.key !== 'height' && cm > 500) {
        newErrors[field.key] = `Max 500 cm`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;

    function toCm(key: string): number {
      const num = parseFloat(values[key]);
      return unit === 'cm' ? num : inchToCm(num);
    }

    const weightRaw = values['weight'];
    const weight = weightRaw && parseFloat(weightRaw) > 0
      ? (unit === 'cm' ? parseFloat(weightRaw) : parseFloat(weightRaw) * 0.453592)
      : undefined;

    setPending(
      {
        height: toCm('height'),
        chest: toCm('chest'),
        waist: toCm('waist'),
        hips: toCm('hips'),
        shoulderWidth: toCm('shoulderWidth'),
        sleeveLength: toCm('sleeveLength'),
        garmentLength: toCm('garmentLength'),
        neck: toCm('neck'),
        armHole: toCm('armHole'),
        wrist: toCm('wrist'),
        thigh: toCm('thigh'),
        weight,
      },
      'MANUAL',
    );

    router.push('/measure/review');
  }

  function displayValue(key: string): string {
    return values[key] ?? '';
  }

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-20 px-4">
      <div className="max-w-xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pt-6 mb-10">
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-3 text-center">
            Manual Entry
          </p>
          <h1 className="font-cinzel text-3xl text-ivory text-center mb-2">Enter Measurements</h1>
          <p className="text-ivory/50 text-center font-cormorant text-lg">
            Use a flexible tape measure. Measure over light clothing or underwear.
          </p>
        </motion.div>

        {/* Unit toggle */}
        <div className="flex gap-3 mb-8">
          {(['cm', 'in'] as Unit[]).map((u) => (
            <button
              key={u}
              onClick={() => {
                // Convert all existing values to new unit
                const converted: Record<string, string> = {};
                for (const [key, val] of Object.entries(values)) {
                  const num = parseFloat(val);
                  if (!isNaN(num)) {
                    converted[key] = u === 'in'
                      ? cmToInch(num).toString()
                      : inchToCm(num).toString();
                  }
                }
                setValues(converted);
                setUnit(u);
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${u === unit ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/60 hover:bg-white/10'}`}
            >
              {u === 'cm' ? 'Centimetres (cm)' : 'Inches (in)'}
            </button>
          ))}
        </div>

        {/* Tip */}
        <div className="glass-card rounded-xl p-4 border border-gold-pure/10 mb-8 flex gap-3">
          <span className="text-gold-pure text-lg flex-shrink-0">💡</span>
          <p className="text-ivory/50 text-sm leading-relaxed">
            All circumference measurements (chest, waist, hips, neck, wrist, thigh) should be taken
            horizontally around the body. Keep the tape snug but not tight.
          </p>
        </div>

        {/* Fields */}
        <div className="grid gap-5">
          {fields.map((field, i) => (
            <motion.div
              key={field.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-gold-pure/10 flex items-center justify-center text-gold-pure flex-shrink-0 mt-1 font-mono text-sm">
                  {field.icon}
                </div>
                <div className="flex-1">
                  <Input
                    label={`${field.label} (${unit})`}
                    type="number"
                    value={displayValue(field.key)}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={unit === 'cm' ? '0.0' : '0.0'}
                    error={errors[field.key]}
                  />
                  <p className="text-ivory/30 text-xs mt-1 ml-1">{field.hint}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-10"
        >
          <Button className="w-full" onClick={handleSubmit}>
            Review Measurements
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
