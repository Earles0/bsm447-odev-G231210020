import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Switch, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

const temaAnahtari = 'karanlikTema';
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

export default function Uygulama() {
  const [karanlikTema, setKaranlikTema] = useState(null);
  const [elementler, setElementler] = useState([]);
  const [listeMesaji, setListeMesaji] = useState('Elementler yükleniyor…');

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

  function temayiDegistir(deger) {
    setKaranlikTema(deger);
    AsyncStorage.setItem(temaAnahtari, String(deger)).catch(() => {
      console.warn('Tema seçimi kaydedilemedi.');
    });
  }

  return (
    <SafeAreaView style={[stiller.ekran, karanlikTema && stiller.karanlikEkran]}>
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
      <FlatList
        style={stiller.liste}
        data={elementler}
        keyExtractor={(element) => String(element.number)}
        ListEmptyComponent={
          <Text style={[stiller.satir, karanlikTema && stiller.acikYazi]}>
            {listeMesaji}
          </Text>
        }
        renderItem={({ item }) => (
          <Text style={[stiller.satir, karanlikTema && stiller.acikYazi]}>
            {item.number} · {item.symbol} · {elementAdlari[item.symbol] ?? item.name}
          </Text>
        )}
      />
      <StatusBar style={karanlikTema ? 'light' : 'dark'} />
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
  liste: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    marginTop: 20,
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
