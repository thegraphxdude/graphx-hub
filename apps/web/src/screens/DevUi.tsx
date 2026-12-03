import { Dumbbell, Flame, Lightbulb, Wallet } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  BottomSheet,
  Button,
  Card,
  Chip,
  EmptyState,
  NumberInput,
  ProgressBar,
  Ring,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  SkeletonList,
  type Accent,
} from '../ui';

const ACCENTS: Accent[] = ['health', 'money', 'studio', 'neutral'];
/** Sample values per accent, including out-of-range ones to show clamping. */
const RING_SAMPLES: Array<[Accent, number]> = [
  ['health', 0],
  ['money', 33],
  ['studio', 80],
  ['neutral', 120],
];
const BAR_SAMPLES: Array<[Accent, number]> = [
  ['health', 25],
  ['money', 60],
  ['studio', 90],
  ['neutral', 100],
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-[13px] font-semibold tracking-wide text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

const SEGMENTS = {
  health: ['Workout', 'Food', 'Progress', 'Crew'],
  money: ['Overview', 'Spending', 'Bills', 'Plan'],
  studio: ['Projects', 'Ideas', 'Gear'],
  neutral: ['Day', 'Week', 'Month'],
} satisfies Record<Accent, string[]>;

function SegmentDemo({ accent }: { accent: Accent }) {
  const options = SEGMENTS[accent].map((label) => ({ value: label, label }));
  const [value, setValue] = useState(SEGMENTS[accent][0] ?? '');
  return (
    <SegmentedControl
      options={options}
      value={value}
      onChange={setValue}
      accent={accent}
      label={`${accent} sections`}
    />
  );
}

/** Dev-only gallery of the UI kit (route registered only when import.meta.env.DEV). */
export default function DevUi() {
  const [weight, setWeight] = useState('185');
  const [reps, setReps] = useState('6');
  const [amount, setAmount] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <main className="mx-auto min-h-dvh max-w-[390px] px-[18px] pt-12 pb-24">
      <SectionHeader status="Dev · step 1.4" title="UI kit" />

      <Section title="SectionHeader">
        <Card className="flex flex-col gap-5">
          <SectionHeader status="Wed, Dec 2 · 12-day streak" title="Health" />
          <SectionHeader
            status="Pipeline · 4 active"
            title="Studio"
            action={<Chip>+ New project</Chip>}
          />
        </Card>
      </Section>

      <Section title="SegmentedControl">
        <div className="flex flex-col gap-3">
          {ACCENTS.map((a) => (
            <SegmentDemo key={a} accent={a} />
          ))}
        </div>
      </Section>

      <Section title="Button">
        <div className="flex flex-col gap-3">
          {ACCENTS.map((a) => (
            <div key={a} className="flex flex-wrap gap-2">
              <Button accent={a}>Start</Button>
              <Button accent={a} variant="secondary">
                Start
              </Button>
              <Button accent={a} variant="ghost">
                Ghost
              </Button>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" size="lg">
              Empty workout
            </Button>
            <Button variant="secondary" size="lg">
              + New routine
            </Button>
          </div>
          <Button accent="health" size="lg" fullWidth disabled>
            Disabled
          </Button>
        </div>
      </Section>

      <Section title="NumberInput">
        <Card className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <NumberInput label="Weight" unit="lb" value={weight} onChange={setWeight} />
            <NumberInput label="Reps" mode="numeric" value={reps} onChange={setReps} />
          </div>
          <NumberInput
            label="Amount"
            unit="CAD"
            placeholder="0.00"
            value={amount}
            onChange={setAmount}
          />
          <NumberInput label="Hidden label" hideLabel unit="kcal" value="240" onChange={() => {}} />
        </Card>
      </Section>

      <Section title="BottomSheet">
        <Button variant="secondary" fullWidth onClick={() => setSheetOpen(true)}>
          Open bottom sheet
        </Button>
        <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Quick add">
          <p className="mb-3 text-[13px] font-semibold tracking-wide text-muted uppercase">
            One-tap repeats
          </p>
          <div className="flex flex-wrap gap-2">
            <Chip onClick={() => setSheetOpen(false)}>Protein shake � 240 kcal</Chip>
            <Chip onClick={() => setSheetOpen(false)}>Gas � $60</Chip>
          </div>
          <NumberInput
            className="mt-4"
            label="Amount"
            unit="CAD"
            value={amount}
            onChange={setAmount}
          />
          <Button
            accent="money"
            size="lg"
            fullWidth
            className="mt-4"
            onClick={() => setSheetOpen(false)}
          >
            Save
          </Button>
        </BottomSheet>
      </Section>

      <Section title="Card">
        <div className="flex flex-col gap-3">
          <Card>
            <p className="font-semibold">Default card</p>
            <p className="mt-1 text-[14px] text-muted">20 px radius, #23252C border.</p>
          </Card>
          <Card highlight="health">
            <p className="text-[13px] font-semibold tracking-wide text-health uppercase">Today</p>
            <p className="text-[20px] font-bold">Highlighted card</p>
          </Card>
          <div className="grid grid-cols-3 gap-3">
            {['Small', 'cards', '16 px'].map((t) => (
              <Card key={t} size="small">
                <p className="font-semibold">{t}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Ring">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-[44px] leading-none font-bold">1,240</p>
            <p className="mt-1 text-secondary">Calories left</p>
          </div>
          <Ring percent={47} size={92} thickness={9} label="Calories 47% of goal">
            <Flame className="text-health" size={22} />
          </Ring>
        </Card>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {(
            [
              ['protein', 59],
              ['carbs', 42],
              ['fat', 44],
            ] as const
          ).map(([macro, pct]) => (
            <Card key={macro} size="small" className="flex flex-col items-center gap-2">
              <p className="text-[14px] text-secondary capitalize">{macro}</p>
              <Ring percent={pct} size={60} thickness={6} color={macro} label={`${macro} ${pct}%`}>
                <span className="text-[13px] font-medium">{pct}%</span>
              </Ring>
            </Card>
          ))}
        </div>
        <div className="mt-3 flex justify-between">
          {RING_SAMPLES.map(([a, pct]) => (
            <Ring key={a} percent={pct} size={56} color={a} label={`${a} ring ${pct}%`}>
              <span className="text-[12px] text-muted">{pct}</span>
            </Ring>
          ))}
        </div>
      </Section>

      <Section title="ProgressBar">
        <Card className="flex flex-col gap-4">
          {BAR_SAMPLES.map(([a, pct]) => (
            <div key={a}>
              <div className="mb-1.5 flex justify-between text-[14px]">
                <span className="capitalize">{a}</span>
                <span className="text-muted">{pct}%</span>
              </div>
              <ProgressBar percent={pct} color={a} label={`${a} progress`} />
            </div>
          ))}
          <ProgressBar percent={112} color="warning" height={6} label="Over budget" />
        </Card>
      </Section>

      <Section title="Chip">
        <div className="flex flex-wrap gap-2">
          <Chip>Protein shake · 240 kcal</Chip>
          <Chip>Gas · $60</Chip>
          {ACCENTS.map((a) => (
            <Chip key={a} accent={a} selected>
              {a}
            </Chip>
          ))}
          <Chip selected={false}>Not selected</Chip>
          <Chip disabled>Disabled</Chip>
        </div>
      </Section>

      <Section title="EmptyState">
        <div className="flex flex-col gap-3">
          <EmptyState
            icon={Dumbbell}
            accent="health"
            title="No routines yet"
            body="Create your first routine to start logging."
          />
          <EmptyState icon={Wallet} accent="money" title="No transactions" />
          <EmptyState
            icon={Lightbulb}
            accent="studio"
            title="No ideas yet"
            body="Tap + to save one."
          />
        </div>
      </Section>

      <Section title="Skeleton">
        <div className="mb-3 flex flex-col gap-2">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
        <SkeletonList rows={2} />
      </Section>
    </main>
  );
}
