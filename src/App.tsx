import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Sparkles, Shirt, CalendarDays, Users, Settings, Plus, CloudSun, Heart, Search, ArrowUpRight, WandSparkles, Mail, LogOut, CheckCircle2 } from 'lucide-react';
import { supabase } from './lib/supabase';

const nav = [{label:'Today',icon:Sparkles},{label:'Wardrobe',icon:Shirt},{label:'Planner',icon:CalendarDays},{label:'Profiles',icon:Users},{label:'Settings',icon:Settings}];

export default function App(){
 const [session,setSession]=useState<any>(null);
 const [authLoading,setAuthLoading]=useState(true);
 const [email,setEmail]=useState('');
 const [sending,setSending]=useState(false);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');
 const [active,setActive]=useState('Today');
 const [showAdd,setShowAdd]=useState(false);
 const [profileName,setProfileName]=useState('Vinodhkumar');
 const [profileSaving,setProfileSaving]=useState(false);
 const [profileNotice,setProfileNotice]=useState('');
 const [profileError,setProfileError]=useState('');

 useEffect(()=>{
  if(!supabase){setAuthLoading(false);return;}
  supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthLoading(false);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>setSession(nextSession));
  return ()=>subscription.unsubscribe();
 },[]);

 async function sendMagicLink(event:FormEvent){
  event.preventDefault(); setError(''); setMessage('');
  if(!supabase){setError('Supabase is not configured. Check the Railway environment variables.');return;}
  setSending(true);
  const {error:authError}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:window.location.origin}});
  setSending(false);
  if(authError){setError(authError.message);return;}
  setMessage('Check your inbox. We have sent you a secure sign-in link. Open it on this device to continue.');
 }
 async function signOut(){if(supabase) await supabase.auth.signOut();}
 async function createProfile(event:FormEvent){
  event.preventDefault(); setProfileNotice(''); setProfileError('');
  if(!supabase){setProfileError('Supabase is not configured.');return;}
  setProfileSaving(true);
  const {data,error:profileCreateError}=await supabase.rpc('create_personal_stylist_profile',{p_display_name:profileName.trim()});
  setProfileSaving(false);
  if(profileCreateError){setProfileError(profileCreateError.message);return;}
  setProfileNotice('Your personal profile is ready. Profile ID: '+data);
 }

 if(authLoading)return <div className="auth-screen"><div className="auth-card"><div className="brand-mark auth-mark">A</div><p>Preparing your style studio…</p></div></div>;
 if(!session)return <div className="auth-screen"><div className="auth-card"><div className="brand auth-brand"><div className="brand-mark">A</div><div><b>AI STYLIST</b><small>PERSONAL STYLE STUDIO</small></div></div><span className="eyebrow">A MORE PERSONAL WAY TO GET DRESSED</span><h1>Style that feels<br/><i>like you.</i></h1><p className="auth-intro">Sign in securely with a one-time email link. No password to remember, no password to forget.</p><form onSubmit={sendMagicLink} className="auth-form"><label htmlFor="email">Email address</label><div className="email-field"><Mail size={18}/><input id="email" type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></div><button className="primary full" disabled={sending}>{sending?'Sending sign-in link…':'Email me a sign-in link'} <ArrowUpRight size={16}/></button></form>{message&&<div className="auth-message"><CheckCircle2 size={18}/><span>{message}</span></div>}{error&&<div className="auth-error">{error}</div>}<p className="auth-footnote">By continuing, you confirm that you have access to this email inbox.</p></div><div className="auth-decoration"><span>THE EVERYDAY EDIT</span><div className="auth-orb"/><div className="auth-silhouette"/></div></div>;

 return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">A</div><div><b>AI STYLIST</b><small>PERSONAL STYLE STUDIO</small></div></div><div className="side-label">WORKSPACE</div><nav>{nav.map(({label,icon:Icon})=><button key={label} onClick={()=>setActive(label)} className={active===label?'nav-item selected':'nav-item'}><Icon size={18}/><span>{label}</span></button>)}</nav><div className="sidebar-bottom"><div className="profile-avatar">{(session.user.email?.[0]||'V').toUpperCase()}</div><div><b>{session.user.email}</b><small>Signed in</small></div><button className="signout-icon" title="Sign out" onClick={signOut}><LogOut size={17}/></button></div></aside><main className="main"><header><div><span className="eyebrow">YOUR STYLE STARTS HERE</span><h1>{active==='Today'?'Good evening.':active}</h1><p className="subtitle">{active==='Today'?'A little inspiration for what to wear today.':'Your personal style space.'}</p></div><div className="header-actions"><button className="icon-button"><Search size={18}/></button><button className="avatar">{(session.user.email?.[0]||'V').toUpperCase()}</button></div></header>{active==='Today'?<><section className="hero"><div className="hero-copy"><span className="pill"><Sparkles size={13}/> YOUR DAILY EDIT</span><h2>Style that feels<br/><i>like you.</i></h2><p>Thoughtful outfit ideas, built around your wardrobe, your plans and the weather.</p><button className="primary" onClick={()=>setActive('Wardrobe')}>Explore your wardrobe <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="fashion-shape shape-one"/><div className="fashion-shape shape-two"/><div className="art-tag">THE EVERYDAY EDIT <span>01 / 05</span></div></div></section><div className="section-heading"><div><span className="eyebrow">YOUR PERSONAL DASHBOARD</span><h3>Today's essentials</h3></div><span className="date-label">A fresh start, every day</span></div><section className="tiles"><article className="tile weather"><div className="tile-top"><CloudSun size={20}/><span>WEATHER</span></div><h3>Weather ready</h3><p>Connect a location to get outfit ideas that suit the day.</p><button className="text-link" onClick={()=>setActive('Settings')}>Set your location <ArrowUpRight size={14}/></button></article><article className="tile wardrobe"><div className="tile-top"><Shirt size={20}/><span>YOUR COLLECTION</span></div><h3>Your wardrobe, organised.</h3><p>Add your first pieces and let your digital wardrobe take shape.</p><button className="text-link" onClick={()=>setShowAdd(true)}>Add a garment <Plus size={14}/></button></article><article className="tile planner"><div className="tile-top"><CalendarDays size={20}/><span>PLANNER</span></div><h3>Plan the week</h3><p>Build a week of looks for work, weekends and everything between.</p><button className="text-link" onClick={()=>setActive('Planner')}>Open planner <ArrowUpRight size={14}/></button></article></section><section className="bottom-row"><div><span className="eyebrow">STYLE, WITH INTENTION</span><h3>More wears. Better combinations.</h3><p>Your wardrobe should work harder, not get bigger.</p></div><div className="mini-icons"><Heart/><WandSparkles/><Users/></div></section></>:<section className="empty-state">{active==='Profiles'?<><div className="empty-icon"><Users size={25}/></div><h2>Create your personal profile</h2><p>This is your main wardrobe profile. Family profiles can be added separately later.</p><form className="auth-form" onSubmit={createProfile}><label htmlFor="profile-name">Profile name</label><div className="email-field"><Users size={18}/><input id="profile-name" required maxLength={80} value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Your name"/></div><button className="primary full" disabled={profileSaving}>{profileSaving?'Creating profile…':'Create my profile'} <ArrowUpRight size={16}/></button></form>{profileNotice&&<div className="auth-message"><CheckCircle2 size={18}/><span>{profileNotice}</span></div>}{profileError&&<div className="auth-error">{profileError}</div>}</>:<><div className="empty-icon"><WandSparkles size={25}/></div><h2>{active==='Wardrobe'?'Your wardrobe starts here':active==='Planner'?'Make room for good outfits':'Make the experience yours'}</h2><p>{active==='Wardrobe'?'Add clothing, shoes and accessories. AI garment recognition will help organise your collection.':active==='Planner'?'Save looks and plan outfits around your week.':'Connect your account, choose preferences and manage privacy.'}</p>{active==='Wardrobe'&&<button className="primary" onClick={()=>setShowAdd(true)}><Plus size={16}/> Add your first item</button>}</>}</section>}<footer>AI STYLIST <span>Thoughtfully styled. Powered by AI.</span></footer></main>{showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setShowAdd(false)}>×</button><span className="eyebrow">BUILD YOUR DIGITAL WARDROBE</span><h2>Add your first garment</h2><p>Photo upload and AI garment analysis will be enabled in the next build phase.</p><div className="upload-placeholder"><Plus size={22}/><b>Photo upload coming next</b><small>JPG, PNG or HEIC</small></div><button className="primary full" onClick={()=>setShowAdd(false)}>Got it</button></div></div>}</div>;
}