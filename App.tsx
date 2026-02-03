
import React, { useState } from 'react';
import { LogIn, User, Phone, FileText, Camera, CheckCircle, Download, Loader2, ArrowLeft, Zap } from 'lucide-react';
import { AppStep, Seller, ClientData, ProposalData, BillAnalysis } from './types';
import { analyzeEnergyBill } from './services/geminiService';
import { syncWithCRM } from './services/crmService';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form States
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [billImage, setBillImage] = useState<string | null>(null);
  
  // Data States
  const [seller, setSeller] = useState<Seller | null>(null);
  const [proposal, setProposal] = useState<ProposalData | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login && password) {
      setSeller({ login, name: login.includes('@') ? login.split('@')[0].toUpperCase() : login.toUpperCase() });
      setStep('form');
    }
  };

  const fillDemoData = () => {
    setLogin('vendedor.solar@demo.com');
    setPassword('demo123');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBillImage((reader.result as string).split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billImage || !clientName || !clientPhone || !seller) {
      setError("Preencha todos os campos e tire a foto da conta.");
      return;
    }

    setLoading(true);
    setError(null);
    setStep('processing');

    try {
      const analysis = await analyzeEnergyBill(billImage);
      
      const newProposal: ProposalData = {
        client: { name: clientName, phone: clientPhone },
        seller: seller,
        analysis: analysis,
        date: new Date().toLocaleDateString('pt-BR')
      };

      await syncWithCRM(newProposal);

      setProposal(newProposal);
      setStep('proposal');
    } catch (err) {
      setError("Erro ao processar proposta. Verifique a imagem da conta.");
      setStep('form');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setClientName('');
    setClientPhone('');
    setBillImage(null);
    setStep('form');
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 max-w-md mx-auto">
      {/* Header */}
      <header className="w-full py-6 flex flex-col items-center">
        <div className="bg-orange-500 p-3 rounded-2xl shadow-lg shadow-orange-200 mb-2">
          <Zap className="text-white w-8 h-8 fill-current" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">SolarGen</h1>
        <p className="text-slate-500 text-sm italic font-medium">Automação de Vendas 3.0</p>
      </header>

      {/* Step: Login */}
      {step === 'login' && (
        <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          <form onSubmit={handleLogin} className="w-full bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-700">Acesso Restrito</h2>
              <p className="text-xs text-slate-400">Entre com suas credenciais de vendedor CRM.</p>
            </div>
            
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Login / E-mail"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
              />
            </div>
            <div className="relative">
              <LogIn className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input 
                type="password" 
                placeholder="Senha"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-xl font-semibold hover:bg-slate-800 transition-colors shadow-lg active:scale-95 duration-150">
              Entrar no Sistema
            </button>

            <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-4 text-slate-300 text-[10px] font-bold uppercase tracking-widest">ou</span>
                <div className="flex-grow border-t border-slate-100"></div>
            </div>

            <button 
              type="button"
              onClick={fillDemoData}
              className="w-full border-2 border-slate-100 text-slate-500 py-3 rounded-xl font-medium hover:bg-slate-50 transition-colors text-sm flex items-center justify-center gap-2"
            >
              Acesso Rápido (Demo)
            </button>
          </form>
          <p className="text-center mt-6 text-[10px] text-slate-400 px-8">
            Para fins de demonstração, qualquer login e senha inseridos serão validados para acesso ao formulário.
          </p>
        </div>
      )}

      {/* Step: Form Capture */}
      {step === 'form' && (
        <form onSubmit={handleGenerateProposal} className="w-full bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-slate-700">Novo Cliente</h2>
            <span className="text-xs font-medium px-3 py-1 bg-orange-100 rounded-full text-orange-600">ID: {seller?.name}</span>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Nome Completo do Cliente"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
              <input 
                type="tel" 
                placeholder="Telefone (WhatsApp)"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                required
              />
            </div>

            <div className="pt-2">
              <label className={`flex flex-col items-center justify-center w-full h-44 border-2 border-dashed rounded-3xl cursor-pointer transition-all ${billImage ? 'border-green-400 bg-green-50 shadow-inner' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}>
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {billImage ? (
                    <>
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2 shadow-lg shadow-green-200">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                      <p className="text-sm text-green-700 font-bold">Conta Digitalizada!</p>
                      <p className="text-xs text-green-500 font-medium mt-1">Clique para substituir</p>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                        <Camera className="w-6 h-6 text-slate-500" />
                      </div>
                      <p className="text-sm text-slate-600 font-bold">Foto da Conta de Luz</p>
                      <p className="text-xs text-slate-400 text-center mt-1 px-6 leading-tight">Certifique-se que o gráfico de consumo esteja visível</p>
                    </>
                  )}
                </div>
                <input type="file" className="hidden" accept="image/*" capture="environment" onChange={handleImageChange} />
              </label>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 p-3 rounded-xl border border-red-100 flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <p className="text-red-600 text-[11px] font-bold uppercase">{error}</p>
            </div>
          )}

          <button type="submit" className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 flex items-center justify-center gap-2 active:scale-95">
            Gerar Proposta Instantânea
          </button>
        </form>
      )}

      {/* Step: Processing */}
      {step === 'processing' && (
        <div className="w-full bg-white p-10 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center text-center space-y-6 animate-pulse">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap className="w-6 h-6 text-orange-200 fill-current" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">IA lendo a fatura...</h2>
            <p className="text-slate-500 text-sm mt-2 px-4 leading-relaxed">
              Estamos extraindo consumo médio, custos e integrando com seu CRM em tempo real.
            </p>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden shadow-inner">
            <div className="bg-gradient-to-r from-orange-400 to-orange-600 h-full animate-[progress_2s_ease-in-out_infinite]" style={{ width: '60%' }}></div>
          </div>
        </div>
      )}

      {/* Step: Proposal Display */}
      {step === 'proposal' && proposal && (
        <div className="w-full space-y-4 animate-in fade-in zoom-in-95 duration-500">
          <div id="proposal-content" className="w-full bg-white p-6 rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative">
            {/* Watermark/BG Decor */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-orange-50 rounded-full blur-3xl opacity-50" />
            
            <div className="flex justify-between items-start mb-8 relative border-b border-slate-50 pb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tighter">STUDIO SOLAR</h2>
                <p className="text-orange-500 text-[10px] font-black uppercase tracking-[0.2em]">Proposta de Viabilidade</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] text-slate-400 font-bold uppercase">Data de Emissão</p>
                <p className="text-xs font-bold text-slate-700">{proposal.date}</p>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-5 mb-6 shadow-lg shadow-slate-200">
                <p className="text-[10px] text-slate-400 uppercase font-bold mb-3 tracking-widest">Resumo do Investimento</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Consumo Médio</p>
                    <p className="text-xl font-black text-white">{proposal.analysis.averageConsumption} <span className="text-[10px] font-normal opacity-50">kWh</span></p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Custo Mensal</p>
                    <p className="text-xl font-black text-white">R$ {proposal.analysis.monthlyCost.toFixed(2)}</p>
                  </div>
                </div>
            </div>

            <div className="space-y-4 relative">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <div className="w-4 h-1 bg-orange-500 rounded-full" /> 
                  Engenharia Sugerida
              </h3>
              
              <div className="flex items-center gap-4 bg-orange-50/50 p-4 rounded-2xl border border-orange-100/50 backdrop-blur-sm">
                <div className="bg-orange-500 p-2.5 rounded-xl text-white shadow-lg shadow-orange-200">
                  <Zap className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <p className="text-sm font-black text-slate-800">{proposal.analysis.suggestedSystemSize.toFixed(2)} kWp de Potência</p>
                  <p className="text-xs text-orange-600 font-semibold">{proposal.analysis.estimatedPanels} Módulos Monocristalinos</p>
                </div>
              </div>

              <div className="bg-green-500 rounded-2xl p-5 text-white shadow-lg shadow-green-100">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Economia Anual Estimada</p>
                </div>
                <p className="text-2xl font-black">R$ {(proposal.analysis.estimatedSavings * 12).toLocaleString('pt-BR')}</p>
                <p className="text-[10px] mt-1 font-medium opacity-80">Baseado em tarifa média de {proposal.analysis.provider}</p>
              </div>

              <div className="p-4 border border-slate-100 rounded-2xl flex justify-between items-center bg-slate-50/30">
                <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-slate-400" />
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tighter">Payback Estimado</p>
                </div>
                <p className="text-sm font-black text-slate-800">{proposal.analysis.paybackYears.toFixed(1)} ANOS</p>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-dashed border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-black text-slate-400 text-xs uppercase">
                    {proposal.seller.name[0]}
                </div>
                <div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Consultor Autorizado</p>
                    <p className="text-[11px] font-bold text-slate-800">{proposal.seller.name}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-slate-100 px-3 py-1 rounded-full inline-block">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">ID: SOLAR-{Math.floor(Math.random() * 9000) + 1000}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button 
              onClick={() => window.print()} 
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-slate-200 active:scale-95 transition-transform"
            >
              <Download className="w-4 h-4" /> Baixar PDF da Proposta
            </button>
            <button 
              onClick={reset}
              className="w-full bg-white text-slate-500 py-3 rounded-2xl font-bold text-sm hover:text-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Fazer novo orçamento
            </button>
          </div>
          
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-[10px] text-slate-500 font-medium leading-tight">
                Venda associada ao CRM para o cliente <span className="font-bold">{proposal.client.name}</span> e vinculada ao vendedor <span className="font-bold">{proposal.seller.name}</span>.
              </p>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="mt-auto py-8 text-center">
        <p className="text-[9px] text-slate-300 font-black tracking-[0.3em] uppercase mb-1">Empowered by AI Gemini</p>
        <p className="text-[10px] text-slate-300 font-medium italic opacity-50">SolarGen Solutions CRM v4.2.0</p>
      </footer>

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        @media print {
          body * { visibility: hidden; background: white !important; }
          #proposal-content, #proposal-content * { visibility: visible; }
          #proposal-content { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100%; 
            border: none; 
            box-shadow: none;
            padding: 40px;
          }
        }
      `}</style>
    </div>
  );
};

export default App;
