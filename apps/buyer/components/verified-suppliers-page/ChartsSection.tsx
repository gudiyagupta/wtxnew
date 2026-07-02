'use client';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { verifyPillars, onboardingData } from './constants';

export function ChartsSection() {
  return (
    <section className="border-y border-border bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: '#643AFF' }}>
            By the numbers
          </span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-foreground">
            Slower on purpose. Safer by design.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Most B2B marketplaces can onboard a seller in under five minutes. We don&rsquo;t. Most WTX
            suppliers complete verification in under 72 hours.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-3"
          >
            <div className="mb-4 flex items-baseline justify-between">
              <h3 className="font-semibold text-foreground">Onboarding time (minutes)</h3>
              <span className="text-xs text-muted-foreground">log scale</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={onboardingData} layout="vertical" margin={{ left: 30 }}>
                <XAxis
                  type="number"
                  scale="log"
                  domain={[1, 10000]}
                  stroke="#94a3b8"
                  fontSize={12}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#0A0D12"
                  fontSize={13}
                  width={150}
                />
                <Tooltip
                  contentStyle={{
                    background: '#0A0D12',
                    border: 'none',
                    borderRadius: 8,
                    color: 'white',
                  }}
                  formatter={(v) => [`${v} min`, 'Time']}
                />
                <Bar dataKey="minutes" radius={[0, 8, 8, 0]}>
                  {onboardingData.map((d) => (
                    <Cell key={d.name} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="mt-3 text-sm text-muted-foreground">
              A platform that approves suppliers in five minutes is a platform that hasn&rsquo;t actually
              verified anything.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-2"
          >
            <h3 className="mb-4 font-semibold text-foreground">The verification stack</h3>
            <ul className="space-y-2.5">
              {verifyPillars.map((p, i) => (
                <li
                  key={p.title}
                  className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-2.5"
                >
                  <span
                    className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-md text-white text-[11px] font-bold"
                    style={{
                      background: ['#034189', '#643AFF', '#00C461', '#FF6E4D', '#FF5561', '#034189'][i],
                    }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-foreground">{p.title}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">Every supplier clears all six, end to end.</p>
          </motion.div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { value: '<72h', label: 'Median verification time', color: '#034189' },
            { value: '≥25%', label: 'UBO identification threshold', color: '#00C461' },
            { value: '24/7', label: 'Sanctions & AML monitoring', color: '#643AFF' },
          ].map((s) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="text-4xl font-bold" style={{ color: s.color }}>
                {s.value}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
