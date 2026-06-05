'use client';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Reveal } from './Reveal';

const breakdown = [
  { name: 'Reached the cooperative', value: 71, color: '#00C461' },
  { name: 'Intermediary banks', value: 12, color: '#643AFF' },
  { name: 'FX spreads', value: 11, color: '#FF6E4D' },
  { name: 'Correspondent fees', value: 6, color: '#FF5561' },
];

const comparison = [
  { name: 'Traditional wire', days: 4, received: 71 },
  { name: 'WTX Payments', days: 0.1, received: 100 },
];

export function WireProblemSection() {
  return (
    <section className="bg-secondary py-14 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-primary">
            How most of the world still pays for food
          </span>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            A wire that takes four days, and loses 29% on the way.
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            A coffee buyer in the United States sends a wire to a cooperative in
            Colombia. The wire takes four days. The cooperative received 71% of
            what was sent — the rest disappeared into intermediary banks, FX
            spreads, and &ldquo;correspondent fees&rdquo; no one warned about.
            By the time the funds clear, the trade is two weeks behind schedule.
            <span className="mt-3 block font-semibold text-primary">
              WTX rebuilt it.
            </span>
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:mt-16 lg:grid-cols-2">
          <Reveal className="rounded-2xl bg-card p-5 sm:p-8 shadow-card">
            <h3 className="text-lg font-semibold">
              Where a $100 wire actually goes
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Illustrative breakdown of a cross-border food-trade wire.
            </p>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={2}
                  >
                    {breakdown.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {breakdown.map((d) => (
                <li key={d.name} className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-sm"
                    style={{ backgroundColor: d.color }}
                  />
                  <span className="text-muted-foreground">
                    {d.name}, {d.value}%
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="rounded-2xl bg-card p-5 sm:p-8 shadow-card">
            <h3 className="text-lg font-semibold">
              Traditional wire vs WTX
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Settlement speed and how much actually arrives.
            </p>
            <div className="mt-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparison} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e3e6ee" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="received"
                    name="% received"
                    fill="#034189"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="days"
                    name="days to settle"
                    fill="#00C461"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Every dollar that enters WTX is tied to a specific trade. Every
              payout is anchored to a verified milestone. Every transaction
              carries an audit trail.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
