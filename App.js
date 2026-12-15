import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, useTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

const temaAnahtari = 'karanlikTema';
const kayitAnahtari = 'kaydedilenElementler';
const Yigin = createNativeStackNavigator();
const Sekmeler = createBottomTabNavigator();
const veriAdresi =
  'https://raw.githubusercontent.com/Bowserinator/Periodic-Table-JSON/master/PeriodicTableJSON.json';

const elementAdlari = {
  H: 'Hidrojen',
  He: 'Helyum',
  C: 'Karbon',
  N: 'Azot',
  O: 'Oksijen',
  F: 'Flor',
  Ne: 'Neon',
  P: 'Fosfor',
  S: 'Kükürt',
  Cl: 'Klor',
  Ar: 'Argon',
  Se: 'Selenyum',
  Br: 'Brom',
  Kr: 'Kripton',
  I: 'İyot',
  Xe: 'Ksenon',
  Rn: 'Radon',
  Og: 'Oganesson',
};

const kategoriler = {
  'diatomic nonmetal': { ad: 'İki atomlu ametal', renk: '#DCEFEB' },
  'polyatomic nonmetal': { ad: 'Çok atomlu ametal', renk: '#FCEAD4' },
  'noble gas': { ad: 'Soy gaz', renk: '#DDE8F7' },
  'unknown, predicted to be noble gas': { ad: 'Tahmini soy gaz', renk: '#EAE2F5' },
};

const fizikselHaller = {
  Solid: 'Katı',
  Liquid: 'Sıvı',
  Gas: 'Gaz',
};

const kesifAdlari = {
  'Ancient Egypt': 'Antik Mısır',
  'Ancient china': 'Antik Çin',
  'Joint Institute for Nuclear Research': 'Birleşik Nükleer Araştırma Enstitüsü',
};

export default function Uygulama() {
  const [karanlikTema, setKaranlikTema] = useState(null);
  const [kayitlar, setKayitlar] = useState(null);
  const [kayitDurumu, setKayitDurumu] = useState('hazir');

  useEffect(() => {
    let etkin = true;

    AsyncStorage.getItem(temaAnahtari)
      .catch(() => null)
      .then((deger) => {
        if (etkin) setKaranlikTema(deger === 'true');
      });

    AsyncStorage.getItem(kayitAnahtari)
      .then((deger) => JSON.parse(deger ?? '[]'))
      .catch(() => [])
      .then((liste) => {
        if (etkin) setKayitlar(Array.isArray(liste) ? liste : []);
      });

    return () => {
      etkin = false;
    };
  }, []);

  function temayiDegistir(deger) {
    setKaranlikTema(deger);
    AsyncStorage.setItem(temaAnahtari, String(deger)).catch(() => {
      console.warn('Tema seçimi kaydedilemedi.');
    });
  }

  async function kaydiDegistir(element) {
    if (!kayitlar || kayitDurumu === 'yaziliyor') return;

    const kayitli = kayitlar.some((kayit) => kayit.number === element.number);
    const yeniKayitlar = kayitli
      ? kayitlar.filter((kayit) => kayit.number !== element.number)
      : [...kayitlar, element];

    setKayitDurumu('yaziliyor');
    try {
      await AsyncStorage.setItem(kayitAnahtari, JSON.stringify(yeniKayitlar));
      setKayitlar(yeniKayitlar);
      setKayitDurumu('hazir');
    } catch {
      setKayitDurumu('hata');
    }
  }

  return (
    <NavigationContainer theme={karanlikTema ? DarkTheme : DefaultTheme}>
      <StatusBar style={karanlikTema ? 'light' : 'dark'} />
      <Yigin.Navigator screenOptions={{ headerBackTitle: 'Geri' }}>
        <Yigin.Screen name="Ana" options={{ headerShown: false, title: 'Liste' }}>
          {() => (
            <AnaSekmeler
              karanlikTema={karanlikTema}
              temayiDegistir={temayiDegistir}
              kayitlar={kayitlar}
            />
          )}
        </Yigin.Screen>
        <Yigin.Screen name="Detay" options={{ title: 'Element detayı' }}>
          {({ route }) => (
            <ElementDetayi
              element={route.params.element}
              kayitli={kayitlar?.some((kayit) => kayit.number === route.params.element.number)}
              kayitYapilabilir={kayitlar !== null && kayitDurumu !== 'yaziliyor'}
              kayitHatasi={kayitDurumu === 'hata'}
              kaydiDegistir={kaydiDegistir}
            />
          )}
        </Yigin.Screen>
      </Yigin.Navigator>
    </NavigationContainer>
  );
}

function AnaSekmeler({ karanlikTema, temayiDegistir, kayitlar }) {
  return (
    <Sekmeler.Navigator screenOptions={{ headerShown: false }}>
      <Sekmeler.Screen
        name="Liste"
        options={{
          tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>☰</Text>,
        }}
      >
        {({ navigation }) => (
          <ElementListesi
            navigation={navigation}
            karanlikTema={karanlikTema}
            temayiDegistir={temayiDegistir}
          />
        )}
      </Sekmeler.Screen>
      <Sekmeler.Screen
        name="Kaydedilenler"
        options={{
          tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>☆</Text>,
        }}
      >
        {({ navigation }) => <Kaydedilenler navigation={navigation} kayitlar={kayitlar} />}
      </Sekmeler.Screen>
    </Sekmeler.Navigator>
  );
}

function aramaMetni(metin) {
  return metin.replace(/[İIı]/g, 'i').toLowerCase();
}

function ElementListesi({ navigation, karanlikTema, temayiDegistir }) {
  const [elementler, setElementler] = useState([]);
  const [listeMesaji, setListeMesaji] = useState('Elementler yükleniyor…');
  const [arama, setArama] = useState('');

  useEffect(() => {
    const istek = new AbortController();

    fetch(veriAdresi, { signal: istek.signal })
      .then((yanit) => {
        if (!yanit.ok) throw new Error('Elementler alınamadı.');
        return yanit.json();
      })
      .then(({ elements }) => {
        const secilenler = elements.filter(({ category }) =>
          category?.includes('nonmetal') || category?.includes('noble gas')
        );
        if (istek.signal.aborted) return;
        setElementler(secilenler);
        setListeMesaji('Element bulunamadı.');
      })
      .catch(() => {
        if (!istek.signal.aborted) setListeMesaji('Elementler yüklenemedi.');
      });

    return () => istek.abort();
  }, []);

  const aranan = aramaMetni(arama.trim());
  const gorunenElementler = aranan
    ? elementler.filter(({ name, symbol, number }) => {
        const ad = elementAdlari[symbol] ?? name;
        return (
          aramaMetni(ad).includes(aranan) ||
          aramaMetni(name).includes(aranan) ||
          aramaMetni(symbol).includes(aranan) ||
          String(number) === aranan
        );
      })
    : elementler;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[stiller.ekran, karanlikTema && stiller.karanlikEkran]}
    >
      <View style={stiller.simge} accessible={false} aria-hidden>
        <Text style={stiller.sembol}>H</Text>
      </View>
      <Text
        accessibilityRole="header"
        style={[stiller.baslik, karanlikTema && stiller.acikYazi]}
      >
        Periyodik Tablo
      </Text>
      <Text style={[stiller.altBaslik, karanlikTema && stiller.acikYazi]}>
        Ametaller ve soy gazlar
      </Text>
      <View style={stiller.temaSatiri}>
        <Text style={[stiller.temaYazisi, karanlikTema && stiller.acikYazi]}>
          Karanlık tema
        </Text>
        <Switch
          accessibilityLabel="Karanlık tema"
          value={karanlikTema === true}
          disabled={karanlikTema === null}
          onValueChange={temayiDegistir}
        />
      </View>
      <TextInput
        style={[stiller.genisAlan, stiller.arama, karanlikTema && stiller.acikYazi]}
        accessibilityLabel="Element ara"
        placeholder="Ad, sembol veya atom numarası"
        placeholderTextColor={karanlikTema ? '#BACBD8' : '#4A6173'}
        autoCapitalize="none"
        autoCorrect={false}
        value={arama}
        onChangeText={setArama}
      />
      <FlatList
        style={[stiller.genisAlan, stiller.liste]}
        data={gorunenElementler}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(element) => String(element.number)}
        ListEmptyComponent={
          <Text style={[stiller.satir, karanlikTema && stiller.acikYazi]}>
            {elementler.length ? 'Sonuç bulunamadı.' : listeMesaji}
          </Text>
        }
        renderItem={({ item }) => <ElementSatiri element={item} navigation={navigation} />}
      />
    </SafeAreaView>
  );
}

function ElementSatiri({ element, navigation }) {
  const { dark } = useTheme();
  const kategori = kategoriler[element.category];
  const ad = elementAdlari[element.symbol] ?? element.name;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => navigation.navigate('Detay', { element })}
      style={stiller.elementSatiri}
    >
      <View style={stiller.adAlani}>
        <Text style={[stiller.elementAdi, dark && stiller.acikYazi]}>
          {element.number} · {element.symbol} · {ad}
        </Text>
        {ad !== element.name && (
          <Text style={[stiller.kaynakAdi, dark && stiller.acikYazi]}>{element.name}</Text>
        )}
      </View>
      {kategori && (
        <Text style={[stiller.etiket, { backgroundColor: kategori.renk }]}>
          {kategori.ad}
        </Text>
      )}
    </Pressable>
  );
}

function Kaydedilenler({ navigation, kayitlar }) {
  const { dark } = useTheme();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[stiller.ekran, dark && stiller.karanlikEkran]}>
      <Text accessibilityRole="header" style={[stiller.baslik, dark && stiller.acikYazi]}>
        Kaydedilenler
      </Text>
      <FlatList
        style={[stiller.genisAlan, stiller.liste]}
        data={kayitlar ?? []}
        keyExtractor={(element) => String(element.number)}
        renderItem={({ item }) => <ElementSatiri element={item} navigation={navigation} />}
        ListEmptyComponent={
          <Text style={[stiller.altBaslik, dark && stiller.acikYazi]}>
            {kayitlar ? 'Henüz kaydedilen element yok.' : 'Kayıtlar yükleniyor…'}
          </Text>
        }
      />
    </SafeAreaView>
  );
}

function ElementDetayi({ element, kayitli, kayitYapilabilir, kayitHatasi, kaydiDegistir }) {
  const { dark } = useTheme();
  const {
    name,
    symbol,
    number,
    atomic_mass,
    category,
    phase,
    electron_configuration_semantic: elektronDizilimi,
    discovered_by: kesifBilgisi,
    summary: ozet,
  } = element;
  const kutle = Number.isFinite(atomic_mass)
    ? atomic_mass.toFixed(2).replace('.', ',') + ' u'
    : 'Bilinmiyor';
  const kesfeden = kesifBilgisi?.trim();
  const tur = kategoriler[category];

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[stiller.ekran, dark && stiller.karanlikEkran]}>
      <ScrollView style={stiller.genisAlan} contentContainerStyle={stiller.detay}>
        <Text accessibilityRole="header" style={[stiller.baslik, dark && stiller.acikYazi]}>
          {elementAdlari[symbol] ?? name} ({symbol})
        </Text>
        <Text style={[stiller.satir, dark && stiller.acikYazi]}>Atom numarası: {number}</Text>
        <Text style={[stiller.satir, dark && stiller.acikYazi]}>Atom kütlesi: {kutle}</Text>
        <Text style={[stiller.etiket, { backgroundColor: tur?.renk ?? '#DDE8F7' }]}>
          Kategori: {tur?.ad ?? 'Bilinmiyor'}
        </Text>
        <Text style={[stiller.satir, dark && stiller.acikYazi]}>
          Fiziksel hâli: {fizikselHaller[phase] ?? 'Bilinmiyor'}
        </Text>
        <Text style={[stiller.satir, dark && stiller.acikYazi]}>
          Elektron dizilimi: {elektronDizilimi?.trim() || 'Bilinmiyor'}
        </Text>
        <Text style={[stiller.satir, dark && stiller.acikYazi]}>
          Keşfeden: {kesifAdlari[kesfeden] ?? (kesfeden || 'Bilinmiyor')}
        </Text>
        <Text accessibilityRole="header" style={[stiller.ozetBasligi, dark && stiller.acikYazi]}>
          Özet
        </Text>
        <Text style={[stiller.ozet, dark && stiller.acikYazi]}>
          {ozet?.trim() || 'Özet bulunamadı.'}
        </Text>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        disabled={!kayitYapilabilir}
        onPress={() => kaydiDegistir(element)}
        style={[stiller.kayitDugmesi, !kayitYapilabilir && { opacity: 0.6 }]}
      >
        <Text style={stiller.acikYazi}>
          {kayitli ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
        </Text>
      </Pressable>
      {kayitHatasi && (
        <Text style={[stiller.satir, dark && stiller.acikYazi]}>
          Kayıt değiştirilemedi. Tekrar deneyin.
        </Text>
      )}
    </SafeAreaView>
  );
}

const stiller = StyleSheet.create({
  ekran: {
    flex: 1,
    padding: 24,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
  },
  karanlikEkran: {
    backgroundColor: '#142A3C',
  },
  simge: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#214C6B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  sembol: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '700',
  },
  baslik: {
    color: '#142A3C',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  altBaslik: {
    marginTop: 6,
    color: '#4A6173',
    fontSize: 17,
    textAlign: 'center',
  },
  temaSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
  },
  temaYazisi: {
    color: '#142A3C',
    fontSize: 16,
  },
  genisAlan: {
    width: '100%',
    maxWidth: 480,
  },
  arama: {
    marginTop: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#8293A1',
    borderRadius: 8,
    color: '#142A3C',
    fontSize: 16,
  },
  liste: {
    flex: 1,
    marginTop: 8,
  },
  detay: {
    alignItems: 'center',
  },
  ozetBasligi: {
    marginVertical: 8,
    fontSize: 18,
    fontWeight: '600',
    color: '#142A3C',
  },
  ozet: {
    fontSize: 16,
    lineHeight: 24,
    color: '#142A3C',
  },
  kayitDugmesi: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#214C6B',
  },
  elementSatiri: {
    minHeight: 52,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 8,
  },
  adAlani: {
    paddingVertical: 6,
  },
  elementAdi: {
    fontSize: 16,
    color: '#142A3C',
  },
  kaynakAdi: {
    fontSize: 13,
    color: '#4A6173',
  },
  etiket: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    color: '#142A3C',
    fontSize: 12,
  },
  satir: {
    paddingVertical: 8,
    color: '#142A3C',
    fontSize: 16,
  },
  acikYazi: {
    color: '#F5F7FA',
  },
});
