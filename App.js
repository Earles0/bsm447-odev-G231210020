import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, useTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

const temaAnahtari = 'karanlikTema';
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

  useEffect(() => {
    let etkin = true;

    AsyncStorage.getItem(temaAnahtari)
      .catch(() => null)
      .then((deger) => {
        if (etkin) setKaranlikTema(deger === 'true');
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

  return (
    <NavigationContainer theme={karanlikTema ? DarkTheme : DefaultTheme}>
      <StatusBar style={karanlikTema ? 'light' : 'dark'} />
      <Yigin.Navigator screenOptions={{ headerBackTitle: 'Liste' }}>
        <Yigin.Screen name="Ana" options={{ headerShown: false, title: 'Liste' }}>
          {() => (
            <AnaSekmeler
              karanlikTema={karanlikTema}
              temayiDegistir={temayiDegistir}
            />
          )}
        </Yigin.Screen>
        <Yigin.Screen name="Detay" component={ElementDetayi} options={{ title: 'Element detayı' }} />
      </Yigin.Navigator>
    </NavigationContainer>
  );
}

function AnaSekmeler({ karanlikTema, temayiDegistir }) {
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
        component={Kaydedilenler}
        options={{
          tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>☆</Text>,
        }}
      />
    </Sekmeler.Navigator>
  );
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

  const aranan = arama.trim();
  const arananAd = aranan.toLocaleLowerCase('tr-TR');
  const arananSembol = aranan.toLowerCase();
  const gorunenElementler = aranan
    ? elementler.filter(({ name, symbol, number }) => {
        const ad = elementAdlari[symbol] ?? name;
        return (
          ad.toLocaleLowerCase('tr-TR').includes(arananAd) ||
          symbol.toLowerCase().includes(arananSembol) ||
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
        keyExtractor={(element) => String(element.number)}
        ListEmptyComponent={
          <Text style={[stiller.satir, karanlikTema && stiller.acikYazi]}>
            {elementler.length ? 'Sonuç bulunamadı.' : listeMesaji}
          </Text>
        }
        renderItem={({ item }) => {
          const kategori = kategoriler[item.category];

          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Detay', { element: item })}
              style={stiller.elementSatiri}
            >
              <Text style={[stiller.satir, karanlikTema && stiller.acikYazi]}>
                {item.number} · {item.symbol} · {elementAdlari[item.symbol] ?? item.name}
              </Text>
              {kategori && (
                <Text style={[stiller.etiket, { backgroundColor: kategori.renk }]}>
                  {kategori.ad}
                </Text>
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

function Kaydedilenler() {
  const { dark } = useTheme();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[stiller.ekran, dark && stiller.karanlikEkran]}>
      <Text accessibilityRole="header" style={[stiller.baslik, dark && stiller.acikYazi]}>
        Kaydedilenler
      </Text>
      <Text style={[stiller.altBaslik, dark && stiller.acikYazi]}>
        Henüz kaydedilen element yok.
      </Text>
    </SafeAreaView>
  );
}

function ElementDetayi({ route }) {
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
  } = route.params.element;
  const kutle = Number.isFinite(atomic_mass)
    ? atomic_mass.toFixed(2).replace('.', ',') + ' u'
    : 'Bilinmiyor';
  const kesfeden = kesifBilgisi?.trim();

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={[stiller.ekran, dark && stiller.karanlikEkran]}>
      <Text accessibilityRole="header" style={[stiller.baslik, dark && stiller.acikYazi]}>
        {elementAdlari[symbol] ?? name} ({symbol})
      </Text>
      <Text style={[stiller.satir, dark && stiller.acikYazi]}>Atom numarası: {number}</Text>
      <Text style={[stiller.satir, dark && stiller.acikYazi]}>Atom kütlesi: {kutle}</Text>
      <Text style={[stiller.satir, dark && stiller.acikYazi]}>
        Kategori: {kategoriler[category]?.ad ?? 'Bilinmiyor'}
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
  elementSatiri: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 8,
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
