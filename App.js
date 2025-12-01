
import React, {useState, useEffect, useMemo} from "react";
import { SafeAreaView, View, Text, TextInput, Button, FlatList, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { v4 as uuidv4 } from 'uuid';

/*
Simple Debt Manager (Expo)
Features included in this template:
- Add debt records (name, amount, currency, date, notes, commission)
- List with search, sort by date, quick filters (Today)
- Export current list to CSV (openable in Excel)
- Daily report screen (totals)
- Data persisted in AsyncStorage

Notes:
- DOCX/PDF generation and advanced Excel formatting require backend or additional native libraries.
- Replace assets/icon.png with your real icon.
*/

const STORAGE_KEY = 'DEBTS_v1';

function formatDateIso(d){
  const dt = new Date(d);
  return dt.toISOString().split('T')[0];
}

export default function App(){
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [date, setDate] = useState(formatDateIso(new Date()));
  const [notes, setNotes] = useState('');
  const [commission, setCommission] = useState('');
  const [debts, setDebts] = useState([]);
  const [search, setSearch] = useState('');

  const [lang, setLang] = useState('ar'); // 'ar' or 'en'
  const t = (ar, en) => lang === 'ar' ? ar : en;

  const [sortDesc, setSortDesc] = useState(true);
  const [filterToday, setFilterToday] = useState(false);

  useEffect(()=>{
    load();
  },[]);

  useEffect(()=>{
    save();
  },[debts]);

  async function load(){
    try{
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if(raw) setDebts(JSON.parse(raw));
    }catch(e){
      console.warn(e);
    }
  }

  async function save(){
    try{
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(debts));
    }catch(e){
      console.warn(e);
    }
  }

  function addDebt(){
    if(!name.trim() || !amount) { Alert.alert('خطأ','الرجاء إدخال الاسم وt('المبلغ','Amount')'); return; }
    const amt = parseFloat(amount);
    const comm = commission ? parseFloat(commission) : 0;
    const item = {
      id: uuidv4(),
      person_name: name,
      amount: amt,
      currency,
      date,
      notes,
      commission: comm,
      created_at: new Date().toISOString(),
      paid: false,
      paid_amount: 0
    };
    setDebts([item, ...debts]);
    // reset
    setName(''); setAmount(''); setNotes(''); setCommission(''); setDate(formatDateIso(new Date()));
    Alert.alert('تم','تم t('حفظ القيد','Save')');
  }

  function toggleSort(){
    setSortDesc(!sortDesc);
  }

  const filtered = useMemo(()=>{
    let list = debts.slice();
    if(search.trim()){
      const s = search.toLowerCase();
      list = list.filter(it => it.person_name.toLowerCase().includes(s) || (it.notes||'').toLowerCase().includes(s));
    }
    if(filterToday){
      const today = formatDateIso(new Date());
      list = list.filter(it => it.date === today);
    }
    list.sort((a,b)=>{
      if(sortDesc) return new Date(b.date) - new Date(a.date);
      return new Date(a.date) - new Date(b.date);
    });
    return list;
  },[debts, search, sortDesc, filterToday]);

  async function exportCsv(){
    if(filtered.length === 0){ Alert.alert('لا يوجد بيانات للتصدير'); return; }
    const header = ['Person','Amount','Currency','Commission','Total','Date','Notes'];
    const rows = filtered.map(r => {
      const total = (Number(r.amount)+Number(r.commission||0)).toFixed(2);
      return [r.person_name, r.amount, r.currency, r.commission||0, total, r.date, (r.notes||'').replace(/\n/g,' ')];
    });
    const csv = [header, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\\n');
    const path = FileSystem.cacheDirectory + 'debts_export.csv';
    await FileSystem.writeAsStringAsync(path, csv, {encoding: FileSystem.EncodingType.UTF8});
    await Sharing.shareAsync(path, {mimeType: 'text/csv'});
  }

  function renderItem({item}){
    const total = Number(item.amount) + Number(item.commission||0);
    return (
      <View style={{padding:10,borderBottomWidth:1,borderColor:'#ddd'}}>
        <Text style={{fontWeight:'bold'}}>{item.person_name} — {item.currency} {item.amount}</Text>
        <Text>Commission: {item.commission || 0} — Total: {total.toFixed(2)}</Text>
        <Text>Date: {item.date}</Text>
        {item.notes ? <Text>Notes: {item.notes}</Text> : null}
      </View>
    );
  }

  // Daily report
  const report = useMemo(()=>{
    const byCurrency = {};
    filtered.forEach(r=>{
      const cur = r.currency||'--';
      const total = Number(r.amount) + Number(r.commission||0);
      byCurrency[cur] = byCurrency[cur] || {due:0, paid:0, commission:0};
      byCurrency[cur].due += total;
      byCurrency[cur].commission += Number(r.commission||0);
      if(r.paid) { byCurrency[cur].paid += Number(r.paid_amount||0); }
    });
    return byCurrency;
  },[filtered]);

  return (
    <SafeAreaView style={{flex:1, padding:12}}>
      <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
        <Text style={{fontSize:20, fontWeight:'bold', marginBottom:8}}>t('حوالاتي — إدارة الديون','Hawalaty — Debt Manager')</Text>

        <View style={{flexDirection:'row', alignItems:'center'}}>
          <Button title='AR' onPress={()=>setLang('ar')} />
          <Button title='EN' onPress={()=>setLang('en')} />
        </View>
      </View>

      <View style={{marginBottom:10}}>
        <Text>t('اسم الشخص','Person')</Text>
        <TextInput value={name} onChangeText={setName} placeholder="مثال: محمد" style={{borderWidth:1,padding:6,marginBottom:6}} />
        <Text>t('المبلغ','Amount')</Text>
        <TextInput keyboardType="numeric" value={amount} onChangeText={setAmount} placeholder="0.00" style={{borderWidth:1,padding:6,marginBottom:6}} />
        <Text>t('العملة','Currency')</Text>
        <TextInput value={currency} onChangeText={setCurrency} placeholder="USD" style={{borderWidth:1,padding:6,marginBottom:6}} />
        <Text>t('التاريخ (YYYY-MM-DD)','Date (YYYY-MM-DD)')</Text>
        <TextInput value={date} onChangeText={setDate} placeholder={formatDateIso(new Date())} style={{borderWidth:1,padding:6,marginBottom:6}} />
        <Text>t('مبلغ العمولة','Commission')</Text>
        <TextInput keyboardType="numeric" value={commission} onChangeText={setCommission} placeholder="0" style={{borderWidth:1,padding:6,marginBottom:6}} />
        <Text>t('ملاحظات (اختياري)','Notes (optional)')</Text>
        <TextInput value={notes} onChangeText={setNotes} placeholder="..." style={{borderWidth:1,padding:6,marginBottom:6}} multiline numberOfLines={2} />
        <Button title="t('حفظ القيد','Save')" onPress={addDebt} />
      </View>

      <View style={{flexDirection:'row', alignItems:'center', marginBottom:8}}>
        <TextInput value={search} onChangeText={setSearch} placeholder="t('بحث...','Search...')" style={{flex:1,borderWidth:1,padding:6, marginRight:8}} />
        <Button title={sortDesc ? "t('ترتيب: حديث أولاً','Sort: Newest')" : "t('ترتيب: قديم أولاً','Sort: Oldest')"} onPress={toggleSort} />
      </View>

      <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:8}}>
        <Button title={filterToday ? "t('إلغاء فلتر اليوم','Clear Today')" : "t('فلتر: اليوم','Filter: Today')"} onPress={()=>setFilterToday(!filterToday)} />
        <Button title="t('تصدير إلى Excel (CSV)','Export to Excel (CSV)')" onPress={exportCsv} />
      </View>

      <Text style={{fontWeight:'bold'}}>t('القيود (','Entries ('){filtered.length})</Text>
      <FlatList data={filtered} keyExtractor={i=>i.id} renderItem={renderItem} style={{flex:1, marginBottom:8}} />

      <View style={{padding:8,borderTopWidth:1,borderColor:'#ccc'}}>
        <Text style={{fontWeight:'bold'}}>ملخص حسب t('العملة','Currency') (عرض مُصفى):</Text>
        {Object.keys(report).length === 0 ? <Text>t('لا توجد بيانات','No data')</Text> : Object.entries(report).map(([cur,vals])=>(
          <Text key={cur}>{cur}: إجمالي مستحق {vals.due.toFixed(2)} — عمولات {vals.commission.toFixed(2)} — مدفوع {vals.paid.toFixed(2)}</Text>
        ))}
      </View>

    </SafeAreaView>
  );
}
