import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const API = 'https://bizflow-api-sdlv.onrender.com';
const logo = require('./assets/logo-base.png');

const moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const normalizar = (texto = '') => texto.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const tokenHeader = (token) => token ? { Authorization: `Bearer ${token}` } : {};

const produtosFallback = [
  ...['Misto','Queijo','Carne','Frango','Calabresa'].map((n, i) => ({ id: 100+i, nome: `Pastel ${n}`, categoria: 'Pastéis Tradicionais', preco: 10, descricao: 'Pastel tradicional da casa.' })),
  ...['Carne + Queijo','Frango + Queijo','Carne + Misto','Frango + Misto','Calabresa + Queijo','Calabresa + Misto'].map((n, i) => ({ id: 200+i, nome: n, categoria: 'Pastéis Dois Sabores', preco: 12, descricao: 'Pastel com dois sabores.' })),
  { id: 301, nome: 'Carne/Frango/Calabresa + Catupiry ou Cheddar', categoria: 'Pastéis com Cremes', preco: 12, descricao: 'Escolha carne, frango ou calabresa com creme.' },
  { id: 302, nome: 'Carne/Frango + Cream Cheese', categoria: 'Pastéis com Cremes', preco: 14.5, descricao: 'Pastel cremoso especial.' },
  ...['Carne + Queijo + Frango','Frango + Queijo + Carne','Carne + Misto + Frango','Frango + Misto + Calabresa','Calabresa + Queijo + Carne','Calabresa + Queijo + Frango'].map((n, i) => ({ id: 400+i, nome: n, categoria: 'Pastéis Três Sabores', preco: 13, descricao: 'Pastel com três sabores.' })),
  { id: 501, nome: 'Mistão + Catupiry', categoria: 'Especiais', preco: 16 },
  { id: 502, nome: 'Mistão + Cheddar', categoria: 'Especiais', preco: 16 },
  { id: 503, nome: 'Mistão + Cream Cheese', categoria: 'Especiais', preco: 18 },
  { id: 504, nome: 'Vai com Tudo', categoria: 'Especiais', preco: 27 },
  ...[
    ['Carne do Sol',10.5], ['Carne do Sol + Queijo',13], ['Carne do Sol + Catupiry',13], ['Carne do Sol + Cheddar',13], ['Carne do Sol + Cream Cheese',15], ['C.S + Queijo + Cream Cheese',16.5]
  ].map(([nome, preco], i) => ({ id: 600+i, nome, categoria: 'Carne do Sol', preco })),
  ...[
    ['Camarão',18], ['Camarão + Queijo',20], ['Camarão + Catupiry',20], ['Camarão + Cheddar',20], ['Camarão + Cream Cheese',22.5], ['Camarão + Queijo + Cream Cheese',23.5]
  ].map(([nome, preco], i) => ({ id: 700+i, nome, categoria: 'Camarão', preco })),
  ...[
    ['Chocolate',12], ['Chocolate Branco',12], ['Chocolate Mesclado',13], ['Chocolate + Queijo',13], ['Romeu e Julieta',14]
  ].map(([nome, preco], i) => ({ id: 800+i, nome, categoria: 'Doces', preco })),
  ...[
    ['Coca-Cola 1L',9], ['Guaraná 1L',9], ['Pepsi 1L',9], ['São Geraldo 1L',10], ['Coca-Cola 350ml',5.5], ['Coca-Cola Zero 350ml',5.5], ['Fanta Uva 350ml',5.5], ['Sprite 350ml',5.5], ['São Geraldo 350ml',5.5], ['Acerola 500ml',6.5], ['Goiaba 500ml',6.5], ['Manga 500ml',6.5], ['Cajá 500ml',8], ['Maracujá 500ml',8], ['Caju 500ml',6.5], ['Abacaxi 500ml',6.5]
  ].map(([nome, preco], i) => ({ id: 900+i, nome, categoria: nome.includes('500ml') ? 'Sucos' : 'Bebidas', preco }))
];

const adicionaisFallback = [
  { id: 1, nome: 'Bacon', preco: 2.5 },
  { id: 2, nome: 'Catupiry', preco: 2 },
  { id: 3, nome: 'Cheddar', preco: 2 },
  { id: 4, nome: 'Cream Cheese', preco: 3 },
  { id: 5, nome: 'Ovo Cozido', preco: 1.5 },
  { id: 6, nome: 'Uvas Passas', preco: 2 },
  { id: 7, nome: 'Verdura', preco: 1 }
];

function Botao({ children, onPress, type = 'primary', style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.botao,
        type === 'outline' && styles.botaoOutline,
        type === 'danger' && styles.botaoDanger,
        style
      ]}
    >
      <Text style={[styles.botaoTexto, type === 'outline' && styles.botaoTextoOutline]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}

function Campo({ placeholder, value, onChangeText, secureTextEntry, keyboardType }) {
  return (
    <TextInput
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      placeholderTextColor="#9CA3AF"
      style={styles.input}
    />
  );
}

function Header({ user, onLogout, setTela, cartCount }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Image source={logo} style={styles.logo} />
        <View style={{ flex: 1 }}>
          <Text style={styles.nomeApp}>BizFlow Access</Text>
          <Text style={styles.subHeader}>Pastelaria Recheio Divino • Balcão</Text>
        </View>
        {user ? (
          <TouchableOpacity onPress={onLogout}>
            <Ionicons name="log-out-outline" size={26} color="#7C2D12" />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.nav}>
        {[
          ['home', 'Início', 'home-outline'],
          ['pedidos', 'Pedidos', 'receipt-outline'],
          ['chat', 'Divinha', 'chatbubbles-outline'],
          ['admin', 'Admin', 'bar-chart-outline'],
          ['acessibilidade', 'Acessível', 'accessibility-outline'],
          ['carrinho', `Carrinho ${cartCount ? `(${cartCount})` : ''}`, 'cart-outline'],
        ].map(([t, l, ic]) => (
          <TouchableOpacity key={t} onPress={() => setTela(t)} style={styles.navItem}>
            <Ionicons name={ic} size={18} color="#EA580C" />
            <Text style={styles.navText}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function Auth({ setUser }) {
  const [modo, setModo] = useState('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function enviar() {
    try {
      setLoading(true);
      const body = modo === 'login' ? { email, senha } : { nome, email, telefone, senha };
      const res = await fetch(`${API}/auth/${modo === 'login' ? 'login' : 'cadastro'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const json = await res.json();
      if (json.erro) throw new Error(json.mensagem || 'Não foi possível continuar.');

      if (modo === 'cadastro') {
        Alert.alert('Cadastro realizado', 'Agora faça login.');
        setModo('login');
        return;
      }

      setUser({ ...(json.dados || {}), token: json.dados?.token || json.token });
    } catch (e) {
      Alert.alert('Atenção', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.auth}>
      <StatusBar style="dark" />
      <Image source={logo} style={styles.logoGrande} />
      <Text style={styles.titulo}>BizFlow Access</Text>
      <Text style={styles.textCenter}>Gestão digital da Pastelaria Recheio Divino</Text>

      <View style={styles.cardAuth}>
        <Text style={styles.cardTitulo}>{modo === 'login' ? 'Entrar' : 'Criar conta'}</Text>

        {modo === 'cadastro' && (
          <Campo placeholder="Nome completo" value={nome} onChangeText={setNome} />
        )}

        <Campo placeholder="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" />

        {modo === 'cadastro' && (
          <Campo placeholder="Telefone" value={telefone} onChangeText={setTelefone} />
        )}

        <Campo placeholder="Senha" value={senha} onChangeText={setSenha} secureTextEntry />

        <Botao onPress={enviar}>
          {loading ? 'Aguarde...' : (modo === 'login' ? 'Entrar' : 'Cadastrar')}
        </Botao>

        <Botao type="outline" onPress={() => setModo(modo === 'login' ? 'cadastro' : 'login')}>
          {modo === 'login' ? 'Criar nova conta' : 'Já tenho conta'}
        </Botao>
      </View>

      <Text style={styles.obs}>Use cliente para comprar ou admin para gerenciar pedidos.</Text>
    </SafeAreaView>
  );
}

function Home({ produtos, adicionais, addCarrinho }) {
  const cats = ['Todos', ...Array.from(new Set(produtos.map(p => p.categoria || 'Cardápio')))].filter(Boolean);
  const [cat, setCat] = useState('Todos');
  const [busca, setBusca] = useState('');
  const [produto, setProduto] = useState(null);

  const lista = produtos.filter(p =>
    (cat === 'Todos' || p.categoria === cat) &&
    normalizar(p.nome).includes(normalizar(busca))
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitulo}>Cardápio atualizado</Text>
        <Text style={styles.bannerTxt}>62 produtos, adicionais, PIX e atendimento com IA.</Text>
      </View>

      <Campo placeholder="Buscar pastel, bebida ou suco" value={busca} onChangeText={setBusca} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categorias}
        contentContainerStyle={styles.categoriasContent}
      >
        {cats.map(c => (
          <TouchableOpacity
            key={c}
            onPress={() => setCat(c)}
            style={[styles.chip, cat === c && styles.chipAtivo]}
          >
            <Text style={[styles.chipTxt, cat === c && styles.chipTxtAtivo]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={lista}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.produto} onPress={() => setProduto(item)}>
            <View style={styles.prodImg}>
              <Ionicons
                name={
                  normalizar(item.categoria).includes('bebida') ||
                  normalizar(item.categoria).includes('suco')
                    ? 'cafe-outline'
                    : 'fast-food-outline'
                }
                size={30}
                color="#EA580C"
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.prodNome}>{item.nome}</Text>
              <Text style={styles.prodDesc}>{item.descricao || item.categoria}</Text>
              <Text style={styles.preco}>{moeda(item.preco)}</Text>
            </View>

            <Ionicons name="add-circle" size={32} color="#EA580C" />
          </TouchableOpacity>
        )}
      />

      <ProdutoModal
        produto={produto}
        adicionais={adicionais}
        onClose={() => setProduto(null)}
        onAdd={addCarrinho}
      />
    </View>
  );
}

function ProdutoModal({ produto, adicionais, onClose, onAdd }) {
  const [qtd, setQtd] = useState(1);
  const [adds, setAdds] = useState([]);

  useEffect(() => {
    setQtd(1);
    setAdds([]);
  }, [produto?.id]);

  if (!produto) return null;

  const toggle = a =>
    setAdds(old =>
      old.some(x => x.id === a.id)
        ? old.filter(x => x.id !== a.id)
        : [...old, { ...a, quantidade: 1 }]
    );

  const total = qtd * Number(produto.preco || 0) + adds.reduce((s, a) => s + Number(a.preco || 0), 0);

  return (
    <Modal transparent animationType="slide">
      <View style={styles.modalBg}>
        <View style={styles.modal}>
          <TouchableOpacity onPress={onClose} style={styles.fechar}>
            <Ionicons name="close" size={26} />
          </TouchableOpacity>

          <Text style={styles.cardTitulo}>{produto.nome}</Text>
          <Text style={styles.prodDesc}>{produto.descricao || produto.categoria}</Text>
          <Text style={styles.precoGrande}>{moeda(produto.preco)}</Text>

          <Text style={styles.secao}>Adicionais</Text>

          {adicionais.map(a => (
            <TouchableOpacity key={a.id} style={styles.addLinha} onPress={() => toggle(a)}>
              <Ionicons
                name={adds.some(x => x.id === a.id) ? 'checkbox' : 'square-outline'}
                size={22}
                color="#EA580C"
              />
              <Text style={{ flex: 1 }}>{a.nome}</Text>
              <Text>{moeda(a.preco)}</Text>
            </TouchableOpacity>
          ))}

          <View style={styles.qtd}>
            <Botao type="outline" style={styles.qtdBtn} onPress={() => setQtd(Math.max(1, qtd - 1))}>-</Botao>
            <Text style={styles.qtdTxt}>{qtd}</Text>
            <Botao type="outline" style={styles.qtdBtn} onPress={() => setQtd(qtd + 1)}>+</Botao>
          </View>

          <Botao onPress={() => { onAdd(produto, qtd, adds); onClose(); }}>
            Adicionar • {moeda(total)}
          </Botao>
        </View>
      </View>
    </Modal>
  );
}

function Carrinho({ carrinho, setCarrinho, user }) {
  const [pagamento, setPagamento] = useState('pix');
  const [pix, setPix] = useState(null);
  const [loading, setLoading] = useState(false);

  const total = carrinho.reduce(
    (s, i) => s + (i.qtd * Number(i.preco || 0)) + i.adicionais.reduce((a, b) => a + Number(b.preco || 0), 0),
    0
  );

  async function finalizar() {
    if (!carrinho.length) return Alert.alert('Carrinho vazio');

    try {
      setLoading(true);

      const itens = carrinho.map(i => ({
        produtoId: i.id,
        quantidade: i.qtd,
        adicionais: i.adicionais.map(a => ({
          adicionalId: a.id,
          quantidade: a.quantidade || 1
        }))
      }));

      const res = await fetch(`${API}/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...tokenHeader(user?.token) },
        body: JSON.stringify({ pagamento, itens })
      });

      const json = await res.json();
      if (json.erro) throw new Error(json.mensagem || 'Erro ao criar pedido.');

      const pedido = json.dados || json;
      Alert.alert('Pedido criado', `Pedido #${pedido.id || ''} enviado.`);
      setCarrinho([]);

      if (pagamento === 'pix' && pedido.id) {
        const p = await fetch(`${API}/pedidos/${pedido.id}/pagar/pix`, {
          method: 'POST',
          headers: { ...tokenHeader(user?.token) }
        });

        const pj = await p.json();
        if (!pj.erro) setPix(pj.dados || pj);
      }
    } catch (e) {
      Alert.alert('Atenção', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView>
      <Text style={styles.tituloTela}>Carrinho</Text>

      {carrinho.map((i, idx) => (
        <View key={idx} style={styles.card}>
          <Text style={styles.prodNome}>{i.qtd}x {i.nome}</Text>
          {i.adicionais.map(a => (
            <Text key={a.id} style={styles.prodDesc}>+ {a.nome} {moeda(a.preco)}</Text>
          ))}
          <Text style={styles.preco}>{moeda(i.qtd * Number(i.preco || 0))}</Text>
        </View>
      ))}

      <Text style={styles.total}>Total: {moeda(total)}</Text>

      <Text style={styles.secao}>Pagamento</Text>

      {['pix', 'cartao', 'dinheiro'].map(p => (
        <TouchableOpacity key={p} style={styles.addLinha} onPress={() => setPagamento(p)}>
          <Ionicons
            name={pagamento === p ? 'radio-button-on' : 'radio-button-off'}
            size={22}
            color="#EA580C"
          />
          <Text style={{ textTransform: 'uppercase' }}>{p}</Text>
        </TouchableOpacity>
      ))}

      <Botao onPress={finalizar}>
        {loading ? 'Enviando...' : 'Finalizar pedido'}
      </Botao>

      {pix && (
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>PIX gerado</Text>
          {pix.qrCodeBase64 ? (
            <Image
              source={{
                uri: pix.qrCodeBase64.startsWith('data:')
                  ? pix.qrCodeBase64
                  : `data:image/png;base64,${pix.qrCodeBase64}`
              }}
              style={styles.qr}
            />
          ) : (
            <Text>{pix.codigo || 'QR Code recebido da API.'}</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function Pedidos({ user }) {
  const [pedidos, setPedidos] = useState([]);
  const [load, setLoad] = useState(false);

  async function carregar() {
    try {
      setLoad(true);
      const r = await fetch(`${API}/pedidos`, { headers: tokenHeader(user?.token) });
      const j = await r.json();

      if (j.erro) throw new Error(j.mensagem);
      setPedidos(Array.isArray(j.dados) ? j.dados : []);
    } catch (e) {
      Alert.alert('Pedidos', e.message);
    } finally {
      setLoad(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  return (
    <ScrollView>
      <Text style={styles.tituloTela}>Meus Pedidos</Text>
      <Botao type="outline" onPress={carregar}>Atualizar</Botao>

      {load && <Text>Carregando...</Text>}

      {pedidos.map(p => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.prodNome}>Pedido #{p.id}</Text>
          <Text>Status: {p.status}</Text>
          <Text>Pagamento: {p.statusPagamento}</Text>
          <Text>Total: {moeda(p.total)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function Chat({ user }) {
  const [msgs, setMsgs] = useState([
    { role: 'assistant', conteudo: 'Olá! Eu sou a Divinha 😊 Como posso ajudar no seu pedido?' }
  ]);
  const [texto, setTexto] = useState('');

  async function enviar() {
    if (!texto.trim()) return;

    const pergunta = texto;
    setTexto('');
    setMsgs(m => [...m, { role: 'user', conteudo: pergunta }]);

    try {
      const r = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...tokenHeader(user?.token) },
        body: JSON.stringify({ mensagem: pergunta })
      });

      const j = await r.json();
      const resp = j.dados?.resposta || j.resposta || j.mensagem || 'Não consegui responder agora.';

      setMsgs(m => [...m, { role: 'assistant', conteudo: resp }]);
    } catch (e) {
      setMsgs(m => [...m, { role: 'assistant', conteudo: 'A IA está indisponível no momento, tente novamente.' }]);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.tituloTela}>Chatbot Divinha</Text>

      <ScrollView style={styles.chat}>
        {msgs.map((m, i) => (
          <View key={i} style={[styles.balao, m.role === 'user' && styles.balaoUser]}>
            <Text>{m.conteudo}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.chatInput}>
        <TextInput
          placeholder="Digite sua mensagem"
          value={texto}
          onChangeText={setTexto}
          style={[styles.input, { flex: 1, marginBottom: 0 }]}
        />
        <TouchableOpacity onPress={enviar} style={styles.enviar}>
          <Ionicons name="send" color="#fff" size={22} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Admin({ user }) {
  const [dados, setDados] = useState(null);
  const [pedidos, setPedidos] = useState([]);

  async function carregar() {
    try {
      const [r1, r2] = await Promise.all([
        fetch(`${API}/relatorio/diario`, { headers: tokenHeader(user?.token) }),
        fetch(`${API}/pedidos/todos`, { headers: tokenHeader(user?.token) })
      ]);

      const j1 = await r1.json();
      const j2 = await r2.json();

      if (!j1.erro) setDados(j1.dados);
      if (!j2.erro) setPedidos(Array.isArray(j2.dados) ? j2.dados : []);
    } catch (e) {
      Alert.alert('Admin', e.message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function status(id, st) {
    await fetch(`${API}/pedidos/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...tokenHeader(user?.token) },
      body: JSON.stringify({ status: st })
    });

    carregar();
  }

  if (user?.tipo !== 'admin') {
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Área administrativa</Text>
        <Text>Faça login com usuário administrador para acessar pedidos, pagamentos e relatório diário.</Text>
      </View>
    );
  }

  return (
    <ScrollView>
      <Text style={styles.tituloTela}>Painel Admin</Text>

      <View style={styles.grid}>
        <View style={styles.kpi}>
          <Text style={styles.kpiNum}>{dados?.quantidadePedidos || 0}</Text>
          <Text>Pedidos hoje</Text>
        </View>

        <View style={styles.kpi}>
          <Text style={styles.kpiNum}>{moeda(dados?.totalDia || 0)}</Text>
          <Text>Faturamento</Text>
        </View>
      </View>

      <Botao type="outline" onPress={carregar}>Atualizar painel</Botao>

      {pedidos.map(p => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.prodNome}>Pedido #{p.id}</Text>
          <Text>Cliente: {p.cliente?.nome || p.clienteNome || '-'}</Text>
          <Text>Status: {p.status}</Text>
          <Text>Pagamento: {p.statusPagamento}</Text>
          <Text>Total: {moeda(p.total)}</Text>

          <ScrollView horizontal>
            {['recebido', 'em_preparo', 'pronto', 'entregue'].map(s => (
              <TouchableOpacity key={s} onPress={() => status(p.id, s)} style={styles.statusBtn}>
                <Text>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ))}
    </ScrollView>
  );
}

function Acessibilidade() {
  return (
    <WebView
      originWhitelist={['*']}
      source={{
        html: `
          <!DOCTYPE html>
          <html lang="pt-br">
          <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <style>
              body {
                font-family: Arial, sans-serif;
                background: #FFF7ED;
                margin: 0;
                padding: 16px;
                color: #1C1917;
              }

              .header {
                background: #EA580C;
                color: white;
                padding: 20px;
                border-radius: 18px;
                margin-bottom: 18px;
              }

              h1 {
                margin: 0;
                font-size: 26px;
              }

              h2 {
                color: #7C2D12;
                margin-top: 24px;
              }

              .card {
                background: white;
                border: 1px solid #FED7AA;
                border-radius: 16px;
                padding: 14px;
                margin-bottom: 12px;
              }

              .nome {
                font-size: 18px;
                font-weight: bold;
                color: #7C2D12;
              }

              .preco {
                color: #EA580C;
                font-weight: bold;
                margin-top: 5px;
              }

              .botao {
                background: #EA580C;
                color: white;
                border: none;
                padding: 12px;
                border-radius: 12px;
                width: 100%;
                font-weight: bold;
                margin-top: 10px;
                font-size: 15px;
              }

              .info {
                background: #FFEDD5;
                padding: 14px;
                border-radius: 14px;
                margin-bottom: 16px;
                font-weight: bold;
                color: #7C2D12;
              }
            </style>
          </head>

          <body>
            <div class="header">
              <h1>Cardápio Acessível</h1>
              <p>Pastelaria Recheio Divino</p>
            </div>

            <div class="info">
              Clique no botão do VLibras na lateral da tela para traduzir o cardápio para Libras.
            </div>

            <h2>Como fazer pedido</h2>
            <div class="card">
              <p>Escolha uma categoria, veja os produtos disponíveis, selecione os adicionais e finalize o pedido no carrinho.</p>
              <p>As formas de pagamento disponíveis são PIX, cartão e dinheiro.</p>
            </div>

            <h2>Pastéis Tradicionais</h2>

            <div class="card">
              <div class="nome">Pastel Misto</div>
              <p>Pastel tradicional da casa.</p>
              <div class="preco">R$ 10,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <div class="card">
              <div class="nome">Pastel de Queijo</div>
              <p>Pastel recheado com queijo.</p>
              <div class="preco">R$ 10,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <div class="card">
              <div class="nome">Pastel de Carne</div>
              <p>Pastel recheado com carne.</p>
              <div class="preco">R$ 10,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <div class="card">
              <div class="nome">Pastel de Frango</div>
              <p>Pastel recheado com frango.</p>
              <div class="preco">R$ 10,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <h2>Camarão</h2>

            <div class="card">
              <div class="nome">Pastel de Camarão</div>
              <p>Pastel recheado com camarão.</p>
              <div class="preco">R$ 18,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <div class="card">
              <div class="nome">Camarão com Cream Cheese</div>
              <p>Pastel de camarão com cream cheese.</p>
              <div class="preco">R$ 22,50</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <h2>Doces</h2>

            <div class="card">
              <div class="nome">Pastel de Chocolate</div>
              <p>Pastel doce com chocolate.</p>
              <div class="preco">R$ 12,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <div class="card">
              <div class="nome">Romeu e Julieta</div>
              <p>Pastel doce com queijo e goiabada.</p>
              <div class="preco">R$ 14,00</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <h2>Bebidas e Sucos</h2>

            <div class="card">
              <div class="nome">Coca-Cola 350ml</div>
              <p>Refrigerante lata.</p>
              <div class="preco">R$ 5,50</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <div class="card">
              <div class="nome">Suco de Acerola 500ml</div>
              <p>Suco natural de acerola.</p>
              <div class="preco">R$ 6,50</div>
              <button class="botao">Adicionar ao carrinho</button>
            </div>

            <h2>Adicionais</h2>

            <div class="card">
              <div class="nome">Bacon</div>
              <div class="preco">R$ 2,50</div>
              <button class="botao">Adicionar adicional</button>
            </div>

            <div class="card">
              <div class="nome">Catupiry</div>
              <div class="preco">R$ 2,00</div>
              <button class="botao">Adicionar adicional</button>
            </div>

            <div class="card">
              <div class="nome">Cheddar</div>
              <div class="preco">R$ 2,00</div>
              <button class="botao">Adicionar adicional</button>
            </div>

            <div class="card">
              <div class="nome">Cream Cheese</div>
              <div class="preco">R$ 3,00</div>
              <button class="botao">Adicionar adicional</button>
            </div>

            <h2>Status do pedido</h2>
            <div class="card">
              <p>Recebido: o pedido chegou para a pastelaria.</p>
              <p>Em preparo: o pedido está sendo preparado.</p>
              <p>Pronto: o pedido já pode ser retirado no balcão.</p>
            </div>

            <div vw class="enabled">
              <div vw-access-button class="active"></div>
              <div vw-plugin-wrapper>
                <div class="vw-plugin-top-wrapper"></div>
              </div>
            </div>

            <script src="https://vlibras.gov.br/app/vlibras-plugin.js"></script>
            <script>
              new window.VLibras.Widget('https://vlibras.gov.br/app');
            </script>
          </body>
          </html>
        `
      }}
    />
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [tela, setTela] = useState('home');
  const [produtos, setProdutos] = useState(produtosFallback);
  const [adicionais, setAdicionais] = useState(adicionaisFallback);
  const [carrinho, setCarrinho] = useState([]);

  useEffect(() => {
    async function carregar() {
      try {
        const [p, a] = await Promise.all([
          fetch(`${API}/produtos`),
          fetch(`${API}/adicionais`)
        ]);

        const pj = await p.json();
        const aj = await a.json();

        if (Array.isArray(pj.dados) && pj.dados.length) {
          setProdutos(pj.dados.map(x => ({ ...x, categoria: mapCategoria(x.categoria, x.nome) })));
        }

        if (Array.isArray(aj.dados) && aj.dados.length) {
          setAdicionais(aj.dados);
        }
      } catch (e) {
        console.log('Usando dados locais', e.message);
      }
    }

    carregar();
  }, []);

  function mapCategoria(c, n) {
    const x = normalizar(`${c} ${n}`);

    if (x.includes('bebida')) return 'Bebidas';
    if (x.includes('suco') || x.includes('acerola') || x.includes('goiaba') || x.includes('caja') || x.includes('maracuja')) return 'Sucos';
    if (x.includes('do sol')) return 'Carne do Sol';
    if (x.includes('camarao')) return 'Camarão';
    if (x.includes('chocolate') || x.includes('romeu')) return 'Doces';

    return c ? String(c).replace(/^pastel$/i, 'Pastéis') : 'Cardápio';
  }

  function addCarrinho(produto, qtd, adds) {
    setCarrinho(c => [...c, { ...produto, qtd, adicionais: adds }]);
  }

  if (!user) {
    return (
      <SafeAreaProvider>
        <Auth setUser={setUser} />
      </SafeAreaProvider>
    );
  }

  const body =
    tela === 'home' ? (
      <Home produtos={produtos} adicionais={adicionais} addCarrinho={addCarrinho} />
    ) : tela === 'carrinho' ? (
      <Carrinho carrinho={carrinho} setCarrinho={setCarrinho} user={user} />
    ) : tela === 'pedidos' ? (
      <Pedidos user={user} />
    ) : tela === 'chat' ? (
      <Chat user={user} />
    ) : tela === 'acessibilidade' ? (
      <Acessibilidade />
    ) : (
      <Admin user={user} />
    );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <Header
          user={user}
          onLogout={() => setUser(null)}
          setTela={setTela}
          cartCount={carrinho.length}
        />
        <View style={styles.content}>{body}</View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7ED' },
  content: { flex: 1, padding: 14 },
  auth: { flex: 1, backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center', padding: 24 },
  logoGrande: { width: 115, height: 115, borderRadius: 28, marginBottom: 12 },
  titulo: { fontSize: 30, fontWeight: '900', color: '#7C2D12' },
  textCenter: { textAlign: 'center', color: '#57534E', marginBottom: 20 },
  cardAuth: { width: '100%', maxWidth: 460, backgroundColor: '#fff', borderRadius: 22, padding: 18, elevation: 3, shadowColor: '#000', shadowOpacity: .08, shadowRadius: 12 },
  cardTitulo: { fontSize: 21, fontWeight: '800', color: '#7C2D12', marginBottom: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#FED7AA', borderRadius: 14, padding: 13, marginBottom: 10, fontSize: 15 },
  botao: { backgroundColor: '#EA580C', padding: 14, borderRadius: 14, alignItems: 'center', marginTop: 8 },
  botaoOutline: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#EA580C' },
  botaoDanger: { backgroundColor: '#B91C1C' },
  botaoTexto: { color: '#fff', fontWeight: '800' },
  botaoTextoOutline: { color: '#EA580C' },
  obs: { fontSize: 12, color: '#78716C', marginTop: 14, textAlign: 'center' },
  header: { backgroundColor: '#fff', padding: 12, borderBottomWidth: 1, borderColor: '#FED7AA' },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 52, height: 52, borderRadius: 14 },
  nomeApp: { fontSize: 21, fontWeight: '900', color: '#7C2D12' },
  subHeader: { color: '#78716C', fontSize: 12 },
  nav: { flexDirection: 'row', marginTop: 10, gap: 8 },
  navItem: { alignItems: 'center', padding: 8, backgroundColor: '#FFF7ED', borderRadius: 12, minWidth: 58 },
  navText: { fontSize: 10, color: '#7C2D12', fontWeight: '700' },
  banner: { backgroundColor: '#FB923C', padding: 18, borderRadius: 22, marginBottom: 12 },
  bannerTitulo: { fontSize: 22, fontWeight: '900', color: '#fff' },
  bannerTxt: { color: '#fff' },
  categorias: { marginBottom: 12, minHeight: 58, maxHeight: 64 },
  categoriasContent: { paddingVertical: 6, paddingRight: 16, alignItems: 'center' },
  chip: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 999, backgroundColor: '#fff', marginRight: 10, borderWidth: 1, borderColor: '#FED7AA', minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  chipAtivo: { backgroundColor: '#EA580C' },
  chipTxt: { fontWeight: '700', color: '#7C2D12' },
  chipTxtAtivo: { color: '#fff' },
  produto: { backgroundColor: '#fff', borderRadius: 18, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#FFEDD5' },
  prodImg: { width: 58, height: 58, borderRadius: 16, backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center' },
  prodNome: { fontSize: 16, fontWeight: '800', color: '#1C1917' },
  prodDesc: { color: '#78716C', marginTop: 2 },
  preco: { fontWeight: '900', color: '#EA580C', marginTop: 4 },
  precoGrande: { fontSize: 24, fontWeight: '900', color: '#EA580C', marginVertical: 8 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#fff', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18, maxHeight: '88%' },
  fechar: { alignSelf: 'flex-end' },
  secao: { fontSize: 18, fontWeight: '900', marginVertical: 10, color: '#7C2D12' },
  addLinha: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: '#FFF7ED', borderRadius: 14, marginBottom: 8 },
  qtd: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 15, marginVertical: 10 },
  qtdBtn: { width: 54, padding: 10 },
  qtdTxt: { fontSize: 22, fontWeight: '900' },
  tituloTela: { fontSize: 25, fontWeight: '900', color: '#7C2D12', marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#FFEDD5' },
  total: { fontSize: 24, fontWeight: '900', color: '#7C2D12', textAlign: 'right', marginVertical: 10 },
  qr: { width: 220, height: 220, alignSelf: 'center' },
  chat: { flex: 1 },
  balao: { backgroundColor: '#fff', borderRadius: 16, padding: 12, marginVertical: 5, alignSelf: 'flex-start', maxWidth: '82%' },
  balaoUser: { backgroundColor: '#FED7AA', alignSelf: 'flex-end' },
  chatInput: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8 },
  enviar: { backgroundColor: '#EA580C', padding: 14, borderRadius: 14 },
  grid: { flexDirection: 'row', gap: 10 },
  kpi: { flex: 1, backgroundColor: '#fff', padding: 14, borderRadius: 18, alignItems: 'center' },
  kpiNum: { fontWeight: '900', fontSize: 20, color: '#EA580C' },
  statusBtn: { backgroundColor: '#FFEDD5', padding: 9, borderRadius: 10, marginRight: 8, marginTop: 10 }
});