export function SlowerSection() {
  return (
    <section className="border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="text-4xl font-bold tracking-tight text-foreground">
          Why this is slower than other platforms — and why we built it that way.
        </h2>
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>Most B2B marketplaces can onboard a seller in under five minutes. We don&rsquo;t.</p>
          <p>
            Most WTX suppliers complete verification in{' '}
            <span className="font-semibold text-foreground">under 72 hours</span>. Some take longer,
            particularly cooperatives, complex multi-entity operations, and operations in markets with
            non-digitized registration systems.
          </p>
          <p>
            We chose this trade-off deliberately. A platform that approves suppliers in five minutes is a
            platform that hasn&rsquo;t actually verified anything.
          </p>
          <p
            className="rounded-xl border-l-4 p-5 italic text-foreground"
            style={{ borderColor: '#034189', background: '#fff' }}
          >
            The buyers we built WTX for would rather wait two weeks for a verified counterparty than wire
            $84,000 to a &ldquo;verified&rdquo; supplier who turned out to be three layers of fiction.
          </p>
        </div>
      </div>
    </section>
  );
}
