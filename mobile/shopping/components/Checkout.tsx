import React, { useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../lib/supabase';

type Product = { id: string; name: string; price: number };
type Props = { items: Product[]; onBack: () => void; onPaidRedirect: () => void };

export default function Checkout({ items, onBack, onPaidRedirect }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fulfilment, setFulfilment] = useState<'pickup' | 'shipping'>('pickup');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [suburb, setSuburb] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [note, setNote] = useState('');
  const [rural, setRural] = useState(false);
  const [busy, setBusy] = useState(false);

  async function startCheckout() {
    if (items.length === 0) return Alert.alert('Your bag is empty');
    if (!name.trim() || !email.trim()) return Alert.alert('Your details are needed', 'Enter your full name and email address.');
    if (fulfilment === 'shipping' && (!address1.trim() || !suburb.trim() || !city.trim() || !postcode.trim())) {
      return Alert.alert('Delivery address incomplete', 'Enter your street address, suburb, town/city and postcode.');
    }
    setBusy(true);
    const { data: { session } } = await supabase.auth.getSession();
    const { data, error } = await supabase.functions.invoke('create-order', {
      body: {
        customer_name: name.trim(),
        customer_email: email.trim(),
        customer_phone: phone.trim() || null,
        fulfilment_method: fulfilment,
        shipping_address: fulfilment === 'shipping' ? {
          address_line1: address1.trim(),
          address_line_2: address2.trim() || null,
          suburb: suburb.trim(),
          city: city.trim(),
          postcode: postcode.trim(),
          country: 'New Zealand',
        } : null,
        customer_note: note.trim() || null,
        shipping_rural: rural,
        items: items.map((item) => ({ product_id: item.id, quantity: 1 })),
      },
      headers: session?.access_token ? { Authorization: 'Bearer ' + session.access_token } : undefined,
    });
    setBusy(false);
    if (error || !data?.order?.order_number || typeof data?.checkout_url !== 'string' || !data.checkout_url.startsWith('https://checkout.stripe.com/')) {
      Alert.alert('Checkout could not start', data?.error || error?.message || 'Stripe did not return a valid secure checkout link. Please try again.');
      return;
    }
    onPaidRedirect();
    const supported = await Linking.canOpenURL(data.checkout_url);
    if (supported) await Linking.openURL(data.checkout_url);
    else Alert.alert('Checkout link', data.checkout_url);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>‹ Back to bag</Text></TouchableOpacity>
      <Text style={styles.title}>Checkout</Text>
      <Text style={styles.copy}>Secure payment is completed on Fate & Found's live Stripe checkout. You can continue as a guest.</Text>
      <TextInput style={styles.input} placeholder="Full name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Text style={styles.label}>Fulfilment</Text>
      <View style={styles.choiceRow}>
        <TouchableOpacity style={[styles.choice, fulfilment === 'shipping' && styles.selected]} onPress={() => setFulfilment('shipping')}><Text style={styles.choiceText}>Delivery</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.choice, fulfilment === 'pickup' && styles.selected]} onPress={() => setFulfilment('pickup')}><Text style={styles.choiceText}>Pickup</Text></TouchableOpacity>
      </View>
      {fulfilment === 'shipping' && <>
        <TextInput style={styles.input} placeholder="Street address" value={address1} onChangeText={setAddress1} />
        <TextInput style={styles.input} placeholder="Apartment / unit (optional)" value={address2} onChangeText={setAddress2} />
        <TextInput style={styles.input} placeholder="Suburb" value={suburb} onChangeText={setSuburb} />
        <TextInput style={styles.input} placeholder="Town / city" value={city} onChangeText={setCity} />
        <TextInput style={styles.input} placeholder="Postcode" value={postcode} onChangeText={setPostcode} keyboardType="number-pad" />
        <TouchableOpacity style={styles.rural} onPress={() => setRural(!rural)}><Text style={styles.choiceText}>{rural ? '☑' : '☐'}  Rural delivery address</Text></TouchableOpacity>
      </>}
      <TextInput style={[styles.input, styles.note]} placeholder="Order note (optional)" value={note} onChangeText={setNote} multiline />
      <Text style={styles.total}>Items: {items.length}</Text>
      <TouchableOpacity style={styles.button} disabled={busy} onPress={startCheckout}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Continue to secure payment</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: 22, paddingBottom: 40 },
  back: { color: '#A64D70', fontWeight: '700', marginBottom: 12 },
  title: { color: '#442B35', fontSize: 28, fontWeight: '800', marginBottom: 10 },
  copy: { color: '#765B66', fontSize: 13, lineHeight: 20, marginBottom: 18 },
  input: { backgroundColor: '#fff', borderColor: '#F0E4E8', borderWidth: 1, borderRadius: 13, padding: 14, marginBottom: 11, color: '#442B35' },
  label: { color: '#765B66', fontWeight: '800', marginBottom: 8 },
  choiceRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  choice: { flex: 1, padding: 14, borderRadius: 13, borderWidth: 1, borderColor: '#D7B5C3', alignItems: 'center' },
  selected: { backgroundColor: '#F2E2E8', borderColor: '#A64D70' },
  choiceText: { color: '#75465A', fontWeight: '700' },
  rural: { padding: 10, marginBottom: 12 },
  note: { minHeight: 80, textAlignVertical: 'top' },
  total: { color: '#442B35', fontWeight: '800', marginVertical: 12 },
  button: { backgroundColor: '#A64D70', borderRadius: 14, padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '800' },
});
