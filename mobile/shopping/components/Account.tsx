import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';

type Order={id:string;order_number:string;total:number;payment_status:string;order_status:string;fulfilment_method:string;created_at:string};
type Item={id:string;product_name:string;quantity:number;line_total:number};
const money=(n:number)=>new Intl.NumberFormat('en-NZ',{style:'currency',currency:'NZD'}).format(Number(n||0));
const label=(s:string)=>s.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());

export default function Account() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId,setUserId]=useState<string|null>(null);
  const [busy, setBusy] = useState(false);
  const [orders,setOrders]=useState<Order[]>([]);
  const [expanded,setExpanded]=useState<string|null>(null);
  const [items,setItems]=useState<Record<string,Item[]>>({});

  const loadOrders=useCallback(async(id:string)=>{
    const {data,error}=await supabase.from('orders').select('id,order_number,total,payment_status,order_status,fulfilment_method,created_at').eq('customer_user_id',id).order('created_at',{ascending:false}).limit(30);
    if(error){Alert.alert('Order history unavailable',error.message);return;}
    setOrders((data||[]) as Order[]);
  },[]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const user=data.user;
      setUserEmail(user?.email??null);setUserId(user?.id??null);
      if(user?.id)void loadOrders(user.id);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user=session?.user;
      setUserEmail(user?.email??null);setUserId(user?.id??null);
      setOrders([]);setItems({});setExpanded(null);
      if(user?.id)void loadOrders(user.id);
    });
    return () => listener.subscription.unsubscribe();
  }, [loadOrders]);

  async function signIn() {
    if (!email.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password.');
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) Alert.alert('Sign in failed', error.message);
  }

  async function signUp() {
    if (!name.trim() || !email.trim() || password.length < 8) {
      return Alert.alert('Check your details', 'Enter your name, a valid email and a password of at least 8 characters.');
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: name.trim() }, emailRedirectTo: 'fateandfound://auth/callback' },
    });
    setBusy(false);
    if (error) Alert.alert('Account could not be created', error.message);
    else if (!data.session) Alert.alert('Check your email', 'Use the confirmation link to finish creating your account.');
  }

  async function toggleOrder(order:Order){
    if(expanded===order.id){setExpanded(null);return;}
    setExpanded(order.id);
    if(items[order.id])return;
    setBusy(true);
    const {data,error}=await supabase.from('order_items').select('id,product_name,quantity,line_total').eq('order_id',order.id);
    setBusy(false);
    if(error)Alert.alert('Order items unavailable',error.message);
    else setItems(current=>({...current,[order.id]:(data||[]) as Item[]}));
  }

  if (userEmail) return (
    <ScrollView style={styles.wrap} contentContainerStyle={{paddingBottom:40}}>
      <Text style={styles.title}>Your account</Text>
      <Text style={styles.copy}>Signed in as {userEmail}</Text>
      <TouchableOpacity style={styles.button} onPress={() => supabase.auth.signOut()}>
        <Text style={styles.buttonText}>Sign out</Text>
      </TouchableOpacity>
      <Text style={styles.sectionTitle}>Your orders</Text>
      <Text style={styles.copy}>Orders placed while signed in appear here. Guest orders are not linked to an account.</Text>
      {orders.length===0?<Text style={styles.empty}>No account orders found yet.</Text>:orders.map(order=><View key={order.id} style={styles.order}>
        <TouchableOpacity onPress={()=>void toggleOrder(order)}>
          <View style={styles.orderTop}><Text style={styles.orderNumber}>{order.order_number}</Text><Text style={styles.amount}>{money(order.total)}</Text></View>
          <Text style={styles.meta}>{label(order.payment_status)} · {label(order.order_status)} · {label(order.fulfilment_method)}</Text>
          <Text style={styles.meta}>{new Date(order.created_at).toLocaleDateString('en-NZ')} · {expanded===order.id?'Hide items':'View items'}</Text>
        </TouchableOpacity>
        {expanded===order.id&&(busy?<ActivityIndicator color="#A64D70"/>:(items[order.id]||[]).map(item=><View key={item.id} style={styles.item}><Text style={styles.meta}>{item.product_name} × {item.quantity}</Text><Text style={styles.meta}>{money(item.line_total)}</Text></View>))}
      </View>)}
    </ScrollView>
  );

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={{paddingBottom:40}} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Your account</Text>
      <Text style={styles.copy}>Sign in or create an account. You can still check out as a guest.</Text>
      <TextInput accessibilityLabel="Full name" style={styles.input} placeholder="Full name (for new accounts)" value={name} onChangeText={setName} />
      <TextInput accessibilityLabel="Email address" style={styles.input} placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput accessibilityLabel="Password" style={styles.input} placeholder="Password (8 characters minimum)" value={password} onChangeText={setPassword} secureTextEntry />
      <TouchableOpacity style={styles.button} disabled={busy} onPress={signIn}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} disabled={busy} onPress={signUp}>
        <Text style={styles.secondaryText}>Create account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 22 },
  title: { color: '#442B35', fontSize: 28, fontWeight: '800', marginBottom: 12 },
  sectionTitle:{color:'#442B35',fontSize:19,fontWeight:'900',marginTop:24,marginBottom:8},
  copy: { color: '#765B66', fontSize: 13, lineHeight: 20, marginBottom: 14 },
  input: { backgroundColor: '#fff', borderColor: '#F0E4E8', borderWidth: 1, borderRadius: 13, padding: 14, marginBottom: 11, color: '#442B35' },
  button: { backgroundColor: '#A64D70', borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '800' },
  secondary: { borderColor: '#D7B5C3', borderWidth: 1, borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 10 },
  secondaryText: { color: '#75465A', fontWeight: '700' },
  empty:{color:'#765B66',fontSize:13,paddingVertical:14},
  order:{backgroundColor:'#fff',borderColor:'#F0E4E8',borderWidth:1,borderRadius:14,padding:14,marginBottom:10},
  orderTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  orderNumber:{fontSize:13,fontWeight:'900',color:'#442B35'},amount:{fontSize:13,fontWeight:'900',color:'#A64D70'},
  meta:{fontSize:11,color:'#765B66',marginTop:7},item:{flexDirection:'row',justifyContent:'space-between',paddingTop:8,marginTop:8,borderTopWidth:1,borderTopColor:'#F5EBEE'}
});