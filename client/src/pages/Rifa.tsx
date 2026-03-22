import { useEffect, useState } from 'react';
import '../styles/rifa.css';

// ══ CONFIG ══
const LOGIN_USER = 'isabele';
const LOGIN_PASS = 'pablo123';
const ADMIN_CPFS = ['12345678901']; // Example CPF
const PRICE = 50;
const PIX_CODE = '00020126580014br.gov.bcb.pix0136xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx5204000053039865802BR5913ISABELE SILVA6009SAO PAULO62410503***63041D3D';
const WA_NUM = '5511999999999'; // WhatsApp number with country code

interface RifaEntry {
  name: string;
  status: 'pending' | 'confirmed';
}

interface PaymentRecord {
  id: string;
  name: string;
  nums: number[];
  type: 'pix' | 'parcel';
  parcels: number;
  total: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  installments?: Installment[];
  ts: string;
}

interface Installment {
  num: number;
  value: number;
  status: 'pending' | 'approved' | 'rejected';
  paidAt: string | null;
}

export default function Rifa() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [data, setData] = useState<Record<number, RifaEntry>>({});
  const [selected, setSelected] = useState<number[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [payMode, setPayMode] = useState<'pix' | 'parcel'>('pix');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValue, setFilterValue] = useState('all');
  const [pendingReserveNums, setPendingReserveNums] = useState<number[]>([]);
  const [pendingReserveName, setPendingReserveName] = useState('');
  const [payTabFilter, setPayTabFilter] = useState('pending');
  const [showModal, setShowModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectTitle, setRejectTitle] = useState('');
  const [rejectMsg, setRejectMsg] = useState('');
  const [rejectCallback, setRejectCallback] = useState<(() => void) | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [winNum, setWinNum] = useState('—');
  const [winName, setWinName] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [drawBtnDisabled, setDrawBtnDisabled] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [parcelQty, setParcelQty] = useState(1);
  const [stats, setStats] = useState({ confirmed: 0, pending: 0, free: 500 });

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('rifaData');
    const savedPayments = localStorage.getItem('rifaPayments');
    if (saved) setData(JSON.parse(saved));
    if (savedPayments) setPayments(JSON.parse(savedPayments));
  }, []);

  // Save data to localStorage
  const save = () => {
    localStorage.setItem('rifaData', JSON.stringify(data));
    localStorage.setItem('rifaPayments', JSON.stringify(payments));
  };

  // Update stats
  useEffect(() => {
    const confirmed = Object.values(data).filter(e => e?.status === 'confirmed').length;
    const pending = Object.values(data).filter(e => e?.status === 'pending').length;
    setStats({ confirmed, pending, free: 500 - confirmed - pending });
  }, [data]);

  // Login handler
  const doLogin = () => {
    const user = (document.getElementById('loginUser') as HTMLInputElement)?.value.trim().toLowerCase();
    const pass = (document.getElementById('loginPass') as HTMLInputElement)?.value;
    if (user === LOGIN_USER && pass === LOGIN_PASS) {
      setIsLoggedIn(true);
    } else {
      alert('Usuário ou senha incorretos.');
      (document.getElementById('loginPass') as HTMLInputElement).value = '';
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

  // Open modal
  const openModal = () => {
    if (!selected.length) return;
    setPayMode('pix');
    setPendingReserveNums([]);
    setPendingReserveName('');
    setNameInput('');
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
  };

  // Format currency
  const fmt = (v: number) => v.toFixed(2).replace('.', ',');

  // Confirm reserve
  const confirmReserve = () => {
    if (!nameInput.trim()) return;
    const name = nameInput.trim();
    const nums = [...selected];
    const conflict = nums.filter(n => data[n]);
    if (conflict.length) {
      alert('Os números ' + conflict.join(', ') + ' já foram reservados. Escolha outros.');
      return;
    }

    const qty = nums.length;
    const total = qty * PRICE;

    if (payMode === 'pix') {
      const newData = { ...data };
      nums.forEach(n => {
        newData[n] = { name, status: 'pending' };
      });
      setData(newData);
      setPendingReserveNums(nums);
      setPendingReserveName(name);

      const payRecord: PaymentRecord = {
        id: Date.now().toString(),
        name,
        nums,
        type: 'pix',
        parcels: 1,
        total,
        status: 'pending',
        ts: new Date().toLocaleString('pt-BR'),
      };
      setPayments(prev => [...prev, payRecord]);
      setSelected([]);
      save();
    } else {
      const newData = { ...data };
      nums.forEach(n => {
        newData[n] = { name, status: 'pending' };
      });
      setData(newData);

      const p = parcelQty || 1;
      const installments: Installment[] = Array.from({ length: p }, (_, i) => ({
        num: i + 1,
        value: total / p,
        status: 'pending',
        paidAt: null,
      }));

      const payRecord: PaymentRecord = {
        id: Date.now().toString(),
        name,
        nums,
        type: 'parcel',
        parcels: p,
        total,
        installments,
        status: 'pending',
        ts: new Date().toLocaleString('pt-BR'),
      };
      setPayments(prev => [...prev, payRecord]);
      setSelected([]);
      save();

      const msg =
        `🎊 *Rifa do Casamento — Parcelamento*\n\n` +
        `👤 *Nome:* ${name}\n` +
        `🎯 *Números:* ${nums.join(', ')}\n` +
        `🔢 *Qtd:* ${qty} número${qty > 1 ? 's' : ''}\n` +
        `💰 *Total:* R$ ${fmt(total)}\n` +
        `💳 *Parcelas:* ${p}x de R$ ${fmt(total / p)}\n` +
        `📅 *Data:* ${new Date().toLocaleString('pt-BR')}`;
      window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(msg)}`, '_blank');

      closeModal();
      showSuccess(name, nums, `Seus números estão <strong>reservados</strong> aguardando combinação do pagamento. O organizador entrará em contato pelo WhatsApp!`);
    }
  };

  // Show success
  const showSuccess = (name: string, nums: number[], payInfo: string) => {
    const qty = nums.length;
    setSuccessMsg(
      `<strong>${name}</strong>, você reservou ` +
      (qty > 1 ? `os números <strong>${nums.join(', ')}</strong>` : `o número <strong>${nums[0]}</strong>`) +
      `!<br><br>${payInfo}`
    );
    setShowSuccessModal(true);
  };

  // Admin login
  const tryLogin = () => {
    const v = (document.getElementById('cpfInput') as HTMLInputElement)?.value.replace(/\D/g, '');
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

  // Draw
  const draw = () => {
    const confirmed = Object.entries(data)
      .filter(([, v]) => v && v.status === 'confirmed')
      .map(([k]) => parseInt(k));
    if (!confirmed.length) {
      alert('Nenhum número confirmado ainda!');
      return;
    }
    setDrawBtnDisabled(true);
    setShowResult(true);
    setWinName('');
    let count = 0;
    const iv = setInterval(() => {
      const r = confirmed[Math.floor(Math.random() * confirmed.length)];
      setWinNum(r.toString());
      count++;
      if (count >= 24) {
        clearInterval(iv);
        const w = confirmed[Math.floor(Math.random() * confirmed.length)];
        setWinNum(w.toString());
        setWinName('🎉 ' + data[w].name);
        setDrawBtnDisabled(false);
      }
    }, 78);
  };

  // Filter grid
  const filterGrid = () => {
    // This will be handled in the render loop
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
            <input type="text" id="loginUser" placeholder="usuário" autoComplete="username" />
          </div>
          <div className="login-field">
            <label>Senha</label>
            <input type="password" id="loginPass" placeholder="••••••" autoComplete="current-password" />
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
              <button className="draw-btn" onClick={draw} disabled={drawBtnDisabled}>
                ✨ Sortear número
              </button>
              <button className="logout-btn" onClick={logout}>
                🚪 Sair
              </button>
            </div>
            {showResult && (
              <div id="resultBox">
                <span className="win-num">{winNum}</span>
                <div className="win-name">{winName}</div>
              </div>
            )}
          </div>
        )}

        <div id="loginBar">
          <input type="password" id="cpfInput" placeholder="CPF do organizador" maxLength={11} inputMode="numeric" />
          <button className="login-btn" onClick={tryLogin}>
            Entrar como Admin
          </button>
          {isAdmin && <span className="admin-badge">👑 Admin</span>}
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
            <button className="btn btn-gold" onClick={openModal}>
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

      {/* Modals would go here */}
    </div>
  );
}
