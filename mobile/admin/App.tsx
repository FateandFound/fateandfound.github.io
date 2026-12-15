import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {ActivityIndicator,ScrollView,StyleSheet,Text,TextInput,TouchableOpacity,View,Alert,RefreshControl} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {supabase} from './lib/supabase';

type Order={id:string;order_number:string;customer_name:string;customer_email:string;customer_phone:string|null;total:number;subtotal:number;shipping_cost:number;payment_status:string;order_status:string;created_at:string;fulfilment_method:string;shipping_address:any;customer_note:string|null;shipping_carrier:string|null;tracking_number:string|null;tracking_url:string|null;dispatched_at:string|null};
type OrderItem={id:string;product_name:string;product_sku:string|null;quantity:number;unit_price:number;line_total:number;weight_grams:number};
type Metrics={products:number;orders:number;pending:number;paid:number};
type Screen='overview'|'orders'|'detail';
const money=(value:number)=>new Intl.NumberFormat('en-NZ',{style:'currency',currency:'NZD'}).format(Number(value||0));
const readable=(value:string)=>value.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());

export default function App(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[identity,setIdentity]=useState('');
 const [metrics,setMetrics]=useState<Metrics>({products:0,orders:0,pending:0,paid:0});
 const [orders,setOrders]=useState<Order[]>([]),[loadError,setLoadError]=useState('');
 const [screen,setScreen]=useState<Screen>('overview'),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[selected,setSelected]=useState<Order|null>(null),[items,setItems]=useState<OrderItem[]>([]);\n const [carrier,setCarrier]=useState(''),[tracking,setTracking]=useState(''),[trackingUrl,setTrackingUrl]=useState('');
 const loadDashboard=useCallback(async()=>{
  setBusy(true);setLoadError('');
  const [products,total,pending,paid,allOrders]=await Promise.all([
   supabase.from('products').select('id',{count:'exact',head:true}).is('archived_at',null),
   supabase.from('orders').select('id',{count:'exact',head:true}),
   supabase.from('orders').select('id',{count:'exact',head:true}).eq('payment_status','pending'),
   supabase.from('orders').select('id',{count:'exact',head:true}).eq('payment_status','paid'),
   supabase.from('orders').select('id,order_number,customer_name,customer_email,customer_phone,total,subtotal,shipping_cost,payment_status,order_status,created_at,fulfilment_method,shipping_address,customer_note,shipping_carrier,tracking_number,tracking_url,dispatched_at').order('created_at',{ascending:false}).limit(100)
  ]);
  const failed=[products,total,pending,paid,allOrders].find(r=>r.error);
  if(failed?.error)setLoadError('Dashboard data could not fully load: '+failed.error.message);
  setMetrics({products:products.count||0,orders:total.count||0,pending:pending.count||0,paid:paid.count||0});
  if(!allOrders.error)setOrders((allOrders.data||[]) as Order[]);
  setBusy(false);
 },[]);
 useEffect(()=>{
  let live=true;
  const check=async(session:any)=>{
   if(!live)return;
   if(!session){setAllowed(false);setIdentity('');setReady(true);return;}
   const {data,error}=await supabase.rpc('is_fate_found_admin');
   if(!live)return;
   const permitted=!error&&data===true;
   setAllowed(permitted);setIdentity(session.user?.email||'');setReady(true);
   if(permitted)void loadDashboard();
  };
  supabase.auth.getSession().then(({data})=>check(data.session));
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setTimeout(()=>void check(s),0));
  return()=>{live=false;subscription.unsubscribe();};
 },[loadDashboard]);
 async function signIn(){
  if(!email.trim()||!password)return Alert.alert('Missing details','Enter your admin email and password.');
  setBusy(true);const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});setBusy(false);
  if(error)Alert.alert('Sign in failed',error.message);
 }
 async function signOut(){
  setBusy(true);const {error}=await supabase.auth.signOut();setBusy(false);
  if(error)Alert.alert('Sign out failed',error.message);
  else{setAllowed(false);setIdentity('');setOrders([]);setMetrics({products:0,orders:0,pending:0,paid:0});setScreen('overview');}
 }
 async function openOrder(order:Order){
  setSelected(order);setCarrier(order.shipping_carrier||'');setTracking(order.tracking_number||'');setTrackingUrl(order.tracking_url||'');setItems([]);setScreen('detail');setBusy(true);
  const {data,error}=await supabase.from('order_items').select('id,product_name,product_sku,quantity,unit_price,line_total,weight_grams').eq('order_id',order.id).order('created_at',{ascending:true});
  if(error)Alert.alert('Order items unavailable',error.message);else setItems((data||[]) as OrderItem[]);
  setBusy(false);
 }
 async function updateOrder(patch:Partial<Order>,success:string){
  if(!selected)return;
  setBusy(true);
  const {data,error}=await supabase.from('orders').update(patch).eq('id',selected.id).select('id').maybeSingle();
  setBusy(false);
  if(error||!data){Alert.alert('Order was not updated',error?.message||'No order was changed. Check your admin permissions.');return;}
  const next={...selected,...patch} as Order;
  setSelected(next);setOrders(current=>current.map(o=>o.id===next.id?next:o));
  Alert.alert('Saved',success);
 }
 async function saveShipping(){
  if(selected?.fulfilment_method!=='shipping')return;
  if(trackingUrl.trim()&&!/^https:\/\//i.test(trackingUrl.trim()))return Alert.alert('Invalid tracking link','Enter a secure link beginning with https://.');
  await updateOrder({shipping_carrier:carrier.trim()||null,tracking_number:tracking.trim()||null,tracking_url:trackingUrl.trim()||null},'Shipping and tracking details saved.');
 }
 async function setOrderStatus(status:string){
  if(!selected)return;
  if(selected.payment_status!=='paid')return Alert.alert('Payment not confirmed','Order status cannot be advanced until payment is confirmed.');
  if(status==='dispatched'&&selected.fulfilment_method!=='shipping')return Alert.alert('Not a delivery order','Collection orders cannot be marked as dispatched.');
  if(status==='ready_for_collection'&&selected.fulfilment_method!=='pickup')return Alert.alert('Not a collection order','Only pickup orders can be marked ready for collection.');
  Alert.alert('Confirm order update',`Change ${selected.order_number} to ${readable(status)}?`,[{text:'Cancel',style:'cancel'},{text:'Confirm',onPress:()=>void updateOrder({order_status:status,dispatched_at:status==='dispatched'?new Date().toISOString():selected.dispatched_at},'Order status updated.')}]);
 }
 const visibleOrders=useMemo(()=>orders.filter(o=>{
  const matchesFilter=filter==='all'||(filter==='paid'?o.payment_status==='paid':filter==='to-fulfil'?o.payment_status==='paid'&&['processing','ready_for_collection'].includes(o.order_status):o.payment_status===filter);
  const term=query.trim().toLowerCase();
  const matchesSearch=!term||[o.order_number,o.customer_name,o.customer_email,o.customer_phone||''].join(' ').toLowerCase().includes(term);
  return matchesFilter&&matchesSearch;
 }),[orders,filter,query]);
 const address=selected?.shipping_address;
 if(!ready)return <View style={s.center}><ActivityIndicator color="#A64D70"/></View>;
 if(!allowed)return <View style={s.page}><StatusBar style="dark"/><Text style={s.brand}>FATE & FOUND</Text><Text style={s.title}>Main Admin</Text><Text style={s.copy}>Private access for authorised team members.</Text><TextInput style={s.input} placeholder="Admin email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/><TextInput style={s.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry/><TouchableOpacity style={s.button} onPress={signIn} disabled={busy}><Text style={s.buttonText}>{busy?'Signing in…':'Sign in securely'}</Text></TouchableOpacity></View>;
 return <View style={s.page}>
  <StatusBar style="dark"/>
  <View style={s.top}><View><Text style={s.brand}>FATE & FOUND · ADMIN</Text><Text style={s.copy}>MOBILE OPERATIONS</Text></View><TouchableOpacity onPress={signOut}><Text style={s.signout}>Sign out</Text></TouchableOpacity></View>
  <View style={s.nav}><TouchableOpacity onPress={()=>setScreen('overview')} style={[s.navItem,screen==='overview'&&s.navActive]}><Text style={[s.navText,screen==='overview'&&s.navTextActive]}>Overview</Text></TouchableOpacity><TouchableOpacity onPress={()=>setScreen('orders')} style={[s.navItem,screen!=='overview'&&s.navActive]}><Text style={[s.navText,screen!=='overview'&&s.navTextActive]}>Orders ({orders.length})</Text></TouchableOpacity></View>
  {screen==='overview'?<ScrollView contentContainerStyle={{paddingBottom:36}} refreshControl={<RefreshControl refreshing={busy} onRefresh={loadDashboard} tintColor="#A64D70"/>}>
   <Text style={s.title}>Operations overview</Text><Text style={s.copy}>Signed in as {identity}. Live figures from your store.</Text>
   {!!loadError&&<Text style={s.warning}>{loadError}</Text>}
   <View style={s.metricGrid}>
    <View style={s.metricCard}><Text style={s.metricLabel}>ACTIVE PRODUCTS</Text><Text style={s.metricValue}>{metrics.products}</Text></View>
    <View style={s.metricCard}><Text style={s.metricLabel}>TOTAL ORDERS</Text><Text style={s.metricValue}>{metrics.orders}</Text></View>
    <View style={s.metricCard}><Text style={s.metricLabel}>AWAITING PAYMENT</Text><Text style={s.metricValue}>{metrics.pending}</Text></View>
    <View style={s.metricCard}><Text style={s.metricLabel}>PAID ORDERS</Text><Text style={s.metricValue}>{metrics.paid}</Text></View>
   </View>
   <View style={s.sectionHead}><Text style={s.sectionTitle}>Recent orders</Text><TouchableOpacity onPress={()=>setScreen('orders')}><Text style={s.refresh}>View all →</Text></TouchableOpacity></View>
   {orders.slice(0,5).map(order=><TouchableOpacity key={order.id} style={s.orderCard} onPress={()=>void openOrder(order)}>
    <View style={s.orderTop}><Text style={s.orderNumber}>{order.order_number}</Text><Text style={s.amount}>{money(order.total)}</Text></View><Text style={s.customer}>{order.customer_name}</Text><Text style={s.date}>{readable(order.payment_status)} · {readable(order.order_status)}</Text>
   </TouchableOpacity>)}
   <Text style={s.sectionTitle}>Other workspaces</Text>
   {['Products & Inventory · Open Breezia for full product editing','Shipping · Review tracking details inside each order','Finance & Tax · Payment and refund review','Social Media Studio · Prepare campaign content','Team & Administration · Native controls to follow'].map(v=><View key={v} style={s.moduleCard}><Text style={s.moduleTitle}>{v}</Text></View>)}
  </ScrollView>:screen==='orders'?<View style={{flex:1}}>
   <Text style={s.title}>Orders & fulfilment</Text><Text style={s.copy}>Latest 100 orders. Select an order to inspect its items and delivery details.</Text>
   <TextInput style={s.input} placeholder="Search order, customer or email" value={query} onChangeText={setQuery} autoCapitalize="none"/>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filters}>{[['all','All'],['to-fulfil','To fulfil'],['paid','Paid'],['pending','Pending'],['refunded','Refunded'],['failed','Failed']].map(([key,label])=><TouchableOpacity key={key} onPress={()=>setFilter(key)} style={[s.filterChip,filter===key&&s.filterActive]}><Text style={[s.filterText,filter===key&&s.filterTextActive]}>{label}</Text></TouchableOpacity>)}</ScrollView>
   <ScrollView contentContainerStyle={{paddingBottom:35}} refreshControl={<RefreshControl refreshing={busy} onRefresh={loadDashboard} tintColor="#A64D70"/>}>
    {visibleOrders.map(order=><TouchableOpacity key={order.id} style={s.orderCard} onPress={()=>void openOrder(order)}>
     <View style={s.orderTop}><Text style={s.orderNumber}>{order.order_number}</Text><Text style={s.amount}>{money(order.total)}</Text></View><Text style={s.customer}>{order.customer_name} · {order.customer_email}</Text><View style={s.orderMeta}><Text style={s.pill}>{readable(order.payment_status)}</Text><Text style={s.pill}>{readable(order.order_status)}</Text><Text style={s.metaText}>{readable(order.fulfilment_method)}</Text></View><Text style={s.date}>{new Date(order.created_at).toLocaleString('en-NZ')}</Text>
    </TouchableOpacity>)}
    {visibleOrders.length===0&&<Text style={s.copy}>No matching orders.</Text>}
   </ScrollView>
  </View>:<ScrollView contentContainerStyle={{paddingBottom:45}}>
   <TouchableOpacity onPress={()=>setScreen('orders')}><Text style={s.refresh}>‹ Back to orders</Text></TouchableOpacity>
   <Text style={s.title}>{selected?.order_number||'Order details'}</Text>
   {selected&&<>
    <View style={s.detailCard}><Text style={s.sectionTitle}>Order summary</Text><Text style={s.detailStrong}>{selected.customer_name}</Text><Text style={s.detailText}>{selected.customer_email}</Text>{!!selected.customer_phone&&<Text style={s.detailText}>{selected.customer_phone}</Text>}<Text style={s.detailText}>Placed {new Date(selected.created_at).toLocaleString('en-NZ')}</Text><View style={s.orderMeta}><Text style={s.pill}>{readable(selected.payment_status)}</Text><Text style={s.pill}>{readable(selected.order_status)}</Text></View><Text style={s.detailText}>Fulfilment: {readable(selected.fulfilment_method)}</Text>{!!selected.customer_note&&<Text style={s.detailText}>Customer note: {selected.customer_note}</Text>}</View>\n    <View style={s.detailCard}><Text style={s.sectionTitle}>Fulfilment status</Text><Text style={s.detailText}>Payment status is managed by Stripe and is not editable here.</Text>{selected.payment_status==='paid'?<>{(selected.fulfilment_method==='shipping'?[['processing','Processing'],['dispatched','Mark dispatched'],['completed','Completed']]:[['processing','Processing'],['ready_for_collection','Ready for collection'],['completed','Collected / completed']]).map(([value,label])=><TouchableOpacity key={value} style={[s.statusButton,selected.order_status===value&&s.statusSelected]} disabled={busy||selected.order_status===value} onPress={()=>void setOrderStatus(value)}><Text style={[s.statusText,selected.order_status===value&&s.statusTextSelected]}>{label}</Text></TouchableOpacity>)}</>:<Text style={s.warning}>Status changes are locked until Stripe confirms payment.</Text>}</View>
    <View style={s.detailCard}><Text style={s.sectionTitle}>Items</Text>{busy?<ActivityIndicator color="#A64D70"/>:items.length?items.map(item=><View key={item.id} style={s.itemRow}><View style={{flex:1}}><Text style={s.detailStrong}>{item.product_name}</Text><Text style={s.detailText}>{item.product_sku||'No SKU'} · Qty {item.quantity} · {item.weight_grams} g</Text></View><Text style={s.amount}>{money(item.line_total)}</Text></View>):<Text style={s.detailText}>No item details returned.</Text>}</View>
    <View style={s.detailCard}><Text style={s.sectionTitle}>Payment & totals</Text><View style={s.totalRow}><Text style={s.detailText}>Subtotal</Text><Text style={s.detailStrong}>{money(selected.subtotal)}</Text></View><View style={s.totalRow}><Text style={s.detailText}>Shipping</Text><Text style={s.detailStrong}>{money(selected.shipping_cost)}</Text></View><View style={s.totalRow}><Text style={s.detailStrong}>Total (NZD)</Text><Text style={s.amount}>{money(selected.total)}</Text></View></View>
    {selected.fulfilment_method==='shipping'&&<View style={s.detailCard}><Text style={s.sectionTitle}>Delivery</Text><Text style={s.detailText}>{address?JSON.stringify(address,null,2):'No shipping address recorded.'}</Text>{!!selected.shipping_carrier&&<Text style={s.detailText}>Carrier: {selected.shipping_carrier}</Text>}{!!selected.tracking_number&&<Text style={s.detailText}>Tracking: {selected.tracking_number}</Text>}{!!selected.tracking_url&&<Text style={s.detailText}>Tracking link: {selected.tracking_url}</Text>}{!!selected.dispatched_at&&<Text style={s.detailText}>Dispatched: {new Date(selected.dispatched_at).toLocaleString('en-NZ')}</Text>}<Text style={s.fieldLabel}>Carrier</Text><TextInput style={s.input} value={carrier} onChangeText={setCarrier} placeholder="Courier / carrier" maxLength={100}/><Text style={s.fieldLabel}>Tracking number</Text><TextInput style={s.input} value={tracking} onChangeText={setTracking} placeholder="Tracking number" maxLength={120}/><Text style={s.fieldLabel}>Tracking URL (https)</Text><TextInput style={s.input} value={trackingUrl} onChangeText={setTrackingUrl} placeholder="https://…" autoCapitalize="none" maxLength={500}/><TouchableOpacity style={s.button} disabled={busy} onPress={()=>void saveShipping()}><Text style={s.buttonText}>{busy?'Saving…':'Save delivery details'}</Text></TouchableOpacity></View>}
   </>}
  </ScrollView>}
 </View>;
}

const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#FBF6F7',padding:20,paddingTop:58},center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#FBF6F7'},
 brand:{fontSize:12,fontWeight:'900',letterSpacing:2.5,color:'#A64D70'},title:{fontSize:29,fontWeight:'800',color:'#442B35',marginTop:20,marginBottom:7},copy:{fontSize:12,color:'#765B66',lineHeight:19,marginBottom:10},
 input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#F0E4E8',borderRadius:14,padding:14,marginBottom:10,color:'#442B35'},button:{backgroundColor:'#A64D70',padding:16,borderRadius:14,alignItems:'center'},buttonText:{color:'#fff',fontWeight:'800'},
 top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12},signout:{color:'#A64D70',fontWeight:'800'},nav:{flexDirection:'row',backgroundColor:'#F3E8EC',padding:4,borderRadius:13,marginBottom:8},navItem:{flex:1,padding:11,alignItems:'center',borderRadius:10},navActive:{backgroundColor:'#fff'},navText:{fontSize:12,fontWeight:'700',color:'#987A86'},navTextActive:{color:'#A64D70'},
 metricGrid:{flexDirection:'row',flexWrap:'wrap',gap:9,marginVertical:12},metricCard:{width:'47%',flexGrow:1,backgroundColor:'#fff',padding:15,borderRadius:16,borderWidth:1,borderColor:'#F0E4E8'},metricLabel:{fontSize:9,fontWeight:'900',letterSpacing:1,color:'#987A86'},metricValue:{fontSize:27,fontWeight:'900',color:'#442B35',marginTop:7},
 sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:17,marginBottom:8},sectionTitle:{fontSize:17,fontWeight:'900',color:'#442B35',marginBottom:9},refresh:{fontSize:12,fontWeight:'800',color:'#A64D70'},
 orderCard:{backgroundColor:'#fff',padding:15,borderRadius:15,marginBottom:9,borderWidth:1,borderColor:'#F0E4E8'},orderTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},orderNumber:{fontSize:14,fontWeight:'900',color:'#442B35'},amount:{fontSize:13,fontWeight:'900',color:'#A64D70'},customer:{fontSize:12,color:'#765B66',marginTop:6},orderMeta:{flexDirection:'row',flexWrap:'wrap',gap:6,marginTop:8,alignItems:'center'},pill:{fontSize:10,color:'#765B66',backgroundColor:'#F8EDF1',paddingVertical:5,paddingHorizontal:8,borderRadius:8},metaText:{fontSize:10,color:'#987A86'},date:{fontSize:10,color:'#A28B94',marginTop:8},
 moduleCard:{backgroundColor:'#fff',padding:14,borderRadius:14,marginBottom:8,borderWidth:1,borderColor:'#F0E4E8'},moduleTitle:{fontSize:12,fontWeight:'700',color:'#765B66'},warning:{color:'#8B4B5A',backgroundColor:'#F8E8EC',padding:12,borderRadius:12,marginVertical:8,fontSize:12},
 filters:{flexGrow:0,marginBottom:10},filterChip:{paddingHorizontal:12,paddingVertical:9,borderRadius:18,backgroundColor:'#F3E8EC',marginRight:7},filterActive:{backgroundColor:'#A64D70'},filterText:{fontSize:11,fontWeight:'700',color:'#765B66'},filterTextActive:{color:'#fff'},
 detailCard:{backgroundColor:'#fff',padding:15,borderRadius:15,marginTop:10,borderWidth:1,borderColor:'#F0E4E8'},fieldLabel:{fontSize:11,fontWeight:'800',color:'#765B66',marginTop:7,marginBottom:5},statusButton:{padding:12,borderWidth:1,borderColor:'#E8D6DE',borderRadius:11,marginTop:8,backgroundColor:'#fff'},statusSelected:{backgroundColor:'#F8EDF1',borderColor:'#A64D70'},statusText:{fontSize:12,fontWeight:'700',color:'#765B66'},statusTextSelected:{color:'#A64D70'},detailStrong:{fontSize:13,fontWeight:'800',color:'#442B35',marginBottom:4},detailText:{fontSize:12,color:'#765B66',lineHeight:19,marginBottom:4},itemRow:{flexDirection:'row',alignItems:'center',paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#F5EBEE'},totalRow:{flexDirection:'row',justifyContent:'space-between',paddingVertical:6}
});