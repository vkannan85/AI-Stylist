import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '2mb' }));

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const imageModel = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-flare';

app.get('/health', (_req,res) => res.json({status:'ok',app:'ai-stylist'}));

app.post('/api/try-on', async (req,res) => {
  let db = null;
  let tryOnId = null;
  let resultPath = null;
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\\s+/i, '');
    if (!token) return res.status(401).json({error:'Please sign in again to use virtual try-on.'});
    if (!process.env.OPENAI_API_KEY) return res.status(503).json({error:'The AI image service is not configured on the server.'});
    if (!supabaseUrl || !supabaseKey) return res.status(503).json({error:'Supabase is not configured on the server.'});
    const { profileId, sourceImagePath, outfitItemIds } = req.body || {};
    if (typeof profileId !== 'string' || typeof sourceImagePath !== 'string' || !Array.isArray(outfitItemIds) || outfitItemIds.length < 1 || outfitItemIds.length > 8) {
      return res.status(400).json({error:'Choose a full-body photo and between 1 and 8 wardrobe items.'});
    }
    db = createClient(supabaseUrl, supabaseKey, {global:{headers:{Authorization:'Bearer '+token}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:{user},error:authError}=await db.auth.getUser(token);
    if (authError || !user) return res.status(401).json({error:'Your sign-in session has expired. Please sign in again.'});
    const {data:profile,error:profileError}=await db.from('stylist_profiles').select('id').eq('id',profileId).maybeSingle();
    if (profileError || !profile) return res.status(403).json({error:'Your profile could not be verified.'});
    if (!sourceImagePath.startsWith(profileId+'/')) return res.status(403).json({error:'Invalid photo location.'});
    const {data:items,error:itemError}=await db.from('wardrobe_items').select('id,name,category,subcategory,colour,image_path').eq('profile_id',profileId).in('id',outfitItemIds);
    if (itemError || !items || items.length !== outfitItemIds.length) return res.status(400).json({error:'One or more selected wardrobe items could not be found.'});
    if (items.some(item=>!item.image_path || !item.image_path.startsWith(profileId+'/'))) return res.status(400).json({error:'Every selected clothing item must have an uploaded photo.'});
    const {data:sourceBlob,error:sourceError}=await db.storage.from('try-on-results').download(sourceImagePath);
    if (sourceError || !sourceBlob) return res.status(400).json({error:'Could not read your uploaded photo. Please upload it again.'});
    const sourceBuffer=Buffer.from(await sourceBlob.arrayBuffer());
    const sourceType=sourceBlob.type || 'image/jpeg';
    const sourceExt=sourceType==='image/png'?'png':sourceType==='image/webp'?'webp':'jpg';
    const {data:record,error:recordError}=await db.from('virtual_try_ons').insert({profile_id:profileId,source_image_path:sourceImagePath,result_image_path:null,outfit_item_ids:outfitItemIds,status:'pending',model:imageModel,prompt_version:'aurelle-tryon-v1'}).select('id').single();
    if(recordError || !record) throw new Error('Could not create your try-on record: '+(recordError?.message||'unknown database error'));
    tryOnId=record.id;
    const form=new FormData();
    form.append('model',imageModel);
    form.append('quality','medium');
    form.append('size','1024x1536');
    form.append('n','1');
    form.append('output_format','jpeg');
    form.append('image[]',new Blob([sourceBuffer],{type:sourceType}),'your-photo.'+sourceExt);
    for (let i=0;i<items.length;i++) {
      const item=items[i];
      const {data:blob,error:downloadError}=await db.storage.from('wardrobe-photos').download(item.image_path);
      if (downloadError || !blob) throw new Error('Could not read the photo for '+item.name+'.');
      const buffer=Buffer.from(await blob.arrayBuffer());
      const type=blob.type || 'image/jpeg';
      const ext=type==='image/png'?'png':type==='image/webp'?'webp':'jpg';
      form.append('image[]',new Blob([buffer],{type}),item.name.replace(/[^a-z0-9_-]/gi,'_')+'.'+ext);
    }
    const itemBrief=items.map(i=>[i.name,i.category,i.subcategory,i.colour].filter(Boolean).join(' ')).join('; ');
    form.append('prompt', 'Create a photorealistic virtual clothing try-on edit. The FIRST image is the person and must remain the same person. Preserve their identity, facial structure, eyes, nose, lips, jawline, skin tone, hairstyle, natural skin texture, body proportions, pose and background as closely as possible. Change only the clothing to dress the person in the exact garments shown in the subsequent reference images. The selected wardrobe pieces are: '+itemBrief+'. Treat each subsequent image as a clothing reference, not as a person to copy. Reproduce the garment colours, pattern, cut, fabric and visible details faithfully. Fit the selected pieces naturally to the person. Do not add unrelated garments, accessories, logos or text. Keep the result realistic and full-body.');
    const aiResponse=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:form});
    const aiPayload=await aiResponse.json();
    if (!aiResponse.ok) throw new Error(aiPayload?.error?.message || 'OpenAI image generation failed ('+aiResponse.status+').');
    const b64=aiPayload?.data?.[0]?.b64_json;
    if (!b64) throw new Error('The image service returned no generated image.');
    const output=Buffer.from(b64,'base64');
    resultPath=profileId+'/result-'+tryOnId+'.jpg';
    const {error:storeError}=await db.storage.from('try-on-results').upload(resultPath,output,{contentType:'image/jpeg',upsert:false});
    if (storeError) throw new Error('Could not save the generated image: '+storeError.message);
    const {error:updateError}=await db.from('virtual_try_ons').update({result_image_path:resultPath,status:'completed'}).eq('id',tryOnId);
    if (updateError) throw new Error('Image generated but history could not be updated: '+updateError.message);
    const {data:signed,error:signedError}=await db.storage.from('try-on-results').createSignedUrl(resultPath,3600);
    if (signedError || !signed?.signedUrl) throw new Error('Image saved but preview link could not be created.');
    return res.json({id:tryOnId,imageUrl:signed.signedUrl});
  } catch (error) {
    if (db && tryOnId) await db.from('virtual_try_ons').update({status:'failed',error_message:String(error?.message||error).slice(0,500)}).eq('id',tryOnId);
    console.error('AURELLE try-on failed:',error);
    return res.status(500).json({error:error?.message || 'Virtual try-on failed. Please try again.'});
  }
});

app.use(express.static(path.join(__dirname,'dist')));
app.use((_req,res) => res.sendFile(path.join(__dirname,'dist','index.html')));
const port = process.env.PORT || 8080;
app.listen(port,'0.0.0.0',() => console.log('AI Stylist listening on',port));
