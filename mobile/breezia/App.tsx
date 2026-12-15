import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, Image, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { supabase } from './lib/supabase';

type Product = {
  id: string; name: string; description: string | null; price: number;
  category: string; brand: string | null; size: string | null; condition: string;
  images: string[]; weight_grams: number; stock_status: 'available' | 'reserved' | 'sold';
  stock_quantity: number; is_published: boolean; is_featured: boolean;
  tags: string[]; search_keywords: string[];
};
type Draft = {
  name: string; description: string; price: string; category: string; brand: string;
  size: string; condition: string; weight_grams: string;
  stock_status: Product['stock_status']; stock_quantity: string;
  is_published: boolean; is_featured: boolean; seo_title: string; seo_description: string;
  tags: string; search_keywords: string;
};
const categories = ['Tops','Bottoms','Dresses','Knitwear','Outerwear','Shoes','Accessories'];
const conditions = ['New','Excellent','Very Good','Good','Fair'];
const blankDraft: Draft = {
  name:'', description:'', price:'', category:'Tops', brand:'', size:'',
  condition:'Good', weight_grams:'500', stock_status:'available', stock_quantity:'1',
  is_published:false, is_featured:false, seo_title:'', seo_description:'',
  tags:'', search_keywords:''
};
const bucket = 'product-images';

function suggestListing(d: Draft) {
  const title = [d.brand.trim(), d.name.trim(), d.size.trim()].filter(Boolean).join(' ');
  const description = d.description.trim() || [d.name, d.category, d.condition + ' condition'].filter(Boolean).join(' · ');
  const tokens = [d.name,d.brand,d.category,d.size,d.condition].join(' ').toLowerCase()
    .split(/[^a-z0-9]+/).filter(x => x.length > 2);
  return {
    seo_title: d.seo_title.trim() || title.slice(0, 70),
    seo_description: d.seo_description.trim() || description.slice(0, 155),
    tags: d.tags.trim() ? d.tags.split(',').map(x=>x.trim()).filter(Boolean) : Array.from(new Set(tokens)).slice(0, 10),
    search_keywords: d.search_keywords.trim() ? d.search_keywords.split(',').map(x=>x.trim()).filter(Boolean) : Array.from(new Set(tokens)).slice(0, 15)
  };
}

export default function App() {
  const [ready,setReady] = useState(false);
  const [allowed,setAllowed] = useState(false);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [products,setProducts] = useState<Product[]>([]);
  const [query,setQuery] = useState('');
  const [showSold,setShowSold] = useState(false);
  const [editingId,setEditingId] = useState<string|null>(null);
  const [form,setForm] = useState<Draft>(blankDraft);
  const [images,setImages] = useState<string[]>([]);
  const [newPhotos,setNewPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [showEditor,setShowEditor] = useState(false);

  async function load() {
    const {data,error} = await supabase.from('products')
      .select('id,name,description,price,category,brand,size,condition,images,weight_grams,stock_status,stock_quantity,is_published,is_featured,tags,search_keywords')
      .order('created_at',{ascending:false}).limit(300);
    if(error) setMessage('Inventory could not load: '+error.message);
    else setProducts((data||[]) as Product[]);
  }

  useEffect(() => {
    let live = true;
    const check = async (session: any) => {
      if(!live) return;
      if(!session) { setAllowed(false); setReady(true); return; }
      const {data,error} = await supabase.rpc('is_fate_found_admin');
      if(!live) return;
      setAllowed(!error && data===true);
      setReady(true);
      if(!error && data===true) await load();
    };
    supabase.auth.getSession().then(({data})=>check(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session)=>setTimeout(()=>void check(session),0));
    return ()=>{live=false;subscription.unsubscribe();};
  },[]);

  async function signIn() {
    if(!email.trim()||!password) return Alert.alert('Missing details','Enter your admin email and password.');
    setBusy(true); setMessage('');
    const {error} = await supabase.auth.signInWithPassword({email:email.trim(),password});
    setBusy(false);
    if(error) setMessage('Sign in failed: '+error.message);
  }

  function startNew() {
    setEditingId(null); setForm(blankDraft); setImages([]); setNewPhotos([]);
    setMessage(''); setShowEditor(true);
  }

  function editProduct(p: Product) {
    setEditingId(p.id);
    setForm({
      name:p.name,description:p.description||'',price:String(p.price),category:p.category||'Tops',
      brand:p.brand||'',size:p.size||'',condition:p.condition||'Good',
      weight_grams:String(p.weight_grams||500),stock_status:p.stock_status||'available',
      stock_quantity:String(p.stock_quantity??1),is_published:!!p.is_published,
      is_featured:!!p.is_featured,seo_title:'',seo_description:'',
      tags:(p.tags||[]).join(', '),search_keywords:(p.search_keywords||[]).join(', ')
    });
    setImages(p.images||[]); setNewPhotos([]); setMessage(''); setShowEditor(true);
  }

  async function choosePhotos() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if(!permission.granted) return Alert.alert('Photo access needed','Allow Breezia to access your photo library to add product photos.');
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:['images'],allowsMultipleSelection:true,selectionLimit:12,quality:0.9,base64:true
    });
    if(result.canceled) return;
    const valid = result.assets.filter(asset => {
      const ext=(asset.fileName||asset.uri).toLowerCase().split('.').pop();
      const mime=(asset.mimeType||'').toLowerCase();
      const supported=['image/jpeg','image/png','image/webp','image/avif'].includes(mime) ||
        ['jpg','jpeg','png','webp','avif'].includes(ext||'');
      if(!supported) setMessage('One or more photos were skipped. Use JPG, PNG, WebP or AVIF.');
      if(asset.fileSize && asset.fileSize>10*1024*1024) { setMessage('Photos must be 10 MB or smaller. Oversized photos were skipped.'); return false; }
      return supported && !!asset.base64;
    });
    setNewPhotos(current=>[...current,...valid]);
  }

  function removeSavedImage(url:string) { setImages(current=>current.filter(x=>x!==url)); }
  function removeNewPhoto(uri:string) { setNewPhotos(current=>current.filter(x=>x.uri!==uri)); }

  async function saveProduct(publishOverride?: boolean) {
    if(!form.name.trim()) return setMessage('Enter a product name.');
    if(form.price==='' || !Number.isFinite(Number(form.price)) || Number(form.price)<0) return setMessage('Enter a valid price in NZD.');
    const shouldPublish = publishOverride ?? form.is_published;
    if(shouldPublish && (!form.description.trim()||!form.size.trim()||!form.brand.trim()||(!images.length&&!newPhotos.length))) {
      return setMessage('Before publishing, add a brand, description, size and at least one product photo.');
    }
    if(form.sale_price) return;
    setBusy(true); setMessage('');
    const uploadedPaths:string[]=[];
    try {
      const finalImages=[...images];
      for(const asset of newPhotos) {
        if(!asset.base64) throw new Error('A selected photo could not be read. Please select it again.');
        const ext=(asset.fileName||'product.jpg').toLowerCase().split('.').pop()||'jpg';
        const mime=(asset.mimeType|| (ext==='png'?'image/png':ext==='webp'?'image/webp':ext==='avif'?'image/avif':'image/jpeg')).toLowerCase();
        if(!['image/jpeg','image/png','image/webp','image/avif'].includes(mime)) throw new Error('Use JPG, PNG, WebP or AVIF product photos.');
        const safeName=(asset.fileName||'product-photo').toLowerCase().replace(/[^a-z0-9.-]+/g,'-');
        const path=Date.now()+'-'+Math.random().toString(36).slice(2,10)+'-'+safeName;
        const {error:uploadError}=await supabase.storage.from(bucket).upload(path,decode(asset.base64),{contentType:mime,cacheControl:'3600',upsert:false});
        if(uploadError) throw new Error('Photo upload failed: '+uploadError.message);
        uploadedPaths.push(path);
        finalImages.push(supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl);
      }
      const generated=suggestListing(form);
      const payload={
        name:form.name.trim(),description:form.description.trim()||null,price:Number(form.price),
        category:form.category,brand:form.brand.trim()||null,size:form.size.trim()||null,
        condition:form.condition,images:finalImages,
        weight_grams:Math.max(1,Math.min(20000,Math.round(Number(form.weight_grams)||500))),
        stock_status:form.stock_status,stock_quantity:Math.max(0,Math.floor(Number(form.stock_quantity)||0)),
        is_published:shouldPublish,is_featured:form.is_featured,
        seo_title:generated.seo_title||null,seo_description:generated.seo_description||null,
        tags:generated.tags,search_keywords:generated.search_keywords
      };
      // SKU is intentionally omitted: the existing database default generates it.
      // Barcode remains blank unless supplied through the main admin tools.
      const result=editingId
        ? await supabase.from('products').update(payload).eq('id',editingId)
        : await supabase.from('products').insert(payload);
      if(result.error) throw result.error;
      setMessage(shouldPublish?'Product saved and published.':editingId?'Product changes saved.':'Product saved as a draft.');
      setShowEditor(false);setEditingId(null);setForm(blankDraft);setImages([]);setNewPhotos([]);
      await load();
    } catch(error) {
      if(uploadedPaths.length) await supabase.storage.from(bucket).remove(uploadedPaths).catch(()=>({data:null,error:null}));
      const detail=error instanceof Error?error.message:String(error);
      setMessage('Could not save product: '+detail);
    } finally { setBusy(false); }
  }

  function deleteProduct(id:string,name:string) {
    Alert.alert('Delete product',`Delete "${name}" from the inventory? This cannot be undone.`,[
      {text:'Cancel',style:'cancel'},
      {text:'Delete',style:'destructive',onPress:async()=>{
        setBusy(true);const {error}=await supabase.from('products').delete().eq('id',id);
        setBusy(false);if(error)setMessage('Could not delete product: '+error.message);else{setMessage('Product deleted.');await load();}
      }}
    ]);
  }

  async function signOut() {
    setBusy(true);const {error}=await supabase.auth.signOut();setBusy(false);
    if(error)setMessage('Could not sign out: '+error.message);
    else {setAllowed(false);setProducts([]);setShowEditor(false);}
  }

  const shown=useMemo(()=>products.filter(p=>(showSold?p.stock_status==='sold':true) &&
    [p.name,p.brand,p.size,p.condition,p.category].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase())),[products,showSold,query]);

  if(!ready) return <View style={s.center}><ActivityIndicator color="#4C8BA5"/></View>;
  if(!allowed) return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==='ios'?'padding':undefined}>
    <StatusBar style="dark"/><View style={s.login}><Text style={s.brand}>BREEZIA</Text><Text style={s.title}>Product workspace</Text><Text style={s.copy}>Sign in with an authorised Fate & Found account.</Text>
    <TextInput style={s.input} placeholder="Admin email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
    <TextInput style={s.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry/>
    <TouchableOpacity style={s.button} onPress={signIn} disabled={busy}><Text style={s.buttonText}>{busy?'Signing in…':'Sign in'}</Text></TouchableOpacity>
    {!!message&&<Text style={s.message}>{message}</Text>}</View>
  </KeyboardAvoidingView>;

  if(showEditor) return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==='ios'?'padding':undefined}>
    <StatusBar style="dark"/><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.formPage}>
      <View style={s.top}><View><Text style={s.brand}>BREEZIA</Text><Text style={s.copy}>PRODUCT STUDIO</Text></View><TouchableOpacity onPress={()=>{setShowEditor(false);setMessage('');}}><Text style={s.signout}>Cancel</Text></TouchableOpacity></View>
      <Text style={s.title}>{editingId?'Edit product':'Add a product'}</Text>
      {!!message&&<Text style={s.message}>{message}</Text>}
      <Text style={s.label}>Product name</Text><TextInput style={s.input} placeholder="e.g. Linen blend blouse" value={form.name} onChangeText={v=>setForm(x=>({...x,name:v}))}/>
      <Text style={s.label}>Description</Text><TextInput style={[s.input,s.multiline]} multiline value={form.description} onChangeText={v=>setForm(x=>({...x,description:v}))} placeholder="Describe the piece, fit and details"/>
      <View style={s.row}><View style={s.half}><Text style={s.label}>Price (NZD)</Text><TextInput style={s.input} keyboardType="decimal-pad" value={form.price} onChangeText={v=>setForm(x=>({...x,price:v}))} placeholder="0.00"/></View><View style={s.half}><Text style={s.label}>Size</Text><TextInput style={s.input} value={form.size} onChangeText={v=>setForm(x=>({...x,size:v}))} placeholder="e.g. 10 / M"/></View></View>
      <Text style={s.label}>Category</Text><View style={s.chips}>{categories.map(v=><TouchableOpacity key={v} onPress={()=>setForm(x=>({...x,category:v}))} style={[s.chip,form.category===v&&s.chipActive]}><Text style={[s.chipText,form.category===v&&s.chipTextActive]}>{v}</Text></TouchableOpacity>)}</View>
      <Text style={s.label}>Brand</Text><TextInput style={s.input} value={form.brand} onChangeText={v=>setForm(x=>({...x,brand:v}))} placeholder="Brand name"/>
      <Text style={s.label}>Condition</Text><View style={s.chips}>{conditions.map(v=><TouchableOpacity key={v} onPress={()=>setForm(x=>({...x,condition:v}))} style={[s.chip,form.condition===v&&s.chipActive]}><Text style={[s.chipText,form.condition===v&&s.chipTextActive]}>{v}</Text></TouchableOpacity>)}</View>
      <View style={s.row}><View style={s.half}><Text style={s.label}>Shipping weight (g)</Text><TextInput style={s.input} keyboardType="number-pad" value={form.weight_grams} onChangeText={v=>setForm(x=>({...x,weight_grams:v}))}/></View><View style={s.half}><Text style={s.label}>Quantity</Text><TextInput style={s.input} keyboardType="number-pad" value={form.stock_quantity} onChangeText={v=>setForm(x=>({...x,stock_quantity:v}))}/></View></View>
      <Text style={s.label}>Stock status</Text><View style={s.chips}>{(['available','reserved','sold'] as const).map(v=><TouchableOpacity key={v} onPress={()=>setForm(x=>({...x,stock_status:v}))} style={[s.chip,form.stock_status===v&&s.chipActive]}><Text style={[s.chipText,form.stock_status===v&&s.chipTextActive]}>{v.toUpperCase()}</Text></TouchableOpacity>)}</View>
      <View style={s.photoHeader}><View><Text style={s.label}>Product photos</Text><Text style={s.hint}>JPG, PNG, WebP or AVIF · up to 10 MB each</Text></View><TouchableOpacity style={s.smallButton} onPress={choosePhotos}><Text style={s.smallButtonText}>＋ Add photos</Text></TouchableOpacity></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.photoStrip}>
        {images.map((uri,i)=><View key={uri} style={s.photoItem}><Image source={{uri}} style={s.photo}/><TouchableOpacity style={s.removePhoto} onPress={()=>removeSavedImage(uri)}><Text style={s.removeText}>×</Text></TouchableOpacity><Text style={s.photoCaption}>Saved {i+1}</Text></View>)}
        {newPhotos.map((asset,i)=><View key={asset.uri} style={s.photoItem}><Image source={{uri:asset.uri}} style={s.photo}/><TouchableOpacity style={s.removePhoto} onPress={()=>removeNewPhoto(asset.uri)}><Text style={s.removeText}>×</Text></TouchableOpacity><Text style={s.photoCaption}>New {i+1}</Text></View>)}
      </ScrollView>
      <View style={s.switchRow}><Text style={s.label}>Featured product</Text><Switch value={form.is_featured} onValueChange={v=>setForm(x=>({...x,is_featured:v}))} trackColor={{true:'#7EB5C8'}}/></View>
      <View style={s.switchRow}><View style={{flex:1}}><Text style={s.label}>Publish on the website</Text><Text style={s.hint}>Published listings are visible to customers.</Text></View><Switch value={form.is_published} onValueChange={v=>setForm(x=>({...x,is_published:v}))} trackColor={{true:'#7EB5C8'}}/></View>
      <View style={s.buttons}><TouchableOpacity style={[s.button,s.secondary]} onPress={()=>saveProduct(false)} disabled={busy}><Text style={s.secondaryText}>{busy?'Saving…':'Save draft'}</Text></TouchableOpacity><TouchableOpacity style={s.button} onPress={()=>saveProduct(true)} disabled={busy}><Text style={s.buttonText}>{busy?'Saving…':'Save & publish'}</Text></TouchableOpacity></View>
    </ScrollView>
  </KeyboardAvoidingView>;

  return <View style={s.page}><StatusBar style="dark"/>
    <View style={s.top}><View><Text style={s.brand}>BREEZIA</Text><Text style={s.copy}>PRODUCT UPLOAD & INVENTORY</Text></View><TouchableOpacity onPress={signOut}><Text style={s.signout}>Sign out</Text></TouchableOpacity></View>
    <Text style={s.title}>Your inventory</Text><View style={s.metrics}><Text style={s.metric}>{products.length} products</Text><Text style={s.metric}>{products.filter(p=>p.stock_status==='available').length} available</Text><Text style={s.metric}>{products.filter(p=>p.stock_status==='sold').length} sold</Text></View>
    <TextInput style={s.input} placeholder="Search name, brand, size or category" value={query} onChangeText={setQuery}/>
    <View style={s.inventoryActions}><TouchableOpacity style={s.button} onPress={startNew}><Text style={s.buttonText}>＋ Add a product</Text></TouchableOpacity><TouchableOpacity style={[s.smallButton,showSold&&s.chipActive]} onPress={()=>setShowSold(v=>!v)}><Text style={s.smallButtonText}>{showSold?'All products':'Sold products'}</Text></TouchableOpacity></View>
    <FlatList data={shown} keyExtractor={p=>p.id} onRefresh={load} refreshing={busy} contentContainerStyle={s.inventoryList} ListEmptyComponent={<Text style={s.copy}>No products found.</Text>} renderItem={({item})=><View style={s.card}>
      {item.images?.[0]?<Image source={{uri:item.images[0]}} style={s.image}/>:<View style={[s.image,s.placeholder]}><Text style={s.brand}>BREEZIA</Text></View>}
      <View style={s.details}><Text style={s.cardTitle}>{item.name}</Text><Text style={s.copy}>{[item.brand,item.size,item.condition].filter(Boolean).join(' · ')}</Text><Text style={s.price}>NZ$ {Number(item.price||0).toFixed(2)}</Text><Text style={s.hint}>{item.stock_status.toUpperCase()} · {item.is_published?'Published':'Draft'} · {item.images?.length||0} photos</Text>
      <View style={s.cardActions}><TouchableOpacity onPress={()=>editProduct(item)}><Text style={s.actionText}>Edit</Text></TouchableOpacity><TouchableOpacity onPress={()=>deleteProduct(item.id,item.name)}><Text style={s.deleteText}>Delete</Text></TouchableOpacity></View></View>
    </View>}/>
    {!!message&&!showEditor&&<Text style={s.message}>{message}</Text>}
  </View>;
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:'#F3F8FA',padding:20,paddingTop:58},
  center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F3F8FA'},
  login:{flex:1,justifyContent:'center'},
  formPage:{paddingBottom:50},
  top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  brand:{fontSize:12,fontWeight:'900',letterSpacing:2.5,color:'#4C8BA5'},
  title:{fontSize:29,fontWeight:'800',color:'#263F4A',marginTop:20,marginBottom:8},
  copy:{fontSize:12,color:'#66818C',lineHeight:18,marginBottom:10},
  hint:{fontSize:11,color:'#78909A',lineHeight:16},
  label:{fontSize:13,fontWeight:'800',color:'#385765',marginBottom:7,marginTop:10},
  input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#DCEAF0',borderRadius:14,padding:14,marginBottom:8,color:'#263F4A'},
  multiline:{minHeight:92,textAlignVertical:'top'},
  button:{backgroundColor:'#4C8BA5',padding:15,borderRadius:14,alignItems:'center',justifyContent:'center',marginBottom:8},
  buttonText:{color:'#fff',fontWeight:'800'},
  secondary:{backgroundColor:'#fff',borderWidth:1,borderColor:'#B8D3DE'},
  secondaryText:{color:'#4C8BA5',fontWeight:'800'},
  signout:{color:'#4C8BA5',fontWeight:'800'},
  message:{color:'#9A4E5E',backgroundColor:'#FBECEF',padding:12,borderRadius:12,marginVertical:10,fontSize:12},
  row:{flexDirection:'row',gap:10},
  half:{flex:1},
  chips:{flexDirection:'row',flexWrap:'wrap',gap:7,marginBottom:6},
  chip:{paddingVertical:9,paddingHorizontal:12,borderRadius:18,backgroundColor:'#E6F0F4'},
  chipActive:{backgroundColor:'#4C8BA5'},
  chipText:{fontSize:11,fontWeight:'700',color:'#547481'},
  chipTextActive:{color:'#fff'},
  photoHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10},
  smallButton:{paddingVertical:10,paddingHorizontal:13,borderRadius:12,backgroundColor:'#DCEBF0'},
  smallButtonText:{fontSize:12,fontWeight:'800',color:'#3F7184'},
  photoStrip:{marginVertical:10},
  photoItem:{marginRight:10,width:100},
  photo:{width:100,height:125,borderRadius:12,backgroundColor:'#E5EFF3'},
  removePhoto:{position:'absolute',right:5,top:5,width:25,height:25,borderRadius:13,backgroundColor:'#263F4A',alignItems:'center',justifyContent:'center'},
  removeText:{color:'#fff',fontSize:20,lineHeight:22},
  photoCaption:{fontSize:10,color:'#66818C',marginTop:4},
  switchRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingVertical:7},
  buttons:{gap:8,marginTop:18},
  metrics:{flexDirection:'row',gap:7,marginBottom:12},
  metric:{backgroundColor:'#E6F0F4',borderRadius:10,padding:9,fontSize:10,fontWeight:'800',color:'#4C7180'},
  inventoryActions:{flexDirection:'row',gap:8,alignItems:'center'},
  inventoryList:{paddingVertical:12,paddingBottom:35},
  card:{backgroundColor:'#fff',borderRadius:18,padding:12,marginBottom:12,flexDirection:'row',gap:12,borderWidth:1,borderColor:'#E0EDF1'},
  image:{width:110,height:135,borderRadius:12,backgroundColor:'#E7F0F4'},
  placeholder:{alignItems:'center',justifyContent:'center'},
  details:{flex:1,justifyContent:'center',minWidth:0},
  cardTitle:{fontSize:16,fontWeight:'800',color:'#263F4A',marginBottom:3},
  price:{fontWeight:'900',color:'#263F4A',marginVertical:5},
  cardActions:{flexDirection:'row',gap:20,marginTop:8},
  actionText:{color:'#4C8BA5',fontWeight:'900'},
  deleteText:{color:'#B05263',fontWeight:'800'}
});
