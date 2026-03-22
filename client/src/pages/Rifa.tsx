import { useEffect, useState, useRef } from 'react';
import '../styles/rifa.css';

// ══ CONFIG ══
const LOGIN_USER = 'isabele';
const LOGIN_PASS = 'pablo123';
const ADMIN_CPFS = ['12345678901'];
const PRICE = 50;
const PIX_CODE = '00020126580014br.gov.bcb.pix0136xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx5204000053039865802BR5913ISABELE SILVA6009SAO PAULO62410503***63041D3D';
const WA_NUM = '5511999999999';

interface RifaEntry {
  name: string;
  status: 'pending' | 'confirmed';
}

export default function Rifa() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [data, setData] = useState<Record<number, RifaEntry>>({});
  const [selected, setSelected] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValue, setFilterValue] = useState('all');
  const [stats, setStats] = useState({ confirmed: 0, pending: 0, free: 500 });
  const userInputRef = useRef<HTMLInputElement>(null);
  const passInputRef = useRef<HTMLInputElement>(null);

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('rifaData');
    if (saved) setData(JSON.parse(saved));
  }, []);

  // Save data to localStorage
  const save = (newData: Record<number, RifaEntry>) => {
    localStorage.setItem('rifaData', JSON.stringify(newData));
  };

  // Update stats
  useEffect(() => {
    const confirmed = Object.values(data).filter(e => e?.status === 'confirmed').length;
    const pending = Object.values(data).filter(e => e?.status === 'pending').length;
    setStats({ confirmed, pending, free: 500 - confirmed - pending });
  }, [data]);

  // Login handler
  const doLogin = () => {
    const user = userInputRef.current?.value.trim().toLowerCase() || '';
    const pass = passInputRef.current?.value || '';
    
    if (user === LOGIN_USER && pass === LOGIN_PASS) {
      setIsLoggedIn(true);
    } else {
      alert('Usuário ou senha incorretos.');
      if (passInputRef.current) passInputRef.current.value = '';
    }
  };

  // Exit rifa
  const exitRifa = () => {
    setIsLoggedIn(false);
    setIsAdmin(false);
    setSelected([]);
  };

  // Toggle cell selection
  const toggle = (i: number) => {
    if (data[i]) return;
    setSelected(prev => {
      const idx = prev.indexOf(i);
      if (idx >= 0) return prev.filter((_, j) => j !== idx);
      return [...prev, i];
    });
  };

  // Clear selection
  const clearSelection = () => {
    setSelected([]);
  };

  // Admin login
  const tryLogin = () => {
    const cpfInput = document.getElementById('cpfInput') as HTMLInputElement;
    const v = cpfInput?.value.replace(/\D/g, '') || '';
    if (ADMIN_CPFS.includes(v)) {
      setIsAdmin(true);
    } else {
      alert('CPF não autorizado.');
    }
  };

  // Logout
  const logout = () => {
    setIsAdmin(false);
  };

  // Render cells
  const renderCells = () => {
    const cells = [];
    for (let i = 1; i <= 500; i++) {
      const entry = data[i];
      const sel = selected.includes(i);
      let cls = 'cell ';
      if (!entry) cls += sel ? 'selecting' : 'free';
      else if (entry.status === 'pending') cls += 'pending';
      else cls += 'taken';

      const q = searchQuery.trim().toLowerCase();
      const f = filterValue;
      const status = entry ? entry.status : 'free';
      const owner = entry ? (entry.name || '').toLowerCase() : '';
      const textOk = !q || String(i).includes(q) || owner.includes(q);
      const filterOk =
        f === 'all' ||
        (f === 'free' && !entry) ||
        (f === 'pending' && status === 'pending') ||
        (f === 'taken' && status === 'confirmed');

      if (!(textOk && filterOk)) cls += ' hidden';

      const ownerText = entry
        ? `<span class="owner">${entry.name}</span>`
        : sel
          ? `<span class="owner" style="color:var(--green);font-size:.65rem">✓</span>`
          : '';

      cells.push(
        <div
          key={i}
          id={`c${i}`}
          className={cls}
          onClick={() => toggle(i)}
          dangerouslySetInnerHTML={{
            __html: `<span class="num">${i}</span>${ownerText}`,
          }}
        />
      );
    }
    return cells;
  };

  if (!isLoggedIn) {
    return (
      <div id="loginScreen">
        <div className="login-card">
          <div className="login-couple">
            <em>Isabele</em> &amp; <em>Pablo</em>
          </div>
          <p className="login-sub">Rifa do Casamento</p>
          <div className="login-divider"></div>

          <div className="login-field">
            <label>Usuário</label>
            <input 
              ref={userInputRef}
              type="text" 
              placeholder="isabele" 
              autoComplete="username"
              onKeyPress={(e) => e.key === 'Enter' && doLogin()}
            />
          </div>
          <div className="login-field">
            <label>Senha</label>
            <input 
              ref={passInputRef}
              type="password" 
              placeholder="pablo123" 
              autoComplete="current-password"
              onKeyPress={(e) => e.key === 'Enter' && doLogin()}
            />
          </div>

          <button className="login-btn-main" onClick={doLogin}>
            Entrar 💍
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rifa-container">
      <header>
        <button className="exit-btn" onClick={exitRifa} title="Sair da rifa">
          ✕ Sair
        </button>
        <div className="couple-names">
          <span className="bride-name">Isabele</span>
          <span className="amp">&amp;</span>
          <span className="groom-name">Pablo</span>
        </div>
        <h1>Rifa do Casamento</h1>
        <p className="sub">Escolha seu número da sorte</p>
        <div className="gold-divider"></div>
      </header>

      <div className="stats-bar">
        <div className="stat">
          <div className="val">500</div>
          <div className="lbl">Números</div>
        </div>
        <div className="stat">
          <div className="val">{stats.confirmed}</div>
          <div className="lbl">Confirmados</div>
        </div>
        <div className="stat">
          <div className="val">{stats.pending}</div>
          <div className="lbl">Aguardando</div>
        </div>
        <div className="stat">
          <div className="val">{stats.free}</div>
          <div className="lbl">Disponíveis</div>
        </div>
      </div>

      <main>
        {isAdmin && (
          <div id="adminPanel">
            <h3>🎲 Painel do Organizador</h3>
            <div className="admin-btns">
              <button className="logout-btn" onClick={logout}>
                🚪 Sair
              </button>
            </div>
          </div>
        )}

        <div id="loginBar">
          <input 
            type="password" 
            id="cpfInput" 
            placeholder="CPF do organizador" 
            maxLength={11} 
            inputMode="numeric" 
          />
          <button className="login-btn" onClick={tryLogin}>
            Entrar como Admin
          </button>
          {isAdmin && <span className="admin-badge show">👑 Admin</span>}
        </div>

        <div className="pix-tip">
          🎉 <strong>Como participar:</strong> Clique nos números desejados (ficam verdes), depois clique em{' '}
          <strong>"Reservar todos"</strong>. Informe seu nome e escolha o pagamento: <strong>Pix agora</strong> (QR Code) ou{' '}
          <strong>Parcelamento no Pix ou Dinheiro</strong> (combinado com o organizador). Cada número vale <strong>R$ 50,00</strong>.
        </div>

        <div className="legend">
          <span style={{ fontWeight: 700, fontSize: '.8rem', color: '#888' }}>Legenda:</span>
          <div className="legend-item">
            <div className="legend-dot ld-free"></div>Disponível
          </div>
          <div className="legend-item">
            <div className="legend-dot ld-pend"></div>Aguardando pagamento
          </div>
          <div className="legend-item">
            <div className="legend-dot ld-taken"></div>Confirmado
          </div>
        </div>

        {selected.length > 0 && (
          <div id="multiPanel" className="show">
            <span className="label">Selecionados:</span>
            <span className="badge">{selected.length}</span>
            <span className="nums-list">{selected.sort((a, b) => a - b).join(', ')}</span>
            <button className="btn btn-gold" onClick={() => alert('Funcionalidade de reserva em desenvolvimento')}>
              Reservar todos ✓
            </button>
            <button className="btn btn-cancel" onClick={clearSelection}>
              ✕ Limpar
            </button>
          </div>
        )}

        <div className="toolbar">
          <input
            type="text"
            placeholder="🔍 Buscar número ou nome…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <select value={filterValue} onChange={e => setFilterValue(e.target.value)}>
            <option value="all">Todos</option>
            <option value="free">Disponíveis</option>
            <option value="pending">Aguardando</option>
            <option value="taken">Confirmados</option>
          </select>
        </div>

        <div className="grid">{renderCells()}</div>
      </main>
    </div>
  );
}
