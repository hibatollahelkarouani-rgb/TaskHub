import { useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function WorkflowSection({ lang, darkMode }) {
  const sectionRef = useRef(null);

  const steps = [
    {
      step: '01',
      title: lang === 'fr' ? 'Lancez un projet' : 'Launch a project',
      desc:
        lang === 'fr'
          ? 'Définissez votre espace, invitez vos collaborateurs par email et isolez les accès via les Policies.'
          : 'Create your workspace, invite teammates by email, and isolate access through Laravel Policies.',
    },
    {
      step: '02',
      title: lang === 'fr' ? 'Planifiez et assignez' : 'Plan & assign',
      desc:
        lang === 'fr'
          ? 'Créez des tâches avec priorité et date limite, puis suivez-les sur le tableau Kanban.'
          : 'Create tasks with priority levels and due dates, then track them on the Kanban board.',
    },
    {
      step: '03',
      title: lang === 'fr' ? 'Pilotez la livraison' : 'Track delivery',
      desc:
        lang === 'fr'
          ? 'Analysez les graphiques Recharts en direct et repérez immédiatement les retards.'
          : 'Monitor live Recharts analytics and spot overdue tasks before deadlines slip.',
    },
  ];

  useGSAP(
    () => {
      const cards = gsap.utils.toArray('.gsap-workflow-card');
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { y: 90, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.2,
          ease: 'power3.out',
          immediateRender: true,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        }
      );

      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="workflow" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="mb-2 font-mono text-xs tracking-[0.2em] text-violet-400">
        {lang === 'fr' ? '03 — MÉTHODOLOGIE' : '03 — WORKFLOW'}
      </p>
      <h2 className="font-editorial text-3xl font-bold sm:text-5xl">
        {lang === 'fr' ? 'Opérationnel en ' : 'Ready in '}
        <span className="italic text-violet-500">{lang === 'fr' ? 'trois étapes.' : 'three steps.'}</span>
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {steps.map((item) => (
          <div key={item.step} className="gsap-workflow-card">
            <motion.div
              whileHover={{ y: -10, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className={`h-full cursor-pointer rounded-3xl border p-7 ${
                darkMode
                  ? 'border-white/10 bg-[#12121d]/80 hover:border-violet-500/50 hover:shadow-xl hover:shadow-violet-900/20'
                  : 'border-slate-200 bg-white shadow-xs hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-100'
              }`}
            >
              <span className="font-editorial text-4xl italic text-violet-500">{item.step}</span>
              <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-75">{item.desc}</p>
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  );
}