import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useAuth } from '../context/AuthContext';
import { dict } from '../components/landing/landingCopy';
import NetworkCanvas from '../components/landing/NetworkCanvas';
import LandingNavbar from '../components/landing/LandingNavbar';
import HeroSandbox from '../components/landing/HeroSandbox';
import PillarsSection from '../components/landing/PillarsSection';
import WorkflowSection from '../components/landing/WorkflowSection';
import FaqSection from '../components/landing/FaqSection';
import CtaSection from '../components/landing/CtaSection';
import LandingFooter from '../components/landing/LandingFooter';
import CommandPalette from '../components/landing/CommandPalette';
import FullscreenMenu from '../components/landing/FullscreenMenu';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function LandingPage() {
  const { user } = useAuth();
  const pageRef = useRef(null);

  const [lang, setLang] = useState('fr');
  const [darkMode, setDarkMode] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activePillar, setActivePillar] = useState(0);
  const [simRole, setSimRole] = useState('admin');
  const [openFaq, setOpenFaq] = useState(0);

  const [boardTasks, setBoardTasks] = useState([
    { id: 1, code: 'TH-12', title: 'Setup Laravel Sanctum', status: 'done', tag: 'Backend' },
    { id: 2, code: 'TH-14', title: 'Kanban Drag & Drop', status: 'in_progress', tag: 'Frontend' },
    { id: 3, code: 'TH-18', title: 'Tests Policies 403', status: 'todo', tag: 'Sécurité' },
  ]);
  const [newTask, setNewTask] = useState('');
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);

  const t = dict[lang];

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.75 } });
      tl.from('.gsap-hero-item', { y: 30, opacity: 0, stagger: 0.1 }).from(
        '.gsap-hero-board',
        { y: 36, opacity: 0, scale: 0.96 },
        '-=0.45'
      );
    },
    { scope: pageRef }
  );

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const addBoardTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setBoardTasks([
      ...boardTasks,
      { id: Date.now(), code: `TH-${20 + boardTasks.length}`, title: newTask.trim(), status: 'todo', tag: 'Équipe' },
    ]);
    setNewTask('');
  };

  const handleDrop = (col) => {
    if (!dragId) return;
    setBoardTasks(boardTasks.map((item) => (item.id === dragId ? { ...item, status: col } : item)));
    setDragId(null);
    setOverCol(null);
  };

  return (
    <div
      ref={pageRef}
      className={`relative min-h-screen overflow-x-clip transition-colors duration-500 ${
        darkMode ? 'bg-[#09090f] text-slate-100' : 'bg-[#F7F6F9] text-slate-900'
      }`}
    >
      <NetworkCanvas darkMode={darkMode} />
      <div className="pointer-events-none fixed -left-40 top-20 z-0 h-[420px] w-[420px] rounded-full bg-indigo-600/15 blur-[130px]" />
      <div className="pointer-events-none fixed -right-40 bottom-10 z-0 h-[420px] w-[420px] rounded-full bg-violet-600/15 blur-[130px]" />

      <LandingNavbar
        darkMode={darkMode}
        lang={lang}
        t={t}
        user={user}
        onLang={setLang}
        onTheme={() => setDarkMode(!darkMode)}
        onMenu={() => setMenuOpen(true)}
      />

      <HeroSandbox
        darkMode={darkMode}
        t={t}
        user={user}
        boardTasks={boardTasks}
        newTask={newTask}
        setNewTask={setNewTask}
        onAdd={addBoardTask}
        dragId={dragId}
        setDragId={setDragId}
        overCol={overCol}
        setOverCol={setOverCol}
        onDrop={handleDrop}
      />

      <PillarsSection
        darkMode={darkMode}
        t={t}
        activePillar={activePillar}
        setActivePillar={setActivePillar}
        simRole={simRole}
        setSimRole={setSimRole}
      />

      <WorkflowSection lang={lang} darkMode={darkMode} />
      <FaqSection lang={lang} darkMode={darkMode} openFaq={openFaq} setOpenFaq={setOpenFaq} />
      <CtaSection lang={lang} darkMode={darkMode} user={user} />
      <LandingFooter lang={lang} darkMode={darkMode} />

      <CommandPalette
        darkMode={darkMode}
        t={t}
        open={paletteOpen}
        onOpen={() => setPaletteOpen(true)}
        onClose={() => setPaletteOpen(false)}
      />
      <FullscreenMenu open={menuOpen} onClose={() => setMenuOpen(false)} user={user} />
    </div>
  );
}