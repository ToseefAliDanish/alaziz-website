import {lazy,Suspense,useEffect,useState} from 'react';import {Routes,Route,Link,NavLink,useLocation} from 'react-router-dom';import {AnimatePresence,motion} from 'framer-motion';import {Menu,X} from 'lucide-react';
import {SITE,CATEGORIES} from '../shared/content.js';import * as P from './pages.jsx';import NotFound from './NotFound.jsx';
const Admin=lazy(()=>import('./admin/Admin.jsx'));
function AdminGate(){const [m,setM]=useState(false);useEffect(()=>setM(true),[]);return m?<Suspense fallback={<p className="p-8">Loading…</p>}><Admin/></Suspense>:null}
const NAV=[['/about','About'],['/services','Services'],['/case-studies','Case Studies'],['/blog','Blog'],['/contact','Contact']];
function Header(){const [s,setS]=useState(false),[o,setO]=useState(false);const {pathname}=useLocation();
 useEffect(()=>{const f=()=>setS(scrollY>40);f();addEventListener('scroll',f,{passive:true});return()=>removeEventListener('scroll',f)},[]);useEffect(()=>setO(false),[pathname]);
 return <header className={`sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100 transition-all ${s?'shadow-md':''}`}><div className={`max-w-6xl mx-auto px-5 flex items-center justify-between transition-all ${s?'h-14':'h-20'}`}>
 <Link to="/" aria-label="Al Aziz Technologies home"><img src="/img/logo.webp" width="210" height="95" alt="Al Aziz Technologies" className={`w-auto transition-all ${s?'h-9':'h-14'}`}/></Link>
 <nav aria-label="Main" className="hidden md:flex items-center gap-7 font-medium text-slate-700">{NAV.map(([p,l])=><NavLink key={p} to={p} className={({isActive})=>`hover:text-gold-dark ${isActive?'text-navy font-bold border-b-2 border-gold':''}`}>{l}</NavLink>)}</nav>
 <Link to="/contact" className="hidden md:inline-flex btn-navy !py-2">Get in touch</Link>
 <button className="md:hidden p-2" aria-label="Toggle menu" aria-expanded={o} onClick={()=>setO(!o)}>{o?<X/>:<Menu/>}</button></div>
 {o&&<nav aria-label="Mobile" className="md:hidden bg-white border-t px-5 py-4 space-y-3">{NAV.map(([p,l])=><Link key={p} className="block font-medium" to={p}>{l}</Link>)}</nav>}</header>}
function Footer(){return <footer className="bg-navy-900 text-slate-300 pt-16 pb-8 px-5"><div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
 <div><p className="text-white font-bold text-xl">AL AZIZ TECHNOLOGIES</p><p className="text-sm mt-3">Software, AI and managed IT for growing organisations.</p></div>
 <div><h2 className="text-white font-bold mb-3">Company</h2><ul className="space-y-2 text-sm">{[['/about','About'],['/case-studies','Case studies'],['/blog','Blog'],['/contact','Contact']].map(([p,l])=><li key={p}><Link className="hover:text-gold" to={p}>{l}</Link></li>)}</ul></div>
 <div><h2 className="text-white font-bold mb-3">Services</h2><ul className="space-y-2 text-sm">{CATEGORIES.map(c=><li key={c.slug}><Link className="hover:text-gold" to={`/services#${c.slug}`}>{c.name}</Link></li>)}</ul></div>
 <div><h2 className="text-white font-bold mb-3">Offices</h2><ul className="space-y-1 text-sm">{SITE.offices.map(o=><li key={o.city}>{o.city}, {o.country}</li>)}</ul><p className="text-sm mt-3"><a className="hover:text-gold" href={`mailto:${SITE.email}`}>{SITE.email}</a></p></div></div>
 <div className="max-w-6xl mx-auto mt-10 pt-6 border-t border-white/10 text-xs flex flex-wrap gap-4 justify-between"><p>© {new Date().getFullYear()} Al Aziz Technologies. All rights reserved.</p><p className="flex gap-4">{[['/privacy-policy','Privacy'],['/terms','Terms'],['/cookie-policy','Cookies']].map(([p,l])=><Link key={p} to={p} className="hover:text-gold">{l}</Link>)}</p></div></footer>}
function loadAnalytics(){const d=import.meta.env.VITE_PLAUSIBLE_DOMAIN,g=import.meta.env.VITE_GA4_ID;
 if(g){const s=document.createElement('script');s.async=true;s.src=`https://www.googletagmanager.com/gtag/js?id=${g}`;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',g,{anonymize_ip:true})}
 else if(d){const s=document.createElement('script');s.defer=true;s.dataset.domain=d;s.src='https://plausible.io/js/script.js';document.head.appendChild(s)}}
function Consent(){const [v,setV]=useState('pending');useEffect(()=>{const c=localStorage.getItem('cc');setV(c||'ask');if(c==='yes')loadAnalytics()},[]);
 const pick=c=>{localStorage.setItem('cc',c);setV(c);if(c==='yes')loadAnalytics()};if(v!=='ask')return null;
 return <div role="dialog" aria-label="Cookie consent" className="fixed bottom-0 inset-x-0 z-[90] bg-navy-900 text-white p-5 shadow-2xl"><div className="max-w-6xl mx-auto flex flex-wrap items-center gap-4 justify-between"><p className="text-sm max-w-3xl">We use optional analytics cookies to improve this site. Nothing is set until you choose. See our <Link className="underline" to="/cookie-policy">Cookie Policy</Link>.</p><div className="flex gap-3"><button className="btn-line !py-2" onClick={()=>pick('no')}>Reject all</button><button className="btn-gold !py-2" onClick={()=>pick('yes')}>Accept analytics</button></div></div></div>}
export default function App(){const loc=useLocation();const admin=loc.pathname.startsWith('/admin');
 if(admin)return <Routes><Route path="/admin/*" element={<AdminGate/>}/></Routes>;
 return <><a href="#main" className="skip">Skip to content</a><Header/>
 <AnimatePresence mode="wait" initial={false}><motion.main id="main" key={loc.pathname} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.15}}>
 <Routes location={loc}><Route path="/" element={<P.Home/>}/><Route path="/about" element={<P.About/>}/><Route path="/services" element={<P.Services/>}/><Route path="/services/:slug" element={<P.ServiceDetail/>}/>
 <Route path="/case-studies" element={<P.Cases/>}/><Route path="/case-studies/:slug" element={<P.CaseDetail/>}/><Route path="/blog" element={<P.Blog/>}/><Route path="/blog/category/:slug" element={<P.Blog mode="cat"/>}/><Route path="/blog/tag/:slug" element={<P.Blog mode="tag"/>}/><Route path="/blog/:slug" element={<P.Post/>}/>
 <Route path="/contact" element={<P.Contact/>}/><Route path="/privacy-policy" element={<P.Legal k="privacy-policy"/>}/><Route path="/terms" element={<P.Legal k="terms"/>}/><Route path="/cookie-policy" element={<P.Legal k="cookie-policy"/>}/><Route path="*" element={<NotFound/>}/></Routes>
 </motion.main></AnimatePresence><Footer/><Consent/></>}
