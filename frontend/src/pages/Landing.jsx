import React, { useEffect, useRef, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import Navbar from '../components/ui/Navbar';
import HeroScene from '../components/3d/HeroScene';
import LeafletMap from '../components/ui/LeafletMap';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ShieldCheck, MapPin, TrendingUp, Users, Activity, BarChart3, Star, Heart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

gsap.registerPlugin(ScrollTrigger);

const data = [
  { name: 'Jan', issues: 120 }, { name: 'Feb', issues: 150 }, { name: 'Mar', issues: 300 },
  { name: 'Apr', issues: 200 }, { name: 'May', issues: 400 }, { name: 'Jun', issues: 500 },
  { name: 'Jul', issues: 450 }, { name: 'Aug', issues: 600 }, { name: 'Sep', issues: 800 },
];

export default function Landing() {
  const containerRef = useRef(null);
  const { theme } = useTheme();
  const [liveIssues, setLiveIssues] = useState([]);

  useEffect(() => {
     api.get('/issues').then(res => setLiveIssues(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    let ctx = gsap.context(() => {
      gsap.fromTo('.gsap-fade-up', 
        { y: 60, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: 'power3.out', scrollTrigger: {
            trigger: '.gsap-trigger-features',
            start: "top 80%",
        }}
      );
      
      gsap.from('.gsap-scale', {
          scale: 0.8, opacity: 0, duration: 1, scrollTrigger: {
              trigger: '.gsap-trigger-demo',
              start: "top 70%",
          }
      });
    }, containerRef);

    return () => {
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="bg-gray-50 dark:bg-background text-gray-900 dark:text-white min-h-screen transition-colors duration-300">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden pt-20">
        <HeroScene />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="mb-6 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary font-medium text-sm backdrop-blur-md inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Version 2.0 is now live
          </motion.div>
          <motion.h1 
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl sm:text-7xl md:text-8xl font-black mb-6 tracking-tight leading-[1.1]"
          >
            Fix Your City.<br/>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">In Real-Time.</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-lg md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mb-10"
          >
            The premium smart city intelligence platform. Drop a pin, report civic infrastructure damage, and track resolutions.
          </motion.p>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.3 }} className="flex gap-4 flex-col sm:flex-row">
            <a href="/register" className="px-8 py-4 bg-primary text-white rounded-full text-lg font-bold hover:bg-primary-dark transition shadow-lg shadow-primary/25">
              Start Reporting
            </a>
            <a href="#features" className="px-8 py-4 bg-white dark:bg-white/10 text-gray-900 dark:text-white border border-gray-200 dark:border-white/20 rounded-full text-lg font-bold hover:bg-gray-100 dark:hover:bg-white/20 transition backdrop-blur-md">
              Learn More
            </a>
          </motion.div>
        </div>
        
        {/* Scroll Indicator */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce flex flex-col items-center text-gray-400">
            <span className="text-sm mb-2">Scroll to explore</span>
            <div className="w-6 h-10 border-2 border-current rounded-full flex justify-center p-1">
                <div className="w-1 h-2 bg-current rounded-full"></div>
            </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 max-w-7xl mx-auto gsap-trigger-features">
        <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black mb-6">Built for Modern Communities</h2>
            <p className="text-xl text-gray-500 max-w-3xl mx-auto">Everything you need to orchestrate civic improvements seamlessly.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {[
              { icon: <MapPin size={32}/>, title: 'Interactive GIS', desc: 'Precision mapping utilizing Leaflet routing and smart clustered data visualization.' },
              { icon: <ShieldCheck size={32}/>, title: 'Verified Fixes', desc: 'Immutable tracking of reports through completion and resolution stages.' },
              { icon: <Users size={32}/>, title: 'Crowdsourced', desc: 'Community-driven upvoting allows municipalities to prioritize severe damage.' },
          ].map((feat, i) => (
            <div key={i} className="gsap-fade-up glass dark:bg-surface/50 p-8 flex flex-col items-center text-center rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm bg-white">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 shadow-inner">
                {feat.icon}
              </div>
              <h3 className="text-2xl font-bold mb-4">{feat.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Demo Preview Section */}
      <section className="py-32 px-6 bg-gray-100 dark:bg-surface/30 border-y border-gray-200 dark:border-white/5 gsap-trigger-demo">
          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
              <div className="flex-1 gsap-scale">
                  <div className="glass bg-white dark:bg-black/40 border border-gray-200 dark:border-white/10 p-2 rounded-3xl shadow-2xl relative overflow-hidden h-[450px]">
                      <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-purple-500/10 opacity-30 pointer-events-none z-[100] rounded-3xl"></div>
                      
                      <LeafletMap issues={liveIssues} height="100%" />
                      
                      {/* Floating UI Elements */}
                      <div className="absolute -right-4 -bottom-4 bg-white dark:bg-surface p-4 rounded-2xl shadow-xl flex items-center gap-4 border border-gray-100 dark:border-white/10 z-[101]">
                          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex justify-center items-center"><Activity/></div>
                          <div>
                              <p className="text-sm text-gray-500">Live Global Feed</p>
                              <p className="font-bold">{liveIssues.length} Public Reports</p>
                          </div>
                      </div>
                  </div>
              </div>
              <div className="flex-1 space-y-8">
                  <h2 className="text-4xl md:text-5xl font-black leading-tight">Insightful Dashboards <br/><span className="text-primary">& Live Analytics</span></h2>
                  <p className="text-xl text-gray-500 dark:text-gray-400">
                    Experience a beautifully designed ecosystem featuring interactive maps, real-time filters, and dark mode support straight out of the box.
                  </p>
                  <ul className="space-y-4">
                      {['Dark/Light Mode native integration', 'One-click Upvoting & Bookmarking', 'Live Recharts Analytics Integration'].map(item => (
                          <li key={item} className="flex items-center gap-3 font-medium text-gray-700 dark:text-gray-300">
                              <span className="p-1 rounded-full bg-primary/20 text-primary"><ShieldCheck size={16}/></span>
                              {item}
                          </li>
                      ))}
                  </ul>
              </div>
          </div>
      </section>

      {/* Stats Section */}
      <section className="py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black mb-4">The Impact in Numbers</h2>
              <p className="text-lg text-gray-500">Communities are getting fixed faster than ever.</p>
          </div>
          <div className="h-[450px] w-full glass bg-white dark:bg-surface/50 p-6 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIssues" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme==='dark'?'#3b82f6':'#2563eb'} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={theme==='dark'?'#3b82f6':'#2563eb'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} />
                <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#fff', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: theme === 'dark' ? '#fff' : '#000' }}
                />
                <Area type="monotone" dataKey="issues" stroke={theme==='dark'?'#3b82f6':'#2563eb'} strokeWidth={4} fillOpacity={1} fill="url(#colorIssues)" activeDot={{ r: 8, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-gray-50 dark:bg-black/20 border-t border-gray-200 dark:border-white/5">
          <div className="max-w-7xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-black mb-16 text-center">Loved by Citizens</h2>
              <div className="grid md:grid-cols-3 gap-6">
                  {['"The fastest way to report broken streetlights. Fixed in 2 days!"', '"I love the 3D map integrations. So smooth and premium feeling."', '"Incredible UI glassmorphism. It actually makes reporting fun."'].map((quote, i) => (
                      <div key={i} className="glass bg-white dark:bg-surface/50 p-8 border border-gray-200 dark:border-white/10 rounded-3xl relative">
                          <div className="flex gap-1 mb-4 text-yellow-400"><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/></div>
                          <p className="font-medium text-lg text-gray-700 dark:text-gray-300 mb-6">{quote}</p>
                          <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-purple-500"></div>
                              <span className="font-bold text-sm">Community Member #{102+i}</span>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </section>

      {/* CTA Footer */}
      <footer className="py-32 px-6 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="relative z-10">
            <h2 className="text-5xl md:text-7xl font-black mb-8">Ready to make an impact?</h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-12">Join thousands of others building better cities through technology.</p>
            <a href="/register" className="px-10 py-5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full font-bold text-xl hover:scale-105 transition-transform inline-flex items-center gap-3 shadow-2xl">
            Join CivicFixIt 3D <Heart fill="currentColor" className="text-red-500"/>
            </a>
        </div>
      </footer>
    </div>
  );
}
