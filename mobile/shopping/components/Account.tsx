import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';

export default function Account() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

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

  if (userEmail) return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Your account</Text>
      <Text style={styles.copy}>Signed in as {userEmail}</Text>
      <TouchableOpacity style={styles.button} onPress={() => supabase.auth.signOut()}>
        <Text style={styles.buttonText}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Your account</Text>
      <Text style={styles.copy}>Sign in or create an account. You can still check out as a guest.</Text>
      <TextInput style={styles.input} placeholder="Full name (for new accounts)" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password (8 characters minimum)" value={password} onChangeText={setPassword} secureTextEntry />
      <TouchableOpacity style={styles.button} disabled={busy} onPress={signIn}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondary} disabled={busy} onPress={signUp}>
        <Text style={styles.secondaryText}>Create account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 22 },
  title: { color: '#442B35', fontSize: 28, fontWeight: '800', marginBottom: 12 },
  copy: { color: '#765B66', fontSize: 13, lineHeight: 20, marginBottom: 18 },
  input: { backgroundColor: '#fff', borderColor: '#F0E4E8', borderWidth: 1, borderRadius: 13, padding: 14, marginBottom: 11, color: '#442B35' },
  button: { backgroundColor: '#A64D70', borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '800' },
  secondary: { borderColor: '#D7B5C3', borderWidth: 1, borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 10 },
  secondaryText: { color: '#75465A', fontWeight: '700' },
});
