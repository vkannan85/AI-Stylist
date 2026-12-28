import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Sparkles, Shirt, CalendarDays, Users, Settings, Plus, CloudSun, Heart, Search, ArrowUpRight, WandSparkles, Mail, LogOut, CheckCircle2, Trash2, X, ImagePlus } from 'lucide-react';
import { supabase } from './lib/supabase';

type WardrobeItem = {
 id: string; profile_id: string; name: string; category: string; subcategory: string | null;
 colour: string | null; brand: string | null; size_label: string | null; notes: string | null;
 image_path: string | null; created_at: string;
};
const nav = [{label:'Today',icon:Sparkles},{label:'Wardrobe',icon:Shirt},{label:'Try On',icon:WandSparkles},{label:'Planner',icon:CalendarDays},{label:'Profiles',icon:Users},{label:'Settings',icon:Settings}];
const categories = ['Tops','Bottoms','Outerwear','Shoes','Accessories','Traditional wear','Sportswear'];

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
 const [profileId,setProfileId]=useState<string|null>(null);
 const [profileSaving,setProfileSaving]=useState(false);
 const [profileNotice,setProfileNotice]=useState('');
 const [profileError,setProfileError]=useState('');
 const [items,setItems]=useState<WardrobeItem[]>([]);
 const [photoUrls,setPhotoUrls]=useState<Record<string,string>>({});
 const [loadingItems,setLoadingItems]=useState(false);
 const [wardrobeError,setWardrobeError]=useState('');
 const [savingItem,setSavingItem]=useState(false);
 const [itemName,setItemName]=useState('');
 const [itemCategory,setItemCategory]=useState('Tops');
 const [itemType,setItemType]=useState('');
 const [itemColour,setItemColour]=useState('');
 const [itemBrand,setItemBrand]=useState('');
 const [itemSize,setItemSize]=useState('');
 const [itemNotes,setItemNotes]=useState('');
 const [itemPhoto,setItemPhoto]=useState<File|null>(null);
 const [tryOnPhoto,setTryOnPhoto]=useState<File|null>(null);
 const [tryOnPreview,setTryOnPreview]=useState('');
 const [selectedItems,setSelectedItems]=useState<string[]>([]);
 const [generatingLook,setGeneratingLook]=useState(false);
 const [tryOnError,setTryOnError]=useState('');
 const [tryOnResult,setTryOnResult]=useState('');
 const [tryOnNotice,setTryOnNotice]=useState('');

 useEffect(()=>{
  if(!supabase){setAuthLoading(false);return;}
  supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthLoading(false);});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>setSession(nextSession));
  return ()=>subscription.unsubscribe();
 },[]);

 async function loadWardrobe(){
  if(!supabase||!session?.user?.id)return;
  setLoadingItems(true);setWardrobeError('');
  const {data:profile,error:profileLookupError}=await supabase.from('stylist_profiles').select('id,display_name').eq('created_by',session.user.id).order('created_at',{ascending:true}).limit(1).maybeSingle();
  if(profileLookupError){setWardrobeError(profileLookupError.message);setLoadingItems(false);return;}
  if(!profile){setProfileId(null);setItems([]);setPhotoUrls({});setLoadingItems(false);return;}
  setProfileId(profile.id);setProfileName(profile.display_name||'Vinodhkumar');
  const {data:rows,error:itemError}=await supabase.from('wardrobe_items').select('id,profile_id,name,category,subcategory,colour,brand,size_label,notes,image_path,created_at').eq('profile_id',profile.id).order('created_at',{ascending:false});
  if(itemError){setWardrobeError(itemError.message);setLoadingItems(false);return;}
  const nextItems=(rows||[]) as WardrobeItem[];
  setItems(nextItems);
  const urls:Record<string,string>={};
  for(const item of nextItems){
   if(item.image_path){
    const {data:signed,error:signedError}=await supabase.storage.from('wardrobe-photos').createSignedUrl(item.image_path,3600);
    if(!signedError&&signed?.signedUrl)urls[item.id]=signed.signedUrl;
   }
  }
  setPhotoUrls(urls);setLoadingItems(false);
 }
 useEffect(()=>{if(session?.user?.id)loadWardrobe();},[session?.user?.id]);

 async function sendMagicLink(event:FormEvent){
  event.preventDefault();setError('');setMessage('');
  if(!supabase){setError('Supabase is not configured. Check the Railway environment variables.');return;}
  setSending(true);
  const {error:authError}=await supabase.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:window.location.origin}});
  setSending(false);
  if(authError){setError(authError.message);return;}
  setMessage('Check your inbox. We have sent you a secure sign-in link. Open it on this device to continue.');
 }
 async function signOut(){if(supabase)await supabase.auth.signOut();}
 async function createProfile(event:FormEvent){
  event.preventDefault();setProfileNotice('');setProfileError('');
  if(!supabase)return;
  setProfileSaving(true);
  const {data,error:profileCreateError}=await supabase.rpc('create_personal_stylist_profile',{p_display_name:profileName.trim()});
  setProfileSaving(false);
  if(profileCreateError){setProfileError(profileCreateError.message);return;}
  setProfileId(data);setProfileNotice('Your personal profile is ready.');await loadWardrobe();
 }
 async function saveItem(event:FormEvent){
  event.preventDefault();if(!supabase||!profileId)return;
  setSavingItem(true);setWardrobeError('');
  let imagePath:string|null=null;
  if(itemPhoto){
   const extension=(itemPhoto.name.split('.').pop()||'jpg').toLowerCase();
   imagePath=profileId+'/'+crypto.randomUUID()+'.'+extension;
   const {error:uploadError}=await supabase.storage.from('wardrobe-photos').upload(imagePath,itemPhoto,{upsert:false,contentType:itemPhoto.type||'image/jpeg'});
   if(uploadError){setWardrobeError('Photo upload failed: '+uploadError.message);setSavingItem(false);return;}
  }
  const {error:insertError}=await supabase.from('wardrobe_items').insert({
   profile_id:profileId,name:itemName.trim(),category:itemCategory,subcategory:itemType.trim()||null,
   colour:itemColour.trim()||null,brand:itemBrand.trim()||null,size_label:itemSize.trim()||null,
   notes:itemNotes.trim()||null,image_path:imagePath
  });
  if(insertError){
   if(imagePath)await supabase.storage.from('wardrobe-photos').remove([imagePath]);
   setWardrobeError(insertError.message);setSavingItem(false);return;
  }
  setItemName('');setItemCategory('Tops');setItemType('');setItemColour('');setItemBrand('');setItemSize('');setItemNotes('');setItemPhoto(null);
  setShowAdd(false);setSavingItem(false);await loadWardrobe();
 }
 async function generateTryOn(){
  if(!supabase||!profileId||!session?.access_token||!tryOnPhoto||selectedItems.length===0)return;
  setGeneratingLook(true);setTryOnError('');setTryOnNotice('');setTryOnResult('');
  const mime=tryOnPhoto.type||'image/jpeg';
  if(!['image/jpeg','image/png','image/webp'].includes(mime)){setTryOnError('Please use a JPG, PNG or WebP full-body photo.');setGeneratingLook(false);return;}
  const sourcePath=profileId+'/source-'+crypto.randomUUID()+'.'+(mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg');
  const {error:uploadError}=await supabase.storage.from('try-on-results').upload(sourcePath,tryOnPhoto,{contentType:mime,upsert:false});
  if(uploadError){setTryOnError('Photo upload failed: '+uploadError.message);setGeneratingLook(false);return;}
  try{
   const response=await fetch('/api/try-on',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},body:JSON.stringify({profileId,sourceImagePath:sourcePath,outfitItemIds:selectedItems})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||'The try-on could not be generated.');
   setTryOnResult(payload.imageUrl);
   setTryOnNotice('Your look has been generated and saved to your private try-on history.');
  }catch(e:any){setTryOnError(e.message||'Something went wrong.');}
  finally{setGeneratingLook(false);}
 }
 async function deleteItem(item:WardrobeItem){
  if(!supabase||!window.confirm('Delete "'+item.name+'" from your wardrobe?'))return;
  setWardrobeError('');
  const {error:deleteError}=await supabase.from('wardrobe_items').delete().eq('id',item.id);
  if(deleteError){setWardrobeError(deleteError.message);return;}
  if(item.image_path)await supabase.storage.from('wardrobe-photos').remove([item.image_path]);
  await loadWardrobe();
 }

 if(authLoading)return <div className="auth-screen"><div className="auth-card"><div className="brand-mark auth-mark">A</div><p>Preparing your style studio…</p></div></div>;
 if(!session)return <div className="auth-screen"><div className="auth-card"><div className="brand auth-brand"><div className="brand-mark">A</div><div><b>AURELLE</b><small>YOUR PERSONAL AI FASHION DESIGNER</small></div></div><span className="eyebrow">A MORE PERSONAL WAY TO GET DRESSED</span><h1>Style that feels<br/><i>like you.</i></h1><p className="auth-intro">Sign in securely with a one-time email link. No password to remember, no password to forget.</p><form onSubmit={sendMagicLink} className="auth-form"><label htmlFor="email">Email address</label><div className="email-field"><Mail size={18}/><input id="email" type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></div><button className="primary full" disabled={sending}>{sending?'Sending sign-in link…':'Email me a sign-in link'} <ArrowUpRight size={16}/></button></form>{message&&<div className="auth-message"><CheckCircle2 size={18}/><span>{message}</span></div>}{error&&<div className="auth-error">{error}</div>}<p className="auth-footnote">By continuing, you confirm that you have access to this email inbox.</p></div><div className="auth-decoration"><span>THE EVERYDAY EDIT</span><div className="auth-orb"/><div className="auth-silhouette"/></div></div>;

 return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">A</div><div><b>AURELLE</b><small>YOUR PERSONAL AI FASHION DESIGNER</small></div></div><div className="side-label">WORKSPACE</div><nav>{nav.map(({label,icon:Icon})=><button key={label} onClick={()=>setActive(label)} className={active===label?'nav-item selected':'nav-item'}><Icon size={18}/><span>{label}</span></button>)}</nav><div className="sidebar-bottom"><div className="profile-avatar">{(session.user.email?.[0]||'V').toUpperCase()}</div><div><b>{session.user.email}</b><small>Signed in</small></div><button className="signout-icon" title="Sign out" onClick={signOut}><LogOut size={17}/></button></div></aside>
 <main className="main"><header><div><span className="eyebrow">YOUR STYLE STARTS HERE</span><h1>{active==='Today'?'Good evening.':active}</h1><p className="subtitle">{active==='Today'?'A little inspiration for what to wear today.':'Your personal style space.'}</p></div><div className="header-actions"><button className="icon-button"><Search size={18}/></button><button className="avatar">{(session.user.email?.[0]||'V').toUpperCase()}</button></div></header>
 {active==='Today'?<><section className="hero"><div className="hero-copy"><span className="pill"><Sparkles size={13}/> YOUR DAILY EDIT</span><h2>Style that feels<br/><i>like you.</i></h2><p>Thoughtful outfit ideas, built around your wardrobe, your plans and the weather.</p><button className="primary" onClick={()=>setActive('Wardrobe')}>Explore your wardrobe <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="fashion-shape shape-one"/><div className="fashion-shape shape-two"/><div className="art-tag">THE EVERYDAY EDIT <span>01 / 05</span></div></div></section><div className="section-heading"><div><span className="eyebrow">YOUR PERSONAL DASHBOARD</span><h3>Today's essentials</h3></div><span className="date-label">A fresh start, every day</span></div><section className="tiles"><article className="tile weather"><div className="tile-top"><CloudSun size={20}/><span>WEATHER</span></div><h3>Weather ready</h3><p>Connect a location to get outfit ideas that suit the day.</p><button className="text-link" onClick={()=>setActive('Settings')}>Set your location <ArrowUpRight size={14}/></button></article><article className="tile wardrobe"><div className="tile-top"><Shirt size={20}/><span>YOUR COLLECTION</span></div><h3>Your wardrobe, organised.</h3><p>Add your first pieces and let your digital wardrobe take shape.</p><button className="text-link" onClick={()=>setActive('Wardrobe')}>Open wardrobe <Plus size={14}/></button></article><article className="tile planner"><div className="tile-top"><CalendarDays size={20}/><span>PLANNER</span></div><h3>Plan the week</h3><p>Build a week of looks for work, weekends and everything between.</p><button className="text-link" onClick={()=>setActive('Planner')}>Open planner <ArrowUpRight size={14}/></button></article></section><section className="bottom-row"><div><span className="eyebrow">STYLE, WITH INTENTION</span><h3>More wears. Better combinations.</h3><p>Your wardrobe should work harder, not get bigger.</p></div><div className="mini-icons"><Heart/><WandSparkles/><Users/></div></section></>
 :active==='Wardrobe'?<section className="wardrobe-page"><div className="section-heading"><div><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h3>Wardrobe items</h3><p className="subtitle">Clothing, shoes and accessories, all in one place.</p></div><button className="primary" onClick={()=>setShowAdd(true)}><Plus size={16}/> Add item</button></div>{wardrobeError&&<div className="auth-error">{wardrobeError}</div>}{loadingItems?<p>Loading your wardrobe…</p>:!profileId?<div className="empty-state"><div className="empty-icon"><Users size={25}/></div><h2>Create your profile first</h2><p>Your wardrobe items are linked to your personal profile.</p><button className="primary" onClick={()=>setActive('Profiles')}>Open Profiles</button></div>:items.length===0?<div className="empty-state"><div className="empty-icon"><Shirt size={25}/></div><h2>Your wardrobe is ready</h2><p>Add a clear photo and a few details to start building your collection.</p><button className="primary" onClick={()=>setShowAdd(true)}><Plus size={16}/> Add your first item</button></div>:<div className="wardrobe-grid">{items.map(item=><article className="wardrobe-card" key={item.id}><div className="wardrobe-photo">{photoUrls[item.id]?<img src={photoUrls[item.id]} alt={item.name}/>:<div className="photo-placeholder"><Shirt size={34}/></div>}<button className="delete-item" title="Delete item" onClick={()=>deleteItem(item)}><Trash2 size={16}/></button></div><div className="wardrobe-card-body"><b>{item.name}</b><span>{item.category}{item.subcategory?' · '+item.subcategory:''}</span><small>{[item.colour,item.brand,item.size_label].filter(Boolean).join(' · ')||'No extra details'}</small>{item.notes&&<p>{item.notes}</p>}</div></article>)}</div>}</section>
 :active==='Try On'?<section className="tryon-page">
  <div className="section-heading"><div><span className="eyebrow">YOUR PERSONAL FITTING ROOM</span><h3>Try on your wardrobe</h3><p className="subtitle">Upload a full-body photo and choose photographed items from your collection.</p></div></div>
  <div className="tryon-grid">
   <article className="tryon-panel"><span className="eyebrow">01 · YOUR PHOTO</span><h3>Upload a full-body photo</h3><p>Use a clear, well-lit photo with your full outfit and body visible. JPG, PNG or WebP, up to 20 MB.</p>
    <label className="tryon-upload" htmlFor="tryon-photo">{tryOnPreview?<img src={tryOnPreview} alt="Your selected full-body photo"/>:<><ImagePlus size={30}/><b>Choose your photo</b><small>Private upload, used only for this preview</small></>}</label>
    <input id="tryon-photo" className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0]||null;setTryOnPhoto(f);setTryOnPreview(f?URL.createObjectURL(f):'');setTryOnResult('');}}/>
    {tryOnPhoto&&<small className="tryon-file">{tryOnPhoto.name}</small>}
   </article>
   <article className="tryon-panel"><span className="eyebrow">02 · YOUR OUTFIT</span><h3>Select wardrobe pieces</h3><p>Choose the clothes you want AURELLE to put together. Items need actual photos for visual try-on.</p>
    {items.filter(i=>i.image_path&&photoUrls[i.id]).length===0?<div className="tryon-empty">Your wardrobe doesn't have any clothing photos yet. Add photos to your items first, then they'll appear here.</div>:<div className="tryon-items">{items.filter(i=>i.image_path&&photoUrls[i.id]).map(item=><label className="tryon-item" key={item.id}><input type="checkbox" checked={selectedItems.includes(item.id)} onChange={e=>setSelectedItems(old=>e.target.checked?[...old,item.id]:old.filter(id=>id!==item.id))}/><img src={photoUrls[item.id]} alt={item.name}/><span><b>{item.name}</b><small>{item.category}{item.colour?' · '+item.colour:''}</small></span></label>)}</div>}
   </article>
  </div>
  <div className="tryon-consent"><b>Before generating:</b> Your photo and selected clothing images are sent to OpenAI to create this image. They are stored in your private Supabase account. AI may not reproduce your face or garment details perfectly.</div>
  {tryOnError&&<div className="auth-error">{tryOnError}</div>}{tryOnNotice&&<div className="auth-message"><CheckCircle2 size={18}/><span>{tryOnNotice}</span></div>}
  <button className="primary" disabled={generatingLook||!tryOnPhoto||selectedItems.length===0} onClick={generateTryOn}>{generatingLook?'Creating your look…':'Generate my look'} <WandSparkles size={16}/></button>
  {tryOnResult&&<article className="tryon-result"><span className="eyebrow">YOUR GENERATED LOOK</span><img src={tryOnResult} alt="AI virtual try-on result"/><a href={tryOnResult} target="_blank" rel="noreferrer">Open full-size image</a></article>}
 </section>
 :active==='Profiles'?<section className="empty-state"><div className="empty-icon"><Users size={25}/></div><h2>Your personal profile</h2><p>{profileId?'Profile '+profileName+' is ready. Your wardrobe is linked to this profile.':'Create your main wardrobe profile.'}</p>{!profileId&&<form className="auth-form" onSubmit={createProfile}><label htmlFor="profile-name">Profile name</label><div className="email-field"><Users size={18}/><input id="profile-name" required maxLength={80} value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Your name"/></div><button className="primary full" disabled={profileSaving}>{profileSaving?'Creating profile…':'Create my profile'} <ArrowUpRight size={16}/></button></form>}{profileNotice&&<div className="auth-message"><CheckCircle2 size={18}/><span>{profileNotice}</span></div>}{profileError&&<div className="auth-error">{profileError}</div>}</section>
 :<section className="empty-state"><div className="empty-icon"><WandSparkles size={25}/></div><h2>{active==='Planner'?'Make room for good outfits':'Make the experience yours'}</h2><p>{active==='Planner'?'Save looks and plan outfits around your week.':'Connect your account, choose preferences and manage privacy.'}</p></section>}
 <footer>AURELLE <span>Designed around you. Styled for every day.</span></footer></main>
 {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><div className="modal wardrobe-modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setShowAdd(false)} aria-label="Close"><X size={20}/></button><span className="eyebrow">BUILD YOUR DIGITAL WARDROBE</span><h2>Add wardrobe item</h2><form className="auth-form" onSubmit={saveItem}><label htmlFor="item-photo">Item photo</label><div className="photo-input"><ImagePlus size={20}/><input id="item-photo" type="file" accept="image/jpeg,image/png,image/webp,image/heic" onChange={e=>setItemPhoto(e.target.files?.[0]||null)}/></div>{itemPhoto&&<small>{itemPhoto.name}</small>}<label htmlFor="item-name">Item name</label><input id="item-name" required maxLength={120} value={itemName} onChange={e=>setItemName(e.target.value)} placeholder="e.g. Charcoal crew-neck T-shirt"/><label htmlFor="item-category">Category</label><select id="item-category" value={itemCategory} onChange={e=>setItemCategory(e.target.value)}>{categories.map(category=><option key={category}>{category}</option>)}</select><label htmlFor="item-type">Type</label><input id="item-type" value={itemType} onChange={e=>setItemType(e.target.value)} placeholder="e.g. Polo, jeans, trainers"/><label htmlFor="item-colour">Colour</label><input id="item-colour" value={itemColour} onChange={e=>setItemColour(e.target.value)} placeholder="e.g. Navy"/><label htmlFor="item-brand">Brand</label><input id="item-brand" value={itemBrand} onChange={e=>setItemBrand(e.target.value)} placeholder="Optional"/><label htmlFor="item-size">Size</label><input id="item-size" value={itemSize} onChange={e=>setItemSize(e.target.value)} placeholder="Optional"/><label htmlFor="item-notes">Notes</label><textarea id="item-notes" value={itemNotes} onChange={e=>setItemNotes(e.target.value)} placeholder="Fit, fabric, care or other details"/><button className="primary full" disabled={savingItem}>{savingItem?'Saving item…':'Save to wardrobe'} <Plus size={16}/></button>{wardrobeError&&<div className="auth-error">{wardrobeError}</div>}</form></div></div>}
 </div>;
}
