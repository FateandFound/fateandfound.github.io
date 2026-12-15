import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL||'https://wuywaesjrzdxjycrejqk.supabase.co';
const key=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(!key) console.warn('Set EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the app environment.');
export const supabase=createClient(url,key||'missing-publishable-key',{auth:{storage:AsyncStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false}});
