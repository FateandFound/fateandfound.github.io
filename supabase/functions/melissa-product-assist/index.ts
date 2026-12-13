import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"https://fateandfound.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed."},405);
 try{
  const auth=req.headers.get("Authorization")||"",client=createClient(Deno.env.get("SUPABASE_URL")||"",Deno.env.get("SUPABASE_ANON_KEY")||"",{global:{headers:{Authorization:auth}}});
  const {data:userData,error:userError}=await client.auth.getUser();
  if(userError||!userData.user)return reply({error:"Please sign in to the admin dashboard first."},401);
  const {data:admin,error:adminError}=await client.rpc("is_fate_found_admin");
  if(adminError||admin!==true)return reply({error:"This account is not authorised to use Melissa."},403);
  const key=Deno.env.get("OPENAI_API_KEY");if(!key)return reply({error:"Melissa's AI connection is not configured. Add OPENAI_API_KEY to Supabase Edge Function secrets, then try again."},503);
  const body=await req.json(),imageData=body?.imageData,action=body?.action;
  if(typeof imageData!=="string"||!/^data:image\/(png|jpeg|webp|avif);base64,/.test(imageData)||imageData.length>18_000_000)return reply({error:"Upload a supported image smaller than 12 MB."},400);
  if(action==="analyze"){
   const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-5.5",input:[{role:"user",content:[{type:"input_text",text:"You are Melissa, the Fate & Found clothing listing assistant. Inspect this clothing photo and return ONLY a JSON object with keys name, description, category, brand, size, condition, colour, material, fit, style, tags, search_keywords, seo_title, seo_description, needs_confirmation. Use short accurate values. Do not guess brand, size, fabric composition or condition if not visible: use an empty string for unknown facts and include uncertain field names in needs_confirmation. Describe only visible features. Choose category from Tops, Bottoms, Dresses, Knitwear, Outerwear, Shoes, Accessories, Bags. tags, search_keywords and needs_confirmation must be arrays of strings. Write a concise factual sales description."},{type:"input_image",image_url:imageData,detail:"high"}]}]})});
   const result=await response.json();if(!response.ok)return reply({error:result?.error?.message||"Product analysis failed."},502);
   const output=(result.output||[]).flatMap((item:any)=>item.content||[]).find((part:any)=>part.type==="output_text")?.text||result.output_text;
   if(!output)return reply({error:"Melissa could not read the product photo."},502);
   let product:any;try{product=JSON.parse(output);}catch{return reply({error:"Melissa returned unreadable product details. Try a clearer photo."},502);}
   product.tags=Array.isArray(product.tags)?product.tags.join(", "):"";product.search_keywords=Array.isArray(product.search_keywords)?product.search_keywords.join(", "):"";
   return reply({product,needs_confirmation:Array.isArray(product.needs_confirmation)?product.needs_confirmation:[]});
  }
  if(action==="make_photo"){
   const [meta,encoded]=imageData.split(","),mime=meta.match(/^data:(image\/[a-z0-9.+-]+);base64$/i)?.[1]||"image/jpeg",bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),ext=mime==="image/png"?"png":mime==="image/webp"?"webp":"jpg";
   const form=new FormData();form.append("model","gpt-image-2.5-sunburst");form.append("image[]",new Blob([bytes],{type:mime}),"product."+ext);form.append("prompt","Edit this exact clothing product photograph into a professional ecommerce ghost mannequin product photo. Preserve the garment itself with maximum fidelity: exact colour, pattern, fabric texture, seams, buttons, zips, neckline, sleeves, length, proportions and visible wear. Do not redesign, embellish, remove defects, add logos, or invent unseen garment details. Remove the original background and replace it with pure white (#FFFFFF). Make the clothing appear naturally supported by an invisible ghost mannequin, with realistic internal neck and shoulder shaping only where supported by the source photo. Keep the full garment visible, centred, straight and evenly lit. No mannequin, person, hanger, props, text, watermark, border or accessories. If reconstruction requires inventing important hidden details, preserve the visible presentation instead.");form.append("size","1024x1536");form.append("quality","high");form.append("output_format","png");
   const response=await fetch("https://api.openai.com/v1/images/edits",{method:"POST",headers:{"Authorization":"Bearer "+key},body:form}),result=await response.json();if(!response.ok)return reply({error:result?.error?.message||"Photo processing failed."},502);
   const image=result?.data?.[0]?.b64_json;if(!image)return reply({error:"The image editor returned no image."},502);return reply({image});
  }
  return reply({error:"Unknown Melissa action."},400);
 }catch(error){return reply({error:error instanceof Error?error.message:"Unexpected Melissa error."},500);}
});
