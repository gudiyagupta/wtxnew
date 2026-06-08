'use client';
import './contactUs.min.css';
import Image from 'next/image';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { motion } from 'framer-motion';
import {
  Phone,
  Ticket,
  MapPin,
  Clock,
  MessageSquare,
  ShieldCheck,
  Headphones,
  PlayCircle,
  BookOpen,
  Workflow,
  FileCheck,
  Wallet,
  Users,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { useCreateTicket } from './useCreateTicket';

const heroImg =
  'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=80';
const tradeImg =
  'https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=1600&q=80';
const teamImg =
  'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1600&q=80';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
};

const stagger = { show: { transition: { staggerChildren: 0.08 } } };

const promiseItems = [
  {
    icon: MapPin,
    text: 'Works from a U.S. office, on U.S. business hours, with after-hours coverage for live trade emergencies',
  },
  { icon: MessageSquare, text: 'Is a fluent, native English speaker' },
  {
    icon: Workflow,
    text: "Has hands-on trade-platform experience, they've worked inside the same workflows you're calling about",
  },
  {
    icon: ShieldCheck,
    text: 'Has the authority to act on your case directly, no escalation theater, no transfer loops',
  },
];

const trainingItems = [
  {
    icon: BookOpen,
    title: 'App-by-app walkthroughs',
    desc: 'World TradeX (Buyer), Seller, PPD, GoX, Payment app, LaborX',
  },
  {
    icon: Users,
    title: 'Role-specific quickstarts',
    desc: 'Your first RFQ, first quote, first escrow funding, first payout, first DSR transfer',
  },
  {
    icon: PlayCircle,
    title: 'Video library',
    desc: 'Short, captioned, recorded by our U.S. customer success team',
  },
  {
    icon: Workflow,
    title: 'Step-by-step playbooks',
    desc: 'DSR transfer, customs clearance, Integrity Tracker, Connect Order, Secondary Marketplace',
  },
  {
    icon: FileCheck,
    title: 'Compliance & verification guides',
    desc: 'KYC/KYB, document upload, UBO identification, sanctions screening',
  },
  {
    icon: Wallet,
    title: 'Payment app setup',
    desc: 'Wallet funding, bank verification, local-currency payouts, FX confirmation',
  },
  {
    icon: Headphones,
    title: 'LaborX guides',
    desc: 'Worker enrollment, admin console, daily check-in, payroll integration',
  },
];

function ContactPage() {
  const { handleSubmitRequest, createTicketLoading } = useCreateTicket();

  const formik = useFormik({
    initialValues: { name: '', email: '', subject: '', description: '' },
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      subject: Yup.string().required('Please select a subject'),
      description: Yup.string().required('Please describe your issue'),
    }),
    onSubmit: (values, { resetForm }) => handleSubmitRequest(values, resetForm),
  });

  return (
    <div className="contact-us-page min-h-screen bg-background text-foreground">
      {/* HERO */}
      <section
        className="relative overflow-hidden"
        style={{ marginTop: '5rem' }}
      >
        <div
          className="absolute inset-0"
          style={{ background: 'var(--gradient-hero)' }}
        />
        <div
          className="absolute inset-0 opacity-20 mix-blend-screen"
          style={{
            backgroundImage: `url(${heroImg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32 grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial="hidden" animate="show" variants={stagger}>
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold tracking-wide uppercase"
            >
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />{' '}
              U.S. Support
            </motion.span>
            <motion.h1
              variants={fadeUp}
              className="mt-6 text-5xl md:text-6xl font-bold text-white leading-tight"
            >
              Contact Us
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-4 text-xl md:text-2xl text-white/90 font-medium"
            >
              A real person. In the United States. With the authority to
              actually help you.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
              <a
                href="tel:+18663276989"
                className="inline-flex items-center gap-2 bg-white text-primary px-6 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition"
              >
                <Phone className="w-5 h-5" /> Call now: (866) 327-6989
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition"
              >
                <Ticket className="w-5 h-5" /> Open a ticket
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/20">
              <Image
                src={heroImg}
                alt="U.S. customer support specialist with headset"
                width={1280}
                height={960}
                className="w-full h-auto"
                priority
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="py-20 md:py-28 bg-surface">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.span
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-coral)' }}
            >
              The way most platforms work
            </motion.span>
            <motion.h2
              variants={fadeUp}
              className="mt-3 text-3xl md:text-4xl font-bold text-foreground"
            >
              Three hours later, four explanations, zero resolution.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-5 text-lg text-muted-foreground leading-relaxed"
            >
              Most platforms route you through a chatbot that loops back to the
              FAQ, then a queue, then an outsourced script-reader who has no
              authority to do anything about your problem. Three hours later
              you've explained your issue four times and resolved nothing.
            </motion.p>
            <motion.p
              variants={fadeUp}
              className="mt-4 text-lg font-semibold text-primary"
            >
              We don't operate that way.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* PROMISE */}
      <section id="promise" className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.span
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-wider text-primary"
            >
              Customer Success at WTX
            </motion.span>
            <motion.h2
              variants={fadeUp}
              className="mt-3 text-4xl md:text-5xl font-bold"
            >
              U.S. based. <span className="text-primary">Every seat.</span>{' '}
              Every call. Every ticket.
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="mt-14 grid md:grid-cols-2 gap-6"
          >
            {promiseItems.map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="group bg-card rounded-2xl p-6 border border-border hover:border-primary hover:shadow-[var(--shadow-soft)] transition-all duration-300"
              >
                <div className="flex gap-5">
                  <div
                    className="shrink-0 w-12 h-12 rounded-xl grid place-items-center transition-transform group-hover:scale-110"
                    style={{ background: 'var(--gradient-accent)' }}
                  >
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-base text-foreground leading-relaxed pt-1">
                    {item.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-14 rounded-3xl p-10 md:p-14 text-center text-white relative overflow-hidden"
            style={{ background: 'var(--gradient-hero)' }}
          >
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url(${tradeImg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            <p className="relative text-2xl md:text-3xl font-display font-bold max-w-3xl mx-auto leading-tight">
              When you call WTX, the person who picks up is the person who
              solves it.
            </p>
          </motion.div>
        </div>
      </section>

      {/* WHY WE BUILT IT */}
      <section className="py-20 md:py-28 bg-surface">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-violet)' }}
            >
              Why we built it this way
            </span>
            <h2 className="mt-3 text-4xl md:text-5xl font-bold">
              High-stakes trade needs humans, not queues.
            </h2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              Global food trade is a high-stakes, real-time business. A buyer
              who can't get a clear answer on a shipment stuck at customs
              doesn't want to be in a queue until midnight. A seller waiting on
              a payout doesn't want a chatbot. A logistics dispatcher with a
              temperature alert on a refrigerated load needs a human, in real
              time, who actually understands the platform.
            </p>
            <p className="mt-5 text-lg font-semibold text-primary">
              It costs us more to operate this way. We think you can tell the
              difference.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="rounded-3xl overflow-hidden shadow-[var(--shadow-soft)]">
              <Image
                src={tradeImg}
                alt="Global food trade logistics at port"
                width={1280}
                height={800}
                className="w-full h-auto"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* TRAINING CENTER */}
      <section id="training" className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="max-w-3xl"
          >
            <motion.span
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-success)' }}
            >
              5-minute answers
            </motion.span>
            <motion.h2
              variants={fadeUp}
              className="mt-3 text-4xl md:text-5xl font-bold"
            >
              Before you pick up the phone, most questions have a 5-minute
              answer.
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-5 text-lg text-muted-foreground leading-relaxed"
            >
              The{' '}
              <span className="font-semibold text-primary">
                WTX Training Center
              </span>{' '}
              covers the most common questions our team gets, usually with a
              short video, a step-by-step walkthrough, or a 2-minute read. If
              you're stuck on something specific, there's a strong chance
              someone already built the answer.
            </motion.p>
          </motion.div>

          <h3 className="mt-14 mb-6 font-display text-2xl font-bold">
            What's inside
          </h3>
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {trainingItems.map((t, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="bg-card rounded-2xl p-6 border border-border hover:shadow-[var(--shadow-soft)] transition-all"
              >
                <div
                  className="w-11 h-11 rounded-xl grid place-items-center mb-4"
                  style={{
                    background:
                      'color-mix(in oklab, var(--primary) 10%, transparent)',
                  }}
                >
                  <t.icon className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-display font-bold text-lg">{t.title}</h4>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {t.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>

          <motion.a
            href="#"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-10 inline-flex items-center gap-2 text-primary font-semibold hover:gap-4 transition-all"
          >
            Visit the Training Center <ArrowRight className="w-5 h-5" />
          </motion.a>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section id="contact" className="py-20 md:py-28 bg-surface">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <span className="text-sm font-bold uppercase tracking-wider text-primary">
              Get in touch
            </span>
            <h2 className="mt-3 text-4xl font-bold">Tell us what you need.</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              Choose the subject that best fits, it routes straight to the
              specialist with authority to act.
            </p>

            <div className="mt-8 rounded-2xl overflow-hidden shadow-[var(--shadow-card)]">
              <Image
                src={teamImg}
                alt="WTX U.S. customer success team"
                width={1280}
                height={800}
                className="w-full h-auto"
              />
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-foreground">
                <div className="w-10 h-10 rounded-lg bg-primary text-white grid place-items-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Call us</div>
                  <a href="tel:+18663276989" className="font-bold text-primary">
                    (866) 327-6989
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3 text-foreground">
                <div
                  className="w-10 h-10 rounded-lg grid place-items-center text-white"
                  style={{ background: 'var(--color-success)' }}
                >
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Hours</div>
                  <div className="font-bold">
                    U.S. business hours, plus after-hours coverage for live
                    trade emergencies
                  </div>
                </div>
              </div>
            </div>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            onSubmit={formik.handleSubmit}
            className="lg:col-span-3 bg-card rounded-3xl p-8 md:p-10 border border-border shadow-[var(--shadow-card)]"
          >
            <div className="grid md:grid-cols-2 gap-5">
              <Field
                label="Full name"
                name="name"
                placeholder="Jane Doe"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name ? formik.errors.name : undefined}
              />
              <Field
                label="Email"
                name="email"
                type="email"
                placeholder="jane@company.com"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email ? formik.errors.email : undefined}
              />
            </div>

            <div className="mt-6">
              <label className="block text-sm font-semibold mb-2">
                Subject
              </label>
              <textarea
                name="subject"
                rows={2}
                placeholder="e.g. Payment issue with order #12345"
                value={formik.values.subject}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full rounded-xl border bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary transition ${
                  formik.touched.subject && formik.errors.subject
                    ? 'border-destructive'
                    : 'border-border'
                }`}
              />
              {formik.touched.subject && formik.errors.subject && (
                <p className="mt-1 text-xs text-destructive">
                  {formik.errors.subject}
                </p>
              )}
            </div>

            <div className="mt-6">
              <label className="block text-sm font-semibold mb-2">
                Description
              </label>
              <textarea
                name="description"
                rows={5}
                placeholder="Describe your issue, order ID, or shipment reference..."
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full rounded-xl border bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary transition ${
                  formik.touched.description && formik.errors.description
                    ? 'border-destructive'
                    : 'border-border'
                }`}
              />
              {formik.touched.description && formik.errors.description && (
                <p className="mt-1 text-xs text-destructive">
                  {formik.errors.description}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={createTicketLoading}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-4 rounded-xl hover:opacity-95 hover:scale-[1.01] transition shadow-[var(--shadow-soft)] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Ticket className="w-5 h-5" />
              {createTicketLoading ? 'Submitting…' : 'Open my ticket'}
            </button>
            <p className="mt-3 text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Live trade emergency? Call
              (866) 327-6989 for fastest response.
            </p>
          </motion.form>
        </div>
      </section>
    </div>
  );
}

function Field({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-2">{label}</label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        className={`w-full rounded-xl border bg-background px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary transition ${
          error ? 'border-destructive' : 'border-border'
        }`}
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default ContactPage;
