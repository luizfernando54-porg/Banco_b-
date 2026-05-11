import { useState, useEffect } from "react";
import {
  Wallet,
  CreditCard,
  Landmark,
  ShieldCheck,
  Send,
  LogOut,
  Layers3,
  BadgeDollarSign,
  User,
  MapPin,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Eye,
  EyeOff,
  BarChart3,
  Info,
} from "lucide-react";

type Emprestimo = {
  valorSolicitado: number;
  parcelas: number;
  taxaJuros: number;
  valorTotal: number;
  valorParcela: number;
  dataContratacao: string;
  parcelasPagas: number;
  inadimplente: boolean;
  mesesInadimplencia: number;
};

type Usuario = {
  nome: string;
  cpf: string;
  email: string;
  senha: string;
  telefone: string;
  dataNascimento: string;
  endereco: {
    rua: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  rendaMensal: number;
  ocupacao: string;
  saldoConta: number;
  score: number;
  scoreConsultado: boolean;
  banco: string;
  emprestimoAtual?: Emprestimo;
  emprestimoNegado?: boolean;
};

function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digits
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function formatCEP(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.replace(/(\d{5})(\d)/, "$1-$2");
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function calcularScore(rendaMensal: number, emprestimoAtual?: Emprestimo): number {
  let score = 0;

  // Score baseado na renda
  if (rendaMensal < 1000) {
    score = 150 + Math.floor(Math.random() * 150);
  } else if (rendaMensal < 2000) {
    score = 300 + Math.floor(Math.random() * 150);
  } else if (rendaMensal < 3000) {
    score = 400 + Math.floor(Math.random() * 150);
  } else if (rendaMensal < 5000) {
    score = 500 + Math.floor(Math.random() * 200);
  } else if (rendaMensal < 8000) {
    score = 650 + Math.floor(Math.random() * 150);
  } else if (rendaMensal < 15000) {
    score = 750 + Math.floor(Math.random() * 150);
  } else {
    score = 850 + Math.floor(Math.random() * 150);
  }

  // Penalidade por empréstimo ativo
  if (emprestimoAtual) {
    score -= 50;
    if (emprestimoAtual.inadimplente) {
      score -= 150 * emprestimoAtual.mesesInadimplencia;
    }
  }

  return Math.max(0, Math.min(1000, score));
}

function getScoreColor(score: number): string {
  if (score < 300) return "text-red-500";
  if (score < 500) return "text-orange-400";
  if (score < 700) return "text-yellow-400";
  if (score < 850) return "text-green-400";
  return "text-emerald-400";
}

function getScoreLabel(score: number): string {
  if (score < 300) return "Muito Baixo";
  if (score < 500) return "Baixo";
  if (score < 700) return "Regular";
  if (score < 850) return "Bom";
  return "Excelente";
}

function getScoreBarColor(score: number): string {
  if (score < 300) return "bg-red-500";
  if (score < 500) return "bg-orange-400";
  if (score < 700) return "bg-yellow-400";
  if (score < 850) return "bg-green-400";
  return "bg-emerald-400";
}

export default function App() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [currentUser, setCurrentUser] = useState<Usuario | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [openServiceAtivado, setOpenServiceAtivado] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [consultandoScore, setConsultandoScore] = useState(false);
  const [scoreAnimado, setScoreAnimado] = useState(0);
  const [emprestimoSimulacao, setEmprestimoSimulacao] = useState<{
    valorTotal: number;
    valorParcela: number;
  } | null>(null);

  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    email: "",
    senha: "",
    confirmarSenha: "",
    telefone: "",
    dataNascimento: "",
    rua: "",
    numero: "",
    bairro: "",
    cidade: "",
    estado: "",
    cep: "",
    rendaMensal: "",
    ocupacao: "",
  });

  const [pix, setPix] = useState({
    chave: "",
    valor: "",
  });

  const [emprestimo, setEmprestimo] = useState({
    valor: "",
    parcelas: 1,
  });

  // Cadastro step
  const [cadastroStep, setCadastroStep] = useState(1);

  // CADASTRO
  const cadastrar = () => {
    if (
      !form.nome ||
      !form.cpf ||
      !form.email ||
      !form.senha ||
      !form.confirmarSenha ||
      !form.telefone ||
      !form.dataNascimento ||
      !form.rua ||
      !form.numero ||
      !form.bairro ||
      !form.cidade ||
      !form.estado ||
      !form.cep ||
      !form.rendaMensal ||
      !form.ocupacao
    ) {
      alert("Preencha todos os campos obrigatórios");
      return;
    }

    if (form.senha !== form.confirmarSenha) {
      alert("As senhas não coincidem");
      return;
    }

    if (form.senha.length < 6) {
      alert("A senha deve ter no mínimo 6 caracteres");
      return;
    }

    const cpfDigits = form.cpf.replace(/\D/g, "");
    if (cpfDigits.length !== 11) {
      alert("CPF inválido");
      return;
    }

    const existe = usuarios.find(
      (u) => u.cpf.replace(/\D/g, "") === cpfDigits
    );

    if (existe) {
      alert("CPF já cadastrado");
      return;
    }

    const renda = parseFloat(form.rendaMensal);

    const novoUsuario: Usuario = {
      nome: form.nome,
      cpf: form.cpf,
      email: form.email,
      senha: form.senha,
      telefone: form.telefone,
      dataNascimento: form.dataNascimento,
      endereco: {
        rua: form.rua,
        numero: form.numero,
        bairro: form.bairro,
        cidade: form.cidade,
        estado: form.estado,
        cep: form.cep,
      },
      rendaMensal: renda,
      ocupacao: form.ocupacao,
      saldoConta: 5000,
      score: 0,
      scoreConsultado: false,
      banco: "BRB Digital",
    };

    setUsuarios([...usuarios, novoUsuario]);
    alert("Conta criada com sucesso! Faça login para continuar.");
    setIsLogin(true);
    setCadastroStep(1);
    setForm({
      nome: "",
      cpf: "",
      email: "",
      senha: "",
      confirmarSenha: "",
      telefone: "",
      dataNascimento: "",
      rua: "",
      numero: "",
      bairro: "",
      cidade: "",
      estado: "",
      cep: "",
      rendaMensal: "",
      ocupacao: "",
    });
  };

  // LOGIN
  const login = () => {
    const cpfDigits = form.cpf.replace(/\D/g, "");
    const usuario = usuarios.find(
      (u) =>
        u.cpf.replace(/\D/g, "") === cpfDigits &&
        u.senha === form.senha
    );

    if (!usuario) {
      alert("CPF ou senha inválidos");
      return;
    }

    setCurrentUser(usuario);
    setOpenServiceAtivado(usuario.banco === "Jonas Bank");
  };

  // LOGOUT
  const logout = () => {
    setCurrentUser(null);
    setActiveTab("dashboard");
    setScoreAnimado(0);
  };

  // PIX
  const enviarPix = () => {
    if (!currentUser) return;
    const valor = Number(pix.valor);
    if (valor <= 0) {
      alert("Digite um valor válido");
      return;
    }
    if (valor > currentUser.saldoConta) {
      alert("Saldo insuficiente");
      return;
    }
    const atualizado = {
      ...currentUser,
      saldoConta: currentUser.saldoConta - valor,
    };
    setCurrentUser(atualizado);
    setUsuarios(
      usuarios.map((u) =>
        u.cpf === currentUser.cpf ? atualizado : u
      )
    );
    alert(`PIX de ${formatCurrency(valor)} enviado para ${pix.chave}`);
    setPix({ chave: "", valor: "" });
  };

  // EMPRÉSTIMO
  const simularEmprestimo = () => {
    const valor = Number(emprestimo.valor);
    if (valor <= 0) {
      setEmprestimoSimulacao(null);
      return;
    }
    const juros = valor * 0.12;
    const total = valor + juros;
    const parcela = total / emprestimo.parcelas;
    setEmprestimoSimulacao({
      valorTotal: total,
      valorParcela: parcela,
    });
  };

  const contratarEmprestimo = () => {
    if (!currentUser) return;

    // Verificar se já possui empréstimo ativo
    if (currentUser.emprestimoAtual) {
      return; // Não permite
    }

    // Verificar se foi negado anteriormente
    if (currentUser.emprestimoNegado) {
      return;
    }

    const valor = Number(emprestimo.valor);
    if (valor <= 0) {
      alert("Digite um valor válido");
      return;
    }
    if (valor > 50000) {
      alert("Máximo permitido: R$ 50.000");
      return;
    }

    // Verificar inadimplência / score
    const score = currentUser.score;
    if (score < 300) {
      const atualizado: Usuario = {
        ...currentUser,
        emprestimoNegado: true,
      };
      setCurrentUser(atualizado);
      setUsuarios(
        usuarios.map((u) =>
          u.cpf === currentUser.cpf ? atualizado : u
        )
      );
      return;
    }

    const taxaJuros = score >= 700 ? 0.08 : score >= 500 ? 0.12 : 0.18;
    const juros = valor * taxaJuros;
    const total = valor + juros;
    const parcela = total / emprestimo.parcelas;

    const atualizado: Usuario = {
      ...currentUser,
      saldoConta: currentUser.saldoConta + valor,
      emprestimoAtual: {
        valorSolicitado: valor,
        parcelas: emprestimo.parcelas,
        taxaJuros: taxaJuros * 100,
        valorTotal: total,
        valorParcela: parcela,
        dataContratacao: new Date().toLocaleDateString("pt-BR"),
        parcelasPagas: 0,
        inadimplente: false,
        mesesInadimplencia: 0,
      },
    };

    setCurrentUser(atualizado);
    setUsuarios(
      usuarios.map((u) =>
        u.cpf === currentUser.cpf ? atualizado : u
      )
    );
    alert("Empréstimo aprovado! Valor creditado na conta.");
    setEmprestimo({ valor: "", parcelas: 1 });
    setEmprestimoSimulacao(null);
  };

  // Simular inadimplência
  const simularInadimplencia = () => {
    if (!currentUser || !currentUser.emprestimoAtual) return;
    const atualizado: Usuario = {
      ...currentUser,
      emprestimoAtual: {
        ...currentUser.emprestimoAtual,
        inadimplente: true,
        mesesInadimplencia:
          currentUser.emprestimoAtual.mesesInadimplencia + 1,
      },
    };
    setCurrentUser(atualizado);
    setUsuarios(
      usuarios.map((u) =>
        u.cpf === currentUser.cpf ? atualizado : u
      )
    );
  };

  // Pagar parcela
  const pagarParcela = () => {
    if (!currentUser || !currentUser.emprestimoAtual) return;
    if (currentUser.saldoConta < currentUser.emprestimoAtual.valorParcela) {
      alert("Saldo insuficiente para pagar a parcela");
      return;
    }
    const novasParcelasPagas =
      currentUser.emprestimoAtual.parcelasPagas + 1;
    const totalParcelas = currentUser.emprestimoAtual.parcelas;
    const atualizado: Usuario = {
      ...currentUser,
      saldoConta:
        currentUser.saldoConta -
        currentUser.emprestimoAtual.valorParcela,
      emprestimoAtual:
        novasParcelasPagas >= totalParcelas
          ? undefined
          : {
              ...currentUser.emprestimoAtual,
              parcelasPagas: novasParcelasPagas,
              inadimplente: false,
              mesesInadimplencia: 0,
            },
      emprestimoNegado: novasParcelasPagas >= totalParcelas ? false : currentUser.emprestimoNegado,
    };
    setCurrentUser(atualizado);
    setUsuarios(
      usuarios.map((u) =>
        u.cpf === currentUser.cpf ? atualizado : u
      )
    );
    if (novasParcelasPagas >= totalParcelas) {
      alert("Parabéns! Empréstimo quitado com sucesso!");
    } else {
      alert(
        `Parcela ${novasParcelasPagas}/${totalParcelas} paga com sucesso!`
      );
    }
  };

  // CONSULTAR SCORE
  const consultarScore = () => {
    if (!currentUser) return;
    setConsultandoScore(true);
    setScoreAnimado(0);

    setTimeout(() => {
      const novoScore = calcularScore(
        currentUser.rendaMensal,
        currentUser.emprestimoAtual
      );
      const atualizado: Usuario = {
        ...currentUser,
        score: novoScore,
        scoreConsultado: true,
      };
      setCurrentUser(atualizado);
      setUsuarios(
        usuarios.map((u) =>
          u.cpf === currentUser.cpf ? atualizado : u
        )
      );
      setConsultandoScore(false);

      // Animação do score
      let current = 0;
      const step = Math.ceil(novoScore / 40);
      const interval = setInterval(() => {
        current += step;
        if (current >= novoScore) {
          current = novoScore;
          clearInterval(interval);
        }
        setScoreAnimado(current);
      }, 30);
    }, 2500);
  };

  // OPEN SERVICE
  const ativarOpenService = () => {
    if (!currentUser) return;
    const atualizado: Usuario = {
      ...currentUser,
      banco: "Jonas Bank",
      saldoConta: currentUser.saldoConta + 600,
      score: currentUser.score > 0 ? Math.min(1000, currentUser.score + 50) : currentUser.score,
    };
    setCurrentUser(atualizado);
    setUsuarios(
      usuarios.map((u) =>
        u.cpf === currentUser.cpf ? atualizado : u
      )
    );
    setOpenServiceAtivado(true);
    alert("Open Service ativado! R$ 600,00 adicionados à sua conta.");
  };

  // Animação de loading do score
  const [loadingDots, setLoadingDots] = useState("");
  useEffect(() => {
    if (consultandoScore) {
      const interval = setInterval(() => {
        setLoadingDots((prev) =>
          prev.length >= 3 ? "" : prev + "."
        );
      }, 400);
      return () => clearInterval(interval);
    }
  }, [consultandoScore]);

  // ==================== TELA DE LOGIN / CADASTRO ====================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center text-white px-4 py-8">
        {/* Background decorations */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#ec0000] opacity-5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#ec0000] opacity-5 rounded-full blur-3xl" />
        </div>

        <div className="bg-[#12151c] p-8 md:p-10 rounded-3xl w-full max-w-lg border border-[#1e2230] shadow-2xl relative z-10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#ec0000] to-[#8b0000] rounded-2xl mb-4 shadow-lg shadow-red-900/30">
              <Landmark size={32} className="text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight">
              BRB <span className="text-[#ec0000]">Digital</span>
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              Plataforma Bancária Digital
            </p>
          </div>

          {/* Tabs Login / Cadastro */}
          <div className="flex bg-[#1a1d26] rounded-2xl p-1 mb-8">
            <button
              onClick={() => {
                setIsLogin(true);
                setCadastroStep(1);
              }}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                isLogin
                  ? "bg-[#ec0000] text-white shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Entrar
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setCadastroStep(1);
              }}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                !isLogin
                  ? "bg-[#ec0000] text-white shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Criar Conta
            </button>
          </div>

          {/* ===== LOGIN ===== */}
          {isLogin && (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 block font-medium">
                  CPF
                </label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={form.cpf}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      cpf: formatCPF(e.target.value),
                    })
                  }
                  className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block font-medium">
                  Senha
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.senha}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        senha: e.target.value,
                      })
                    }
                    className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600 pr-12"
                  />
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                onClick={login}
                className="w-full bg-gradient-to-r from-[#ec0000] to-[#b80000] hover:from-[#d40000] hover:to-[#a00000] transition-all p-4 rounded-2xl font-bold text-white shadow-lg shadow-red-900/30 mt-2"
              >
                Entrar na Conta
              </button>
            </div>
          )}

          {/* ===== CADASTRO ===== */}
          {!isLogin && (
            <div>
              {/* Progress */}
              <div className="flex items-center gap-2 mb-6">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex-1 flex items-center gap-2">
                    <div
                      className={`h-1.5 flex-1 rounded-full transition-all ${
                        cadastroStep >= step
                          ? "bg-[#ec0000]"
                          : "bg-[#2a2d38]"
                      }`}
                    />
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-500 mb-4">
                Etapa {cadastroStep} de 3
              </p>

              {/* Step 1: Dados Pessoais */}
              {cadastroStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <User size={18} className="text-[#ec0000]" />
                    Dados Pessoais
                  </h3>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      placeholder="João da Silva"
                      value={form.nome}
                      onChange={(e) =>
                        setForm({ ...form, nome: e.target.value })
                      }
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        CPF *
                      </label>
                      <input
                        type="text"
                        placeholder="000.000.000-00"
                        value={form.cpf}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            cpf: formatCPF(e.target.value),
                          })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        Data de Nascimento *
                      </label>
                      <input
                        type="date"
                        value={form.dataNascimento}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            dataNascimento: e.target.value,
                          })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Telefone / Celular *
                    </label>
                    <input
                      type="text"
                      placeholder="(00) 00000-0000"
                      value={form.telefone}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          telefone: formatPhone(e.target.value),
                        })
                      }
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      placeholder="joao@email.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (!form.nome || !form.cpf || !form.telefone || !form.email || !form.dataNascimento) {
                        alert("Preencha todos os campos");
                        return;
                      }
                      setCadastroStep(2);
                    }}
                    className="w-full bg-gradient-to-r from-[#ec0000] to-[#b80000] p-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 mt-2"
                  >
                    Próximo <ChevronRight size={18} />
                  </button>
                </div>
              )}

              {/* Step 2: Endereço e Renda */}
              {cadastroStep === 2 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <MapPin size={18} className="text-[#ec0000]" />
                    Endereço e Renda
                  </h3>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        Rua *
                      </label>
                      <input
                        type="text"
                        placeholder="Rua das Flores"
                        value={form.rua}
                        onChange={(e) =>
                          setForm({ ...form, rua: e.target.value })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        Número *
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        value={form.numero}
                        onChange={(e) =>
                          setForm({ ...form, numero: e.target.value })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Bairro *
                    </label>
                    <input
                      type="text"
                      placeholder="Centro"
                      value={form.bairro}
                      onChange={(e) =>
                        setForm({ ...form, bairro: e.target.value })
                      }
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        Cidade *
                      </label>
                      <input
                        type="text"
                        placeholder="São Paulo"
                        value={form.cidade}
                        onChange={(e) =>
                          setForm({ ...form, cidade: e.target.value })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        UF *
                      </label>
                      <select
                        value={form.estado}
                        onChange={(e) =>
                          setForm({ ...form, estado: e.target.value })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white"
                      >
                        <option value="">UF</option>
                        {["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"].map(
                          (uf) => (
                            <option key={uf} value={uf}>
                              {uf}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      CEP *
                    </label>
                    <input
                      type="text"
                      placeholder="00000-000"
                      value={form.cep}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          cep: formatCEP(e.target.value),
                        })
                      }
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        Renda Mensal *
                      </label>
                      <input
                        type="number"
                        placeholder="5000"
                        value={form.rendaMensal}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            rendaMensal: e.target.value,
                          })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block font-medium">
                        Ocupação *
                      </label>
                      <input
                        type="text"
                        placeholder="Engenheiro"
                        value={form.ocupacao}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            ocupacao: e.target.value,
                          })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={() => setCadastroStep(1)}
                      className="flex-1 bg-[#1a1d26] border border-[#2a2d38] p-4 rounded-2xl font-bold text-slate-400 hover:text-white transition-all"
                    >
                      Voltar
                    </button>
                    <button
                      onClick={() => {
                        if (!form.rua || !form.numero || !form.bairro || !form.cidade || !form.estado || !form.cep || !form.rendaMensal || !form.ocupacao) {
                          alert("Preencha todos os campos");
                          return;
                        }
                        setCadastroStep(3);
                      }}
                      className="flex-1 bg-gradient-to-r from-[#ec0000] to-[#b80000] p-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2"
                    >
                      Próximo <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Senha */}
              {cadastroStep === 3 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldCheck size={18} className="text-[#ec0000]" />
                    Segurança da Conta
                  </h3>

                  <div className="bg-[#1a1d26] border border-[#2a2d38] rounded-2xl p-4 mb-2">
                    <p className="text-xs text-slate-400">
                      Sua senha deve ter no mínimo 6 caracteres. Use letras, números e caracteres especiais para maior segurança.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Senha *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={form.senha}
                        onChange={(e) =>
                          setForm({ ...form, senha: e.target.value })
                        }
                        className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600 pr-12"
                      />
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {form.senha && (
                      <div className="mt-2 flex gap-1">
                        {[1, 2, 3, 4].map((level) => {
                          const strength =
                            form.senha.length >= 10
                              ? 4
                              : form.senha.length >= 8
                              ? 3
                              : form.senha.length >= 6
                              ? 2
                              : 1;
                          return (
                            <div
                              key={level}
                              className={`h-1 flex-1 rounded-full ${
                                level <= strength
                                  ? strength <= 1
                                    ? "bg-red-500"
                                    : strength <= 2
                                    ? "bg-orange-400"
                                    : strength <= 3
                                    ? "bg-yellow-400"
                                    : "bg-green-400"
                                  : "bg-[#2a2d38]"
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Confirmar Senha *
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={form.confirmarSenha}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          confirmarSenha: e.target.value,
                        })
                      }
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                    {form.confirmarSenha &&
                      form.senha !== form.confirmarSenha && (
                        <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                          <XCircle size={12} /> As senhas não coincidem
                        </p>
                      )}
                    {form.confirmarSenha &&
                      form.senha === form.confirmarSenha && (
                        <p className="text-green-400 text-xs mt-1 flex items-center gap-1">
                          <CheckCircle2 size={12} /> As senhas coincidem
                        </p>
                      )}
                  </div>

                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={() => setCadastroStep(2)}
                      className="flex-1 bg-[#1a1d26] border border-[#2a2d38] p-4 rounded-2xl font-bold text-slate-400 hover:text-white transition-all"
                    >
                      Voltar
                    </button>
                    <button
                      onClick={cadastrar}
                      className="flex-1 bg-gradient-to-r from-[#ec0000] to-[#b80000] p-4 rounded-2xl font-bold text-white shadow-lg shadow-red-900/30"
                    >
                      Criar Conta
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== PAINEL PRINCIPAL ====================
  return (
    <div className="min-h-screen bg-[#0a0c10] text-white">
      {/* HEADER */}
      <header className="bg-gradient-to-r from-[#ec0000] to-[#8b0000] shadow-2xl shadow-red-900/20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
              <Landmark size={22} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight">
                BRB DIGITAL
              </h1>
              <p className="text-red-200 text-xs hidden sm:block">
                Banco integrado
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-red-200">Bem-vindo</p>
              <h2 className="font-bold text-sm">
                {currentUser.nome.split(" ")[0]}
              </h2>
            </div>
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-bold text-sm">
              {currentUser.nome.charAt(0)}
            </div>
            <button
              onClick={logout}
              className="bg-white/20 hover:bg-white/30 transition-all p-2.5 rounded-xl backdrop-blur"
              title="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* CARDS SUPERIORES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          {/* Saldo */}
          <div className="bg-gradient-to-br from-[#ec0000] to-[#7a0000] rounded-3xl p-6 shadow-xl shadow-red-900/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-red-200 text-sm font-medium">Saldo em Conta</p>
                <h2 className="text-3xl md:text-4xl font-black mt-1">
                  {formatCurrency(currentUser.saldoConta)}
                </h2>
              </div>
              <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center">
                <Wallet size={24} />
              </div>
            </div>
          </div>

          {/* Score */}
          <div className="bg-[#12151c] border border-[#1e2230] rounded-3xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Score de Crédito</p>
                <h2
                  className={`text-3xl md:text-4xl font-black mt-1 ${
                    currentUser.scoreConsultado
                      ? getScoreColor(currentUser.score)
                      : "text-slate-600"
                  }`}
                >
                  {currentUser.scoreConsultado ? currentUser.score : "---"}
                </h2>
                {currentUser.scoreConsultado && (
                  <p className={`text-xs mt-1 font-medium ${getScoreColor(currentUser.score)}`}>
                    {getScoreLabel(currentUser.score)}
                  </p>
                )}
              </div>
              <div className="w-12 h-12 bg-[#1e2230] rounded-2xl flex items-center justify-center">
                <ShieldCheck size={24} className={currentUser.scoreConsultado ? getScoreColor(currentUser.score) : "text-slate-600"} />
              </div>
            </div>
          </div>

          {/* Banco */}
          <div className="bg-[#12151c] border border-[#1e2230] rounded-3xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Banco Vinculado</p>
                <h2 className="text-2xl md:text-3xl font-black mt-1">
                  {currentUser.banco}
                </h2>
              </div>
              <div className="w-12 h-12 bg-[#1e2230] rounded-2xl flex items-center justify-center">
                <Landmark size={24} className="text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        {/* MENU DE NAVEGAÇÃO */}
        <div className="bg-[#12151c] border border-[#1e2230] rounded-2xl p-2 flex flex-wrap gap-2 mb-6 md:mb-8">
          {[
            { id: "dashboard", label: "Dashboard", icon: Layers3 },
            { id: "pix", label: "PIX", icon: Send },
            { id: "emprestimo", label: "Empréstimos", icon: BadgeDollarSign },
            { id: "score", label: "Score", icon: BarChart3 },
            { id: "open", label: "Open Service", icon: Layers3 },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 md:px-5 py-3 rounded-xl font-bold text-sm transition-all ${
                activeTab === id
                  ? "bg-[#ec0000] text-white shadow-lg shadow-red-900/30"
                  : "text-slate-400 hover:text-white hover:bg-[#1a1d26]"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* ===== DASHBOARD ===== */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#12151c] border border-[#1e2230] p-6 md:p-8 rounded-3xl">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                <User size={20} className="text-[#ec0000]" />
                Dados do Usuário
              </h2>
              <div className="space-y-3">
                {[
                  { label: "Nome Completo", value: currentUser.nome },
                  { label: "CPF", value: currentUser.cpf },
                  { label: "E-mail", value: currentUser.email },
                  { label: "Telefone", value: currentUser.telefone },
                  {
                    label: "Data de Nascimento",
                    value: currentUser.dataNascimento
                      ? new Date(
                          currentUser.dataNascimento + "T00:00:00"
                        ).toLocaleDateString("pt-BR")
                      : "",
                  },
                  {
                    label: "Endereço",
                    value: `${currentUser.endereco.rua}, ${currentUser.endereco.numero} - ${currentUser.endereco.bairro}, ${currentUser.endereco.cidade}/${currentUser.endereco.estado}`,
                  },
                  { label: "CEP", value: currentUser.endereco.cep },
                  {
                    label: "Renda Mensal",
                    value: formatCurrency(currentUser.rendaMensal),
                  },
                  { label: "Ocupação", value: currentUser.ocupacao },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]"
                  >
                    <p className="text-slate-500 text-xs font-medium">{label}</p>
                    <h3 className="font-bold text-sm mt-0.5">{value}</h3>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-[#12151c] border border-[#1e2230] p-6 md:p-8 rounded-3xl">
                <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                  <CreditCard size={20} className="text-[#ec0000]" />
                  Serviços Ativos
                </h2>
                <div className="space-y-3">
                  <div className="bg-[#1a1d26] p-4 rounded-2xl flex justify-between items-center border border-[#1e2230]">
                    <span className="font-medium">Conta Ativa</span>
                    <CheckCircle2 className="text-green-400" size={20} />
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl flex justify-between items-center border border-[#1e2230]">
                    <span className="font-medium">Cartão Virtual</span>
                    <CreditCard className="text-blue-400" size={20} />
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl flex justify-between items-center border border-[#1e2230]">
                    <span className="font-medium">PIX</span>
                    <Send className="text-cyan-400" size={20} />
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl flex justify-between items-center border border-[#1e2230]">
                    <span className="font-medium">Open Finance</span>
                    {openServiceAtivado ? (
                      <CheckCircle2 className="text-green-400" size={20} />
                    ) : (
                      <Layers3 className="text-slate-600" size={20} />
                    )}
                  </div>
                </div>
              </div>

              {/* Status do Empréstimo */}
              {currentUser.emprestimoAtual && (
                <div
                  className={`p-6 md:p-8 rounded-3xl border ${
                    currentUser.emprestimoAtual.inadimplente
                      ? "bg-red-950/30 border-red-900/50"
                      : "bg-[#12151c] border-[#1e2230]"
                  }`}
                >
                  <h2
                    className={`text-xl font-black mb-4 flex items-center gap-2 ${
                      currentUser.emprestimoAtual.inadimplente
                        ? "text-red-400"
                        : ""
                    }`}
                  >
                    {currentUser.emprestimoAtual.inadimplente ? (
                      <AlertTriangle size={20} className="text-red-400" />
                    ) : (
                      <BadgeDollarSign size={20} className="text-[#ec0000]" />
                    )}
                    {currentUser.emprestimoAtual.inadimplente
                      ? "Inadimplência Detectada"
                      : "Empréstimo Ativo"}
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#1a1d26] p-3 rounded-xl">
                      <p className="text-slate-500 text-xs">Valor Total</p>
                      <p className="font-bold text-sm">
                        {formatCurrency(
                          currentUser.emprestimoAtual.valorTotal
                        )}
                      </p>
                    </div>
                    <div className="bg-[#1a1d26] p-3 rounded-xl">
                      <p className="text-slate-500 text-xs">Parcelas</p>
                      <p className="font-bold text-sm">
                        {currentUser.emprestimoAtual.parcelasPagas}/
                        {currentUser.emprestimoAtual.parcelas}
                      </p>
                    </div>
                    <div className="bg-[#1a1d26] p-3 rounded-xl">
                      <p className="text-slate-500 text-xs">Valor Parcela</p>
                      <p className="font-bold text-sm">
                        {formatCurrency(
                          currentUser.emprestimoAtual.valorParcela
                        )}
                      </p>
                    </div>
                    <div className="bg-[#1a1d26] p-3 rounded-xl">
                      <p className="text-slate-500 text-xs">Taxa</p>
                      <p className="font-bold text-sm">
                        {currentUser.emprestimoAtual.taxaJuros}% a.m.
                      </p>
                    </div>
                  </div>
                  {currentUser.emprestimoAtual.inadimplente && (
                    <div className="mt-4 bg-red-900/30 border border-red-800/50 rounded-xl p-3">
                      <p className="text-red-300 text-sm font-medium">
                        ⚠️ {currentUser.emprestimoAtual.mesesInadimplencia}{" "}
                        mês(es) de atraso detectado(s)
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===== PIX ===== */}
        {activeTab === "pix" && (
          <div className="max-w-xl mx-auto">
            <div className="bg-[#12151c] border border-[#1e2230] p-6 md:p-8 rounded-3xl">
              <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
                <Send size={22} className="text-[#ec0000]" />
                Transferência PIX
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block font-medium">
                    Chave PIX (CPF, celular ou email)
                  </label>
                  <input
                    type="text"
                    placeholder="Digite a chave PIX do destinatário"
                    value={pix.chave}
                    onChange={(e) =>
                      setPix({ ...pix, chave: e.target.value })
                    }
                    className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 mb-1 block font-medium">
                    Valor
                  </label>
                  <input
                    type="number"
                    placeholder="0,00"
                    value={pix.valor}
                    onChange={(e) =>
                      setPix({ ...pix, valor: e.target.value })
                    }
                    className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                  />
                </div>

                <button
                  onClick={enviarPix}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 transition-all px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-900/30"
                >
                  <Send size={18} />
                  Enviar PIX
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== EMPRÉSTIMO ===== */}
        {activeTab === "emprestimo" && (
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Mensagem de inadimplência */}
            {currentUser.emprestimoAtual?.inadimplente && (
              <div className="bg-red-950/40 border border-red-800/50 rounded-3xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-red-900/50 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <AlertTriangle size={24} className="text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-red-400">
                      Inadimplência Detectada
                    </h3>
                    <p className="text-red-300 text-sm mt-1">
                      Você possui {currentUser.emprestimoAtual.mesesInadimplencia}{" "}
                      mês(es) de atraso no pagamento do seu empréstimo. Regularize
                      sua situação para voltar a ter acesso ao crédito.
                    </p>
                    <div className="mt-3 bg-red-900/30 rounded-xl p-3 space-y-1">
                      <p className="text-sm">
                        <span className="text-red-400">Dívida Pendente:</span>{" "}
                        <span className="font-bold text-white">
                          {formatCurrency(
                            currentUser.emprestimoAtual.valorTotal -
                              currentUser.emprestimoAtual.valorParcela *
                                currentUser.emprestimoAtual.parcelasPagas
                          )}
                        </span>
                      </p>
                      <p className="text-sm">
                        <span className="text-red-400">Parcelas em Atraso:</span>{" "}
                        <span className="font-bold text-white">
                          {currentUser.emprestimoAtual.mesesInadimplencia}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Empréstimo Negado */}
            {currentUser.emprestimoNegado && !currentUser.emprestimoAtual && (
              <div className="bg-red-950/40 border border-red-800/50 rounded-3xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-red-900/50 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <XCircle size={24} className="text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-red-400">
                      Empréstimo Negado
                    </h3>
                    <p className="text-red-300 text-sm mt-1">
                      Seu pedido de empréstimo foi negado devido ao seu score de
                      crédito estar abaixo do mínimo necessário. Melhore seu score
                      para tentar novamente.
                    </p>
                    <div className="mt-3 bg-red-900/30 rounded-xl p-3">
                      <p className="text-sm">
                        <span className="text-red-400">Score Atual:</span>{" "}
                        <span className="font-bold text-white">
                          {currentUser.scoreConsultado
                            ? currentUser.score
                            : "Não consultado"}
                        </span>
                      </p>
                      <p className="text-sm mt-1">
                        <span className="text-red-400">Score Mínimo:</span>{" "}
                        <span className="font-bold text-white">300 pontos</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Já possui empréstimo ativo */}
            {currentUser.emprestimoAtual && (
              <div className="bg-[#12151c] border border-[#1e2230] rounded-3xl p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-yellow-500/15 rounded-xl flex items-center justify-center">
                    <Info size={20} className="text-yellow-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black">Empréstimo em Andamento</h2>
                    <p className="text-slate-400 text-xs">
                      Você já possui um empréstimo ativo. Não é possível solicitar
                      um novo até quitar o atual.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]">
                    <p className="text-slate-500 text-xs font-medium">Valor Solicitado</p>
                    <p className="font-bold text-lg mt-1">
                      {formatCurrency(
                        currentUser.emprestimoAtual.valorSolicitado
                      )}
                    </p>
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]">
                    <p className="text-slate-500 text-xs font-medium">Valor Total com Juros</p>
                    <p className="font-bold text-lg mt-1">
                      {formatCurrency(currentUser.emprestimoAtual.valorTotal)}
                    </p>
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]">
                    <p className="text-slate-500 text-xs font-medium">Parcelas</p>
                    <p className="font-bold text-lg mt-1">
                      {currentUser.emprestimoAtual.parcelasPagas} /{" "}
                      {currentUser.emprestimoAtual.parcelas}x
                    </p>
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]">
                    <p className="text-slate-500 text-xs font-medium">Valor da Parcela</p>
                    <p className="font-bold text-lg mt-1">
                      {formatCurrency(currentUser.emprestimoAtual.valorParcela)}
                    </p>
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]">
                    <p className="text-slate-500 text-xs font-medium">Taxa de Juros</p>
                    <p className="font-bold text-lg mt-1">
                      {currentUser.emprestimoAtual.taxaJuros}% a.m.
                    </p>
                  </div>
                  <div className="bg-[#1a1d26] p-4 rounded-2xl border border-[#1e2230]">
                    <p className="text-slate-500 text-xs font-medium">Data de Contratação</p>
                    <p className="font-bold text-lg mt-1">
                      {currentUser.emprestimoAtual.dataContratacao}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Progresso do Pagamento</span>
                    <span>
                      {Math.round(
                        (currentUser.emprestimoAtual.parcelasPagas /
                          currentUser.emprestimoAtual.parcelas) *
                          100
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-3 bg-[#1a1d26] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#ec0000] to-[#ff4444] rounded-full transition-all"
                      style={{
                        width: `${
                          (currentUser.emprestimoAtual.parcelasPagas /
                            currentUser.emprestimoAtual.parcelas) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* Dívida Pendente */}
                <div className="bg-[#1a1d26] border border-[#1e2230] rounded-2xl p-4 mb-6">
                  <p className="text-slate-400 text-sm">Dívida Pendente</p>
                  <p className="text-2xl font-black text-[#ec0000] mt-1">
                    {formatCurrency(
                      currentUser.emprestimoAtual.valorTotal -
                        currentUser.emprestimoAtual.valorParcela *
                          currentUser.emprestimoAtual.parcelasPagas
                    )}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={pagarParcela}
                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 transition-all p-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2"
                  >
                    <BadgeDollarSign size={18} />
                    Pagar Parcela
                  </button>
                  <button
                    onClick={simularInadimplencia}
                    className="bg-[#1a1d26] border border-[#2a2d38] hover:border-red-900 transition-all p-4 rounded-2xl font-bold text-slate-400 hover:text-red-400 text-sm"
                    title="Simular inadimplência (para teste)"
                  >
                    <AlertTriangle size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* Formulário de novo empréstimo */}
            {!currentUser.emprestimoAtual && !currentUser.emprestimoNegado && (
              <div className="bg-[#12151c] border border-[#1e2230] p-6 md:p-8 rounded-3xl">
                <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
                  <BadgeDollarSign size={22} className="text-[#ec0000]" />
                  Crédito Pessoal
                </h2>
                <p className="text-slate-400 text-sm mb-6">
                  Solicite até R$ 50.000,00 com as melhores taxas do mercado.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Valor do Empréstimo
                    </label>
                    <input
                      type="number"
                      placeholder="Valor até R$ 50.000"
                      value={emprestimo.valor}
                      onChange={(e) => {
                        setEmprestimo({
                          ...emprestimo,
                          valor: e.target.value,
                        });
                        simularEmprestimo();
                      }}
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Número de Parcelas
                    </label>
                    <select
                      value={emprestimo.parcelas}
                      onChange={(e) => {
                        setEmprestimo({
                          ...emprestimo,
                          parcelas: Number(e.target.value),
                        });
                        setTimeout(simularEmprestimo, 0);
                      }}
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-[#ec0000] transition-all outline-none text-white"
                    >
                      {[...Array(24)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}x
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Simulação */}
                  {emprestimoSimulacao && Number(emprestimo.valor) > 0 && (
                    <div className="bg-[#1a1d26] border border-[#2a2d38] rounded-2xl p-4 space-y-2">
                      <p className="text-xs text-slate-400 font-medium mb-3">
                        Simulação do Empréstimo
                      </p>
                      <div className="flex justify-between">
                        <span className="text-slate-400 text-sm">Valor Solicitado</span>
                        <span className="font-bold text-sm">
                          {formatCurrency(Number(emprestimo.valor))}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 text-sm">Taxa de Juros</span>
                        <span className="font-bold text-sm">
                          {currentUser.score >= 700
                            ? "8%"
                            : currentUser.score >= 500
                            ? "12%"
                            : currentUser.score >= 300
                            ? "18%"
                            : "—"}{" "}
                          a.m.
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 text-sm">Valor Total</span>
                        <span className="font-bold text-sm">
                          {formatCurrency(emprestimoSimulacao.valorTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#2a2d38] pt-2">
                        <span className="text-slate-400 text-sm">
                          {emprestimo.parcelas}x de
                        </span>
                        <span className="font-bold text-[#ec0000]">
                          {formatCurrency(emprestimoSimulacao.valorParcela)}
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={contratarEmprestimo}
                    className="w-full bg-gradient-to-r from-[#ec0000] to-[#b80000] hover:from-[#d40000] hover:to-[#a00000] transition-all px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
                  >
                    <BadgeDollarSign size={18} />
                    Contratar Empréstimo
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== SCORE ===== */}
        {activeTab === "score" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-[#12151c] border border-[#1e2230] p-6 md:p-8 rounded-3xl">
              <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
                <BarChart3 size={22} className="text-[#ec0000]" />
                Score de Crédito
              </h2>
              <p className="text-slate-400 text-sm mb-8">
                Consulte seu score e descubra como os bancos avaliam seu perfil
                creditício.
              </p>

              {/* Score Visual */}
              <div className="bg-[#1a1d26] border border-[#1e2230] rounded-3xl p-8 mb-8">
                {consultandoScore ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 border-4 border-[#ec0000] border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-300 font-medium">
                      Consultando seu score{loadingDots}
                    </p>
                    <p className="text-slate-500 text-sm mt-1">
                      Analisando seu perfil financeiro
                    </p>
                  </div>
                ) : currentUser.scoreConsultado ? (
                  <div className="text-center">
                    {/* Score Circle */}
                    <div className="relative w-48 h-48 mx-auto mb-6">
                      <svg
                        className="w-48 h-48 transform -rotate-90"
                        viewBox="0 0 200 200"
                      >
                        <circle
                          cx="100"
                          cy="100"
                          r="85"
                          fill="none"
                          stroke="#1e2230"
                          strokeWidth="12"
                        />
                        <circle
                          cx="100"
                          cy="100"
                          r="85"
                          fill="none"
                          stroke={
                            currentUser.score < 300
                              ? "#ef4444"
                              : currentUser.score < 500
                              ? "#fb923c"
                              : currentUser.score < 700
                              ? "#facc15"
                              : currentUser.score < 850
                              ? "#4ade80"
                              : "#34d399"
                          }
                          strokeWidth="12"
                          strokeDasharray={`${
                            (scoreAnimado / 1000) * 534
                          } 534`}
                          strokeLinecap="round"
                          className="transition-all duration-1000"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span
                          className={`text-5xl font-black ${getScoreColor(
                            currentUser.score
                          )}`}
                        >
                          {scoreAnimado}
                        </span>
                        <span className="text-slate-400 text-sm">de 1000</span>
                      </div>
                    </div>

                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${
                        currentUser.score < 300
                          ? "bg-red-500/15 text-red-400"
                          : currentUser.score < 500
                          ? "bg-orange-500/15 text-orange-400"
                          : currentUser.score < 700
                          ? "bg-yellow-500/15 text-yellow-400"
                          : currentUser.score < 850
                          ? "bg-green-500/15 text-green-400"
                          : "bg-emerald-500/15 text-emerald-400"
                      }`}
                    >
                      {currentUser.score < 300 ? (
                        <XCircle size={16} />
                      ) : currentUser.score < 700 ? (
                        <AlertTriangle size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      {getScoreLabel(currentUser.score)}
                    </div>

                    {/* Score Bar */}
                    <div className="mt-8">
                      <div className="flex justify-between text-xs text-slate-500 mb-2">
                        <span>0</span>
                        <span>250</span>
                        <span>500</span>
                        <span>750</span>
                        <span>1000</span>
                      </div>
                      <div className="h-3 bg-[#252a34] rounded-full overflow-hidden relative">
                        <div className="absolute inset-0 flex">
                          <div className="flex-1 bg-red-500/20" />
                          <div className="flex-1 bg-orange-500/20" />
                          <div className="flex-1 bg-yellow-500/20" />
                          <div className="flex-1 bg-green-500/20" />
                        </div>
                        <div
                          className={`h-full ${getScoreBarColor(
                            currentUser.score
                          )} rounded-full transition-all duration-1000`}
                          style={{
                            width: `${(scoreAnimado / 1000) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 mx-auto mb-4 bg-[#252a34] rounded-full flex items-center justify-center">
                      <BarChart3 size={32} className="text-slate-600" />
                    </div>
                    <p className="text-slate-400 font-medium">
                      Score não consultado
                    </p>
                    <p className="text-slate-600 text-sm mt-1">
                      Clique no botão abaixo para consultar
                    </p>
                  </div>
                )}
              </div>

              {/* Botão de Consulta */}
              <button
                onClick={consultarScore}
                disabled={consultandoScore}
                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                  consultandoScore
                    ? "bg-[#252a34] text-slate-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-[#ec0000] to-[#b80000] hover:from-[#d40000] hover:to-[#a00000] text-white shadow-lg shadow-red-900/30"
                }`}
              >
                {consultandoScore ? (
                  <>
                    <div className="w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
                    Consultando{loadingDots}
                  </>
                ) : (
                  <>
                    <TrendingUp size={18} />
                    {currentUser.scoreConsultado
                      ? "Consultar Novamente"
                      : "Fazer Consulta"}
                  </>
                )}
              </button>

              {/* Detalhes do Score */}
              {currentUser.scoreConsultado && (
                <div className="mt-8 space-y-4">
                  <h3 className="font-bold text-lg">Detalhes da Análise</h3>

                  <div className="space-y-3">
                    <div className="bg-[#1a1d26] border border-[#1e2230] p-4 rounded-2xl">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-400 text-sm">Renda Mensal</span>
                        <span className="font-bold text-sm">
                          {formatCurrency(currentUser.rendaMensal)}
                        </span>
                      </div>
                      <div className="h-2 bg-[#252a34] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              (currentUser.rendaMensal / 15000) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="bg-[#1a1d26] border border-[#1e2230] p-4 rounded-2xl">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-400 text-sm">
                          Histórico de Pagamentos
                        </span>
                        <span
                          className={`font-bold text-sm ${
                            currentUser.emprestimoAtual?.inadimplente
                              ? "text-red-400"
                              : "text-green-400"
                          }`}
                        >
                          {currentUser.emprestimoAtual?.inadimplente
                            ? "Negativo"
                            : "Positivo"}
                        </span>
                      </div>
                      <div className="h-2 bg-[#252a34] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            currentUser.emprestimoAtual?.inadimplente
                              ? "bg-red-500"
                              : "bg-green-500"
                          }`}
                          style={{
                            width: currentUser.emprestimoAtual?.inadimplente
                              ? "30%"
                              : "90%",
                          }}
                        />
                      </div>
                    </div>

                    <div className="bg-[#1a1d26] border border-[#1e2230] p-4 rounded-2xl">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-400 text-sm">
                          Relacionamento Bancário
                        </span>
                        <span className="font-bold text-sm text-green-400">
                          Ativo
                        </span>
                      </div>
                      <div className="h-2 bg-[#252a34] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full"
                          style={{ width: "80%" }}
                        />
                      </div>
                    </div>

                    {currentUser.emprestimoAtual && (
                      <div className="bg-[#1a1d26] border border-[#1e2230] p-4 rounded-2xl">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-slate-400 text-sm">
                            Empréstimo Ativo
                          </span>
                          <span className="font-bold text-sm text-yellow-400">
                            Em andamento
                          </span>
                        </div>
                        <div className="h-2 bg-[#252a34] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-500 rounded-full"
                            style={{
                              width: `${
                                (currentUser.emprestimoAtual.parcelasPagas /
                                  currentUser.emprestimoAtual.parcelas) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dicas */}
                  <div className="bg-[#1a1d26] border border-[#1e2230] rounded-2xl p-4">
                    <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                      <TrendingUp size={16} className="text-[#ec0000]" />
                      Como melhorar seu score
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-400">
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          size={14}
                          className="text-green-400 mt-0.5 flex-shrink-0"
                        />
                        Pague suas contas em dia
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          size={14}
                          className="text-green-400 mt-0.5 flex-shrink-0"
                        />
                        Mantenha um bom relacionamento bancário
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          size={14}
                          className="text-green-400 mt-0.5 flex-shrink-0"
                        />
                        Evite atrasos em pagamentos de empréstimos
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2
                          size={14}
                          className="text-green-400 mt-0.5 flex-shrink-0"
                        />
                        Aumente sua renda comprovada
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===== OPEN SERVICE ===== */}
        {activeTab === "open" && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-[#12151c] border border-[#1e2230] p-6 md:p-8 rounded-3xl">
              <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
                <Layers3 size={22} className="text-purple-400" />
                Open Service
              </h2>
              <p className="text-slate-400 text-sm mb-6">
                Conecte sua conta a outros bancos e serviços financeiros.
              </p>

              {!openServiceAtivado ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      Telefone
                    </label>
                    <input
                      type="text"
                      placeholder="(00) 00000-0000"
                      defaultValue={currentUser.telefone}
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-purple-500 transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1 block font-medium">
                      CEP
                    </label>
                    <input
                      type="text"
                      placeholder="00000-000"
                      defaultValue={currentUser.endereco.cep}
                      className="w-full p-4 rounded-2xl bg-[#1a1d26] border border-[#2a2d38] focus:border-purple-500 transition-all outline-none text-white placeholder-slate-600"
                    />
                  </div>

                  <div className="bg-[#1a1d26] border border-[#2a2d38] rounded-2xl p-4">
                    <p className="text-xs text-slate-400 mb-2 font-medium">
                      Termos e Condições
                    </p>
                    <textarea
                      placeholder="Ao ativar o Open Service, você concorda em compartilhar seus dados financeiros com instituições parceiras..."
                      className="w-full bg-transparent outline-none text-slate-300 text-sm h-24 resize-none"
                      readOnly
                    />
                  </div>

                  <button
                    onClick={ativarOpenService}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all px-8 py-4 rounded-2xl font-bold shadow-lg shadow-purple-900/30"
                  >
                    Ativar Open Service
                  </button>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-purple-700/30 to-indigo-700/30 border border-purple-700/30 p-8 rounded-3xl text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-purple-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={32} className="text-purple-400" />
                  </div>
                  <h3 className="text-2xl font-black mb-2">
                    Jonas Bank Conectado
                  </h3>
                  <p className="text-slate-300">
                    Sua conta está vinculada ao Jonas Bank
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="bg-[#1a1d26] p-4 rounded-2xl">
                      <p className="text-slate-400 text-xs">Bônus Recebido</p>
                      <p className="font-bold text-green-400 text-lg">
                        + R$ 600,00
                      </p>
                    </div>
                    <div className="bg-[#1a1d26] p-4 rounded-2xl">
                      <p className="text-slate-400 text-xs">Status</p>
                      <p className="font-bold text-green-400 text-lg">Ativo</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1e2230] mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-6 text-center">
          <p className="text-slate-600 text-xs">
            BRB Digital © 2026 — Plataforma Bancária Digital. Todos os direitos
            reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
