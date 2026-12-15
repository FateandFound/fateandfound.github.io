import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,ScrollView,StyleSheet,Text,TextInput,TouchableOpacity,View,Alert,RefreshControl} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {supabase} from './lib/supabase';

type Order={id:string;order_number:string;customer_name:string;total:number;payment_status:string;order_status:string;created_at:string;fulfilment_method:string};
type Metrics={products:number;orders:number;pending:number;paid:number};

export default function App(){
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[identity,setIdentity]=useState('');
 const [metrics,setMetrics]=useState<Metrics>({products:0,orders:0,pending:0,paid:0});
 const [recent,setRecent]=useState<Order[]>([]),[loadError,setLoadError]=useState('');
 const loadDashboard=useCallback(async()=>{
  setBusy(true);setLoadError('');
  const [products,orders,pending,paid,recentOrders]=await Promise.all([
   supabase.from('products').select('id',{count:'exact',head:true}).is('archived_at',null),
   supabase.from('orders').select('id',{count:'exact',head:true}),
   supabase.from('orders').select('id',{count:'exact',head:true}).eq('payment_status','pending'),
   supabase.from('orders').select('id',{count:'exact',head:true}).eq('payment_status','paid'),
   supabase.from('orders').select('id,order_number,customer_name,total,payment_status,order_status,created_at,fulfilment_method').order('created_at',{ascending:false}).limit(6)
  ]);
  const failed=[products,orders,pending,paid,recentOrders].find(r=>r.error);
  if(failed?.error)setLoadError('Some dashboard data could not load: '+failed.error.message);
  setMetrics({products:products.count||0,orders:orders.count||0,pending:pending.count||0,paid:paid.count||0});
  if(!recentOrders.error)setRecent((recentOrders.data||[]) as Order[]);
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
  else{setAllowed(false);setIdentity('');setRecent([]);setMetrics({products:0,orders:0,pending:0,paid:0});}
 }
 if(!ready)return <View style={s.center}><ActivityIndicator color="#A64D70"/></View>;
 if(!allowed)return <View style={s.page}><StatusBar style="dark"/><Text style={s.brand}>FATE & FOUND</Text><Text style={s.title}>Main Admin</Text><Text style={s.copy}>Private access for authorised team members.</Text><TextInput style={s.input} placeholder="Admin email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/><TextInput style={s.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry/><TouchableOpacity style={s.button} onPress={signIn} disabled={busy}><Text style={s.buttonText}>{busy?'Signing in…':'Sign in securely'}</Text></TouchableOpacity></View>;
 return <ScrollView style={s.page} contentContainerStyle={{paddingBottom:44}} refreshControl={<RefreshControl refreshing={busy} onRefresh={loadDashboard} tintColor="#A64D70"/>}>
  <StatusBar style="dark"/>
  <View style={s.top}><View><Text style={s.brand}>FATE & FOUND · ADMIN</Text><Text style={s.copy}>MOBILE OPERATIONS</Text></View><TouchableOpacity onPress={signOut}><Text style={s.signout}>Sign out</Text></TouchableOpacity></View>
  <Text style={s.title}>Operations overview</Text><Text style={s.copy}>Signed in as {identity}. Live figures from your existing store database.</Text>
  {!!loadError&&<Text style={s.warning}>{loadError}</Text>}
  <View style={s.metricGrid}>
   <View style={s.metricCard}><Text style={s.metricLabel}>ACTIVE PRODUCTS</Text><Text style={s.metricValue}>{metrics.products}</Text></View>
   <View style={s.metricCard}><Text style={s.metricLabel}>TOTAL ORDERS</Text><Text style={s.metricValue}>{metrics.orders}</Text></View>
   <View style={s.metricCard}><Text style={s.metricLabel}>AWAITING PAYMENT</Text><Text style={s.metricValue}>{metrics.pending}</Text></View>
   <View style={s.metricCard}><Text style={s.metricLabel}>PAID ORDERS</Text><Text style={s.metricValue}>{metrics.paid}</Text></View>
  </View>
  <View style={s.sectionHead}><Text style={s.sectionTitle}>Recent orders</Text><TouchableOpacity onPress={()=>void loadDashboard()}><Text style={s.refresh}>Refresh ↻</Text></TouchableOpacity></View>
  {recent.length===0?<View style={s.card}><Text style={s.copy}>No recent orders to display.</Text></View>:recent.map(order=><View key={order.id} style={s.orderCard}>
   <View style={s.orderTop}><Text style={s.orderNumber}>{order.order_number}</Text><Text style={s.amount}>NZ$ {Number(order.total||0).toFixed(2)}</Text></View>
   <Text style={s.customer}>{order.customer_name}</Text>
   <View style={s.orderMeta}><Text style={s.pill}>{order.payment_status.replace(/_/g,' ')}</Text><Text style={s.pill}>{order.order_status.replace(/_/g,' ')}</Text><Text style={s.metaText}>{order.fulfilment_method}</Text></View>
   <Text style={s.date}>{new Date(order.created_at).toLocaleString('en-NZ')}</Text>
  </View>)}
  <Text style={s.sectionTitle}>Workspaces</Text>
  {[
   ['Products & Inventory','Manage listings, photos, pricing and stock.'],
   ['Orders & Fulfilment','Review orders, payment status and dispatch.'],
   ['Shipping','Prepare parcels and track deliveries.'],
   ['Finance & Tax','Review payouts, refunds and financial records.'],
   ['Social Media Studio','Prepare and organise campaign content.'],
   ['Team & Administration','Manage team access and workspace settings.']
  ].map(([title,description])=><View key={title} style={s.moduleCard}><Text style={s.moduleTitle}>{title}</Text><Text style={s.copy}>{description}</Text><Text style={s.coming}>Full native controls are being added in stages.</Text></View>)}
 </ScrollView>;
}

const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#FBF6F7',padding:22,paddingTop:60},
 center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#FBF6F7'},
 brand:{fontSize:12,fontWeight:'900',letterSpacing:2.5,color:'#A64D70'},
 title:{fontSize:30,fontWeight:'800',color:'#442B35',marginTop:25,marginBottom:8},
 copy:{fontSize:13,color:'#765B66',lineHeight:20,marginBottom:12},
 input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#F0E4E8',borderRadius:14,padding:15,marginBottom:12},
 button:{backgroundColor:'#A64D70',padding:16,borderRadius:14,alignItems:'center'},
 buttonText:{color:'#fff',fontWeight:'800'},
 top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 signout:{color:'#A64D70',fontWeight:'800'},
 metricGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginVertical:12},
 metricCard:{width:'48%',flexGrow:1,backgroundColor:'#fff',padding:16,borderRadius:17,borderWidth:1,borderColor:'#F0E4E8'},
 metricLabel:{fontSize:9,fontWeight:'900',letterSpacing:1,color:'#987A86'},
 metricValue:{fontSize:28,fontWeight:'900',color:'#442B35',marginTop:7},
 sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:20,marginBottom:10},
 sectionTitle:{fontSize:19,fontWeight:'900',color:'#442B35',marginTop:18,marginBottom:10},
 refresh:{fontSize:12,fontWeight:'800',color:'#A64D70'},
 orderCard:{backgroundColor:'#fff',padding:16,borderRadius:16,marginBottom:10,borderWidth:1,borderColor:'#F0E4E8'},
 orderTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 orderNumber:{fontSize:14,fontWeight:'900',color:'#442B35'},
 amount:{fontSize:14,fontWeight:'900',color:'#A64D70'},
 customer:{fontSize:13,color:'#765B66',marginTop:6},
 orderMeta:{flexDirection:'row',flexWrap:'wrap',gap:6,marginTop:9,alignItems:'center'},
 pill:{fontSize:10,color:'#765B66',backgroundColor:'#F8EDF1',paddingVertical:5,paddingHorizontal:8,borderRadius:8,textTransform:'capitalize'},
 metaText:{fontSize:10,color:'#987A86',textTransform:'capitalize'},
 date:{fontSize:10,color:'#A28B94',marginTop:9},
 card:{backgroundColor:'#fff',padding:16,borderRadius:16,marginBottom:10,borderWidth:1,borderColor:'#F0E4E8'},
 moduleCard:{backgroundColor:'#fff',padding:16,borderRadius:16,marginBottom:10,borderWidth:1,borderColor:'#F0E4E8'},
 moduleTitle:{fontSize:16,fontWeight:'800',color:'#442B35',marginBottom:4},
 coming:{fontSize:10,color:'#A28B94',fontStyle:'italic'},
 warning:{color:'#8B4B5A',backgroundColor:'#F8E8EC',padding:12,borderRadius:12,marginVertical:8,fontSize:12}
});
