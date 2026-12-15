import React, { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Image,
  Linking,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from './lib/supabase';
import Account from './components/Account';
import Checkout from './components/Checkout';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  brand: string | null;
  size: string | null;
  condition: string | null;
  images: string[] | null;
};

type Tab = 'shop' | 'bag' | 'account' | 'checkout';

const money = (amount: number) =>
  new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD' }).format(amount);

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [bag, setBag] = useState<Product[]>([]);
  const [savedBagIds, setSavedBagIds] = useState<string[] | null>(null);
  const [bagHydrated, setBagHydrated] = useState(false);
  const [tab, setTab] = useState<Tab>('shop');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: queryError } = await supabase
      .from('products')
      .select('id,name,description,price,category,brand,size,condition,images')
      .eq('is_published', true)
      .eq('stock_status', 'available')
      .is('archived_at', null)
      .order('created_at', { ascending: false });

    if (queryError) setError(queryError.message);
    else setProducts((data ?? []) as Product[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void loadProducts();
    });
    return () => subscription.remove();
  }, [loadProducts]);

  useEffect(() => {
    const handleAuthUrl = async (url: string) => {
      try {
        const parsed = new URL(url);
        const code = parsed.searchParams.get('code');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) console.warn('Could not complete email verification:', error.message);
          return;
        }
        const params = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');
        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          if (error) console.warn('Could not restore the verified session:', error.message);
        }
      } catch (error) {
        console.warn('Invalid authentication callback URL:', error);
      }
    };
    Linking.getInitialURL().then((url) => { if (url) void handleAuthUrl(url); });
    const subscription = Linking.addEventListener('url', ({ url }) => { void handleAuthUrl(url); });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('fate-found-shopping-bag').then((saved) => {
      const ids = saved ? JSON.parse(saved) as string[] : [];
      setSavedBagIds(ids);
    }).catch(() => setSavedBagIds([]));
  }, []);

  useEffect(() => {
    if (!loading && !error && savedBagIds !== null) {
      setBag(products.filter(product => savedBagIds.includes(product.id)));
      setBagHydrated(true);
      setSavedBagIds(null);
    }
  }, [products, loading, error, savedBagIds]);

  useEffect(() => {
    if (bagHydrated) {
      AsyncStorage.setItem('fate-found-shopping-bag', JSON.stringify(bag.map(item => item.id))).catch(() => undefined);
    }
  }, [bag, bagHydrated]);

  useEffect(() => {
    if (!bagHydrated || loading || error) return;
    const availableIds = new Set(products.map(product => product.id));
    setBag(current => current.filter(item => availableIds.has(item.id)));
  }, [products, loading, error, bagHydrated]);

  const filtered = products.filter((product) =>
    [product.name, product.brand, product.category, product.size]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const addToBag = (product: Product) => {
    if (bag.some((item) => item.id === product.id)) return;
    setBag((current) => [...current, product]);
    setSelected(null);
    setTab('bag');
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => setSelected(item)} activeOpacity={0.88}>
      {item.images?.[0] ? (
        <Image source={{ uri: item.images[0] }} style={styles.productImage} />
      ) : (
        <View style={[styles.productImage, styles.imageFallback]}><Text style={styles.fallbackText}>F&F</Text></View>
      )}
      <View style={styles.productInfo}>
        <Text style={styles.brand}>{item.brand || 'FATE & FOUND'}</Text>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productPrice}>{money(Number(item.price || 0))}</Text>
        <Text style={styles.productMeta}>{[item.size, item.condition].filter(Boolean).join(' · ')}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content"  />
      <View style={styles.header}>
        <View>
          <Text style={styles.wordmark}>FATE & FOUND</Text>
          <Text style={styles.tagline}>Pre-loved. Re-loved. Re-found.</Text>
        </View>
        <TouchableOpacity style={styles.bagButton} onPress={() => { setSelected(null); setTab('bag'); }}>
          <Text style={styles.bagButtonText}>Bag {bag.length}</Text>
        </TouchableOpacity>
      </View>

      {selected ? (
        <View style={styles.detail}>
          {selected.images?.[0] ? <Image source={{ uri: selected.images[0] }} style={styles.detailImage} /> : null}
          <TouchableOpacity onPress={() => setSelected(null)}><Text style={styles.back}>‹  Back to shop</Text></TouchableOpacity>
          <Text style={styles.brand}>{selected.brand || 'FATE & FOUND'}</Text>
          <Text style={styles.detailTitle}>{selected.name}</Text>
          <Text style={styles.productPrice}>{money(Number(selected.price || 0))}</Text>
          <Text style={styles.productMeta}>{[selected.size, selected.condition, selected.category].filter(Boolean).join(' · ')}</Text>
          <Text style={styles.description}>{selected.description || 'A pre-loved find, ready for its next chapter.'}</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => addToBag(selected)}>
            <Text style={styles.primaryButtonText}>Add to bag</Text>
          </TouchableOpacity>
        </View>
      ) : tab === 'shop' ? (
        <>
          <View style={styles.hero}>
            <Text style={styles.heroEyebrow}>A SECOND LIFE IN STYLE</Text>
            <Text style={styles.heroTitle}>Find something{ '\n' }worth finding.</Text>
            <Text style={styles.heroCopy}>Thoughtfully re-loved pieces, ready for a new home.</Text>
          </View>
          <TextInput
            accessibilityLabel="Search products"
            placeholder="Search pieces, brands or sizes"
            placeholderTextColor="#987F88"
            value={search}
            onChangeText={setSearch}
            style={styles.search}
          />
          {loading ? <ActivityIndicator style={styles.loader} color="#A64D70" /> : error ? (
            <View style={styles.message}><Text style={styles.errorText}>Could not load the shop: {error}</Text><TouchableOpacity onPress={loadProducts}><Text style={styles.retry}>Try again</Text></TouchableOpacity></View>
          ) : (
            <FlatList
              data={filtered}
              renderItem={renderProduct}
              keyExtractor={(item) => item.id}
              numColumns={2}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.grid}
              ListEmptyComponent={<Text style={styles.empty}>No pieces found just yet.</Text>}
              showsVerticalScrollIndicator={false}
            />
          )}
        </>
      ) : tab === 'checkout' ? (
        <Checkout items={bag} onBack={() => setTab('bag')} onPaidRedirect={() => setTab('bag')} />
      ) : tab === 'bag' ? (
        <View style={styles.page}>
          <Text style={styles.pageTitle}>Your bag</Text>
          {bag.length === 0 ? <Text style={styles.empty}>Your bag is waiting for a good find.</Text> : (
            <>
              {bag.map((item) => (
                <View key={item.id} style={styles.bagRow}>
                  <Text style={styles.bagItem}>{item.name}</Text>
                  <Text style={styles.bagPrice}>{money(Number(item.price || 0))}</Text>
                  <TouchableOpacity onPress={() => setBag((current) => current.filter((p) => p.id !== item.id))}><Text style={styles.remove}>Remove</Text></TouchableOpacity>
                </View>
              ))}
              <Text style={styles.total}>Subtotal · {money(bag.reduce((sum, item) => sum + Number(item.price || 0), 0))}</Text>
              <TouchableOpacity style={styles.primaryButton} onPress={() => setTab('checkout')}><Text style={styles.primaryButtonText}>Continue to checkout</Text></TouchableOpacity>
            </>
          )}
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setTab('shop')}><Text style={styles.secondaryButtonText}>Continue shopping</Text></TouchableOpacity>
        </View>
      ) : (
        <Account />
      )}

      {!selected && tab !== 'checkout' && (
        <View style={styles.tabs}>
          {(['shop', 'bag', 'account'] as Tab[]).map((item) => (
            <TouchableOpacity key={item} style={styles.tab} onPress={() => setTab(item)}>
              <Text style={[styles.tabText, tab === item && styles.activeTab]}>{item === 'shop' ? 'Shop' : item === 'bag' ? `Bag (${bag.length})` : 'Account'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBF6F7' },
  header: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordmark: { color: '#442B35', fontSize: 17, fontWeight: '800', letterSpacing: 2.4 },
  tagline: { color: '#987F88', fontSize: 10, marginTop: 3, letterSpacing: 0.5 },
  bagButton: { backgroundColor: '#F0DDE5', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10 },
  bagButtonText: { color: '#75465A', fontWeight: '700', fontSize: 12 },
  hero: { marginHorizontal: 16, marginTop: 6, marginBottom: 14, padding: 22, borderRadius: 22, backgroundColor: '#F2E2E8' },
  heroEyebrow: { color: '#98617A', fontSize: 9, letterSpacing: 2, fontWeight: '800' },
  heroTitle: { color: '#442B35', fontSize: 29, lineHeight: 34, fontWeight: '700', marginTop: 10 },
  heroCopy: { color: '#765B66', fontSize: 12, lineHeight: 18, marginTop: 8, maxWidth: 240 },
  search: { marginHorizontal: 16, marginBottom: 12, paddingHorizontal: 16, height: 46, borderRadius: 14, backgroundColor: '#FFFFFF', color: '#442B35', borderWidth: 1, borderColor: '#F0E4E8' },
  loader: { marginTop: 36 },
  grid: { paddingHorizontal: 12, paddingBottom: 18 },
  row: { justifyContent: 'space-between' },
  productCard: { width: '48.5%', marginBottom: 14, backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden' },
  productImage: { width: '100%', height: 190, backgroundColor: '#F2E9EC' },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  fallbackText: { color: '#B98A9D', fontWeight: '800', letterSpacing: 3 },
  productInfo: { padding: 11 },
  brand: { color: '#A16B81', fontSize: 9, fontWeight: '800', letterSpacing: 1.3, textTransform: 'uppercase' },
  productName: { color: '#442B35', fontSize: 13, fontWeight: '600', marginTop: 5, minHeight: 34 },
  productPrice: { color: '#442B35', fontSize: 15, fontWeight: '800', marginTop: 7 },
  productMeta: { color: '#987F88', fontSize: 10, marginTop: 4 },
  empty: { color: '#987F88', textAlign: 'center', marginTop: 28, paddingHorizontal: 24, lineHeight: 20 },
  message: { padding: 24 },
  errorText: { color: '#9A344A', fontSize: 12 },
  retry: { color: '#A64D70', fontWeight: '700', marginTop: 12 },
  detail: { flex: 1, paddingHorizontal: 18 },
  detailImage: { width: '100%', height: 330, borderRadius: 20, backgroundColor: '#F2E9EC', marginBottom: 14 },
  back: { color: '#A64D70', fontWeight: '700', marginVertical: 10 },
  detailTitle: { color: '#442B35', fontSize: 25, fontWeight: '700', marginTop: 7 },
  description: { color: '#765B66', fontSize: 14, lineHeight: 21, marginTop: 18 },
  primaryButton: { backgroundColor: '#A64D70', borderRadius: 15, padding: 16, alignItems: 'center', marginTop: 24 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '800' },
  page: { flex: 1, padding: 22 },
  pageTitle: { color: '#442B35', fontSize: 28, fontWeight: '800', marginBottom: 18 },
  bagRow: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 10 },
  bagItem: { color: '#442B35', fontWeight: '700' },
  bagPrice: { color: '#765B66', marginTop: 4 },
  remove: { color: '#A64D70', marginTop: 8, fontSize: 12, fontWeight: '700' },
  total: { color: '#442B35', fontWeight: '800', fontSize: 17, marginTop: 18 },
  notice: { color: '#987F88', fontSize: 12, lineHeight: 18, marginTop: 12 },
  secondaryButton: { borderWidth: 1, borderColor: '#D7B5C3', borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 22 },
  secondaryButtonText: { color: '#75465A', fontWeight: '700' },
  tabs: { height: 58, flexDirection: 'row', backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F0E4E8', paddingBottom: 4 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { color: '#A38D96', fontSize: 12, fontWeight: '600' },
  activeTab: { color: '#A64D70', fontWeight: '800' },
});
