import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { Coffee, Wheat, TrendingUp } from 'lucide-react';
import { Reveal } from './reveal';
import coffeeImg from '../../assets/landing-page/coffee.jpg';
import soyImg from '../../assets/landing-page/soybeans.jpg';

type Row = { name: string; value: number; tone: string };

const coffeeData: Row[] = [
  { name: 'Local aggregator', value: 2.3, tone: 'var(--coral)' },
  { name: 'Arabica spot', value: 2.8, tone: 'var(--brand)' },
  { name: 'Roaster (landed)', value: 4.5, tone: 'var(--emerald)' },
];

const soyData: Row[] = [
  { name: 'Remote farmer', value: 10.2, tone: 'var(--coral)' },
  { name: 'Exchange', value: 11.5, tone: 'var(--brand)' },
  { name: 'Export price', value: 12.0, tone: 'var(--emerald)' },
];

function PriceChart({
  data,
  unit,
  domain,
}: {
  data: Row[];
  unit: string;
  domain: [number, number];
}) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 28, right: 8, left: -16, bottom: 0 }}
        >
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
            interval={0}
          />
          <YAxis
            domain={domain}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            tickFormatter={(v) => `$${v}`}
          />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={72}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.tone} />
            ))}
            <LabelList
              dataKey="value"
              position="top"
               formatter={(v) =>
                typeof v === 'number' ? `$${v.toFixed(2)}${unit}` : v
              }
              style={{
                fontSize: 12,
                fontWeight: 700,
                fill: 'var(--foreground)',
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MathCharts() {
  return (
    <section id="math" className="bg-surface py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            <TrendingUp className="h-4 w-4 text-emerald" /> The math, plainly
          </span>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
            You sell low to whoever’s standing closest. The spread goes to
            everyone in between.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            The numbers move with the market, but the structure never changes.
            World TradeX removes the in-between, so the spread the middle of the
            chain kept for itself comes back to you.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Coffee card */}
          <Reveal>
            <article className="overflow-hidden rounded-3xl border border-border bg-background shadow-soft">
              <div className="relative h-40">
                <img
                  src={coffeeImg.src}
                  alt="Roasted coffee beans"
                  width={1024}
                  height={768}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                <div className="absolute bottom-4 left-5 flex items-center gap-2 text-ink-foreground">
                  <Coffee className="h-5 w-5 text-emerald" />
                  <h3 className="font-display text-xl font-bold">
                    Coffee · per lb
                  </h3>
                </div>
              </div>
              <div className="p-6">
                <PriceChart data={coffeeData} unit="" domain={[0, 5.5]} />
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  With arabica trading near{' '}
                  <strong className="text-foreground">$2.80/lb</strong>, a
                  grower selling to a local aggregator clears about{' '}
                  <strong className="text-foreground">$2.30/lb</strong>, while
                  the same beans reach a roaster at{' '}
                  <strong className="text-foreground">$4–5/lb</strong> landed
                  once exporter, importer, freight and tariffs stack on top.
                </p>
                <div className="mt-5 rounded-2xl bg-emerald/12 px-5 py-4">
                  <p className="text-sm font-semibold text-foreground">
                    Sell direct to a verified roaster and capture the spread you
                    were never paid for, often{' '}
                    <span className="text-emerald">
                      $0.80–1.00 more per pound
                    </span>
                    , in your own currency, within hours of delivery.
                  </p>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Soybeans card */}
          <Reveal delay={0.1}>
            <article className="overflow-hidden rounded-3xl border border-border bg-background shadow-soft">
              <div className="relative h-40">
                <img
                  src={soyImg.src}
                  alt="Aerial view of crop rows on a working farm"
                  width={1024}
                  height={768}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                <div className="absolute bottom-4 left-5 flex items-center gap-2 text-ink-foreground">
                  <Wheat className="h-5 w-5 text-emerald" />
                  <h3 className="font-display text-xl font-bold">
                    Soybeans · per bushel
                  </h3>
                </div>
              </div>
              <div className="p-6">
                <PriceChart data={soyData} unit="" domain={[9, 12.6]} />
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  A grower in the interior takes the futures price minus a wide
                  basis. With beans near{' '}
                  <strong className="text-foreground">$11.50/bushel</strong> at
                  the exchange, a remote farmer might clear{' '}
                  <strong className="text-foreground">$10.20</strong> while the
                  export price runs{' '}
                  <strong className="text-foreground">north of $12</strong>.
                </p>
                <div className="mt-5 rounded-2xl bg-emerald/12 px-5 py-4">
                  <p className="text-sm font-semibold text-foreground">
                    With logistics coordinated and the export buyer on the other
                    end directly, you recover a chunk of that basis, and in a
                    crop that lives or dies on dimes,{' '}
                    <span className="text-emerald">
                      a dollar back is the whole margin.
                    </span>
                  </p>
                </div>
              </div>
            </article>
          </Reveal>
        </div>

        <Reveal>
          <p className="mx-auto mt-12 max-w-3xl text-center text-xl font-semibold leading-relaxed md:text-2xl">
            In both cases you didn’t get a better deal. You got{' '}
            <em className="text-gradient not-italic">the</em> deal, the one the
            middle of the chain was keeping for itself.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-center">
            {[
              'The market is the market.',
              'The marketplace is the rails.',
              'The window is now.',
            ].map((t) => (
              <span
                key={t}
                className="rounded-full border border-border bg-background px-5 py-2 text-sm font-semibold"
              >
                {t}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
