import React, { useState, useEffect, useRef } from 'react';
import { 
  Radio, 
  Eye, 
  Gift, 
  DollarSign, 
  Users, 
  MessageSquare, 
  Trophy, 
  Save, 
  Check, 
  Loader2, 
  Sparkles, 
  Wifi, 
  WifiOff, 
  AlertCircle,
  HelpCircle,
  Power
} from 'lucide-react';
import { formatNumber, formatCurrency } from '../utils/formatters';

// Componente para animar a transição/pulso de valores numéricos
function AnimatedNumber({ value, formatter = (v) => v, className = '' }) {
  const [pulsing, setPulsing] = useState(false);
  const prevRef = useRef(value);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setPulsing(true);
      const timer = setTimeout(() => setPulsing(false), 300);
      return () => clearTimeout(timer);
    }
  }, [value]);

  return (
    <span
      className={`inline-block transition-transform duration-300 ease-out ${
        pulsing ? 'scale-110' : 'scale-100'
      } ${className}`}
    >
      {formatter(value)}
    </span>
  );
}

export default function RealtimePanel({
  realtimeData = {},
  connectionStatus = 'disconnected',
  isConnected = false,
  onConnect,
  onDisconnect,
  onSync,
  activeLiveId
}) {
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('tiktok_recent_user') || realtimeData?.username || '';
  });
  const [syncStatus, setSyncStatus] = useState(null); // 'idle' | 'syncing' | 'success' | 'error'
  const [syncError, setSyncError] = useState('');
  const chatScrollRef = useRef(null);

  // Manter o chat auto-scrollado até o final a cada nova mensagem
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [realtimeData?.comments]);

  // Se o hook atualizar o username conectado
  useEffect(() => {
    if (realtimeData?.username && isConnected) {
      setUsername(realtimeData.username);
    }
  }, [realtimeData?.username, isConnected]);

  const handleConnectSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || connectionStatus === 'connecting') return;
    let clean = username.trim();
    const urlMatch = clean.match(/tiktok\.com\/@([a-zA-Z0-9_.-]+)/i);
    if (urlMatch) {
      clean = urlMatch[1];
    } else {
      clean = clean.replace(/^@/, '').replace(/\/.*$/, '').trim();
    }
    localStorage.setItem('tiktok_recent_user', clean);
    if (onConnect) {
      onConnect(clean);
    }
  };

  const handleSyncClick = async () => {
    if (!onSync || syncStatus === 'syncing') return;
    setSyncStatus('syncing');
    setSyncError('');

    try {
      const res = await onSync(activeLiveId);
      if (res && res.success === false) {
        setSyncStatus('error');
        setSyncError(res.error || 'Erro ao sincronizar.');
      } else {
        setSyncStatus('success');
      }
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err.message || 'Falha ao salvar no banco.');
    } finally {
      setTimeout(() => {
        setSyncStatus(null);
      }, 3000);
    }
  };

  const isConnecting = connectionStatus === 'connecting';
  const displayUser = username.replace(/^@/, '');

  // Preparar os últimos 10 presentes
  const recentGifts = (realtimeData?.gifts || []).slice(0, 10);

  // Preparar as últimas 15 mensagens do chat
  const recentComments = (realtimeData?.comments || []).slice(-15);

  // Top 5 doadores em ordem decrescente de valor total
  const topDonorsList = Object.values(realtimeData?.topDonors || {})
    .sort((a, b) => (b.totalValue || 0) - (a.totalValue || 0))
    .slice(0, 5);

  const podiumIcons = ['🥇', '🥈', '🥉', '4º', '5º'];

  return (
    <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl overflow-hidden shadow-lg transition-all">
      {/* 1. Connection Bar */}
      <div className="p-4 bg-[#1E293B] border-b border-[#2D3748] flex flex-wrap items-center justify-between gap-4">
        {/* Formulário de Conexão */}
        <form onSubmit={handleConnectSubmit} className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@seuusuario ou link da live"
              disabled={isConnected || isConnecting}
              className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3.5 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#8B5CF6] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {!isConnected ? (
            <button
              type="submit"
              disabled={isConnecting || !username.trim()}
              className="bg-[#10B981] hover:bg-[#059669] disabled:bg-[#10B981]/50 text-white font-medium text-sm px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm disabled:cursor-not-allowed"
            >
              {isConnecting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Conectando...</span>
                </>
              ) : (
                <>
                  <Radio size={16} />
                  <span>Conectar</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onDisconnect}
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-sm font-medium px-3.5 py-2 rounded-lg flex items-center gap-2 transition-colors"
                title="Desconectar do TikTok"
              >
                <Power size={15} />
                <span>Desconectar</span>
              </button>

              <button
                type="button"
                onClick={handleSyncClick}
                disabled={syncStatus === 'syncing'}
                className="bg-[#8B5CF6]/15 hover:bg-[#8B5CF6]/25 text-[#A78BFA] border border-[#8B5CF6]/40 text-sm font-medium px-3.5 py-2 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50"
                title={activeLiveId ? `Sincronizar com a Live #${activeLiveId}` : 'Salvar dados no banco de dados'}
              >
                {syncStatus === 'syncing' ? (
                  <>
                    <Loader2 size={15} className="animate-spin text-[#A78BFA]" />
                    <span>Salvando...</span>
                  </>
                ) : syncStatus === 'success' ? (
                  <>
                    <Check size={15} className="text-[#10B981]" />
                    <span className="text-[#10B981]">Salvo no DB!</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>Salvar no DB</span>
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        {/* Indicador de Status de Conexão */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F0F1A] border border-[#2D3748]">
          {isConnected ? (
            <>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10B981]"></span>
              </span>
              <span className="text-xs font-semibold text-[#10B981]">
                Conectado - @{displayUser || 'tiktok'}
              </span>
            </>
          ) : isConnecting ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
              <span className="text-xs font-medium text-amber-400">Conectando...</span>
            </>
          ) : (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
              <span className="text-xs font-medium text-[#94A3B8]">Desconectado</span>
            </>
          )}
        </div>
      </div>

      {syncError && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-2 flex items-center gap-2 text-xs text-red-400">
          <AlertCircle size={14} />
          <span>{syncError}</span>
        </div>
      )}

      {/* Conteúdo Principal: Exibe dados se conectado, ou Estado Vazio com instruções */}
      {!isConnected ? (
        <div className="p-8 text-center bg-gradient-to-b from-[#1E293B] to-[#0F0F1A]">
          <div className="max-w-xl mx-auto flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-[#FF0050]/10 border border-[#FF0050]/20 flex items-center justify-center text-[#FF0050] mb-4 shadow-lg shadow-[#FF0050]/5">
              <WifiOff size={32} />
            </div>

            <h3 className="text-xl font-bold text-[#F1F5F9] mb-2">
              Acompanhamento em Tempo Real do TikTok
            </h3>
            <p className="text-sm text-[#94A3B8] mb-6 leading-relaxed">
              Monitore viewers, presentes, reações e chat da sua live ao vivo.
              Os dados são sincronizados instantaneamente para interações com jogos.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full text-left">
              <div className="p-3.5 rounded-xl bg-[#0F0F1A]/80 border border-[#2D3748]">
                <div className="flex items-center gap-2 text-[#8B5CF6] font-semibold text-xs mb-1">
                  <span className="w-5 h-5 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center text-[11px]">1</span>
                  <span>Inicie a Live</span>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Abra sua live no TikTok pelo celular ou TikTok LIVE Studio.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0F0F1A]/80 border border-[#2D3748]">
                <div className="flex items-center gap-2 text-[#FF0050] font-semibold text-xs mb-1">
                  <span className="w-5 h-5 rounded-full bg-[#FF0050]/20 flex items-center justify-center text-[11px]">2</span>
                  <span>Insira seu @user</span>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Digite o @ da sua conta no campo de conexão acima.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0F0F1A]/80 border border-[#2D3748]">
                <div className="flex items-center gap-2 text-[#10B981] font-semibold text-xs mb-1">
                  <span className="w-5 h-5 rounded-full bg-[#10B981]/20 flex items-center justify-center text-[11px]">3</span>
                  <span>Acompanhe Tudo</span>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Veja presentes e chat caindo na hora e sincronize com a live ativa.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 space-y-6 animate-fade-in">
          {/* 2. Real-time Stats Grid (4 colunas) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Viewers Agora */}
            <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Viewers Agora</span>
                <div className="w-8 h-8 rounded-lg bg-[#10B981]/15 text-[#10B981] flex items-center justify-center">
                  <Eye size={18} />
                </div>
              </div>
              <div className="mt-1">
                <AnimatedNumber
                  value={realtimeData.viewers || 0}
                  formatter={formatNumber}
                  className="text-4xl font-black text-[#10B981] tracking-tight"
                />
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-[11px] text-[#10B981]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping"></span>
                <span>Ao vivo agora</span>
              </div>
            </div>

            {/* Total Presentes */}
            <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Presentes</span>
                <div className="w-8 h-8 rounded-lg bg-[#FF0050]/15 text-[#FF0050] flex items-center justify-center">
                  <Gift size={18} />
                </div>
              </div>
              <div className="mt-1">
                <AnimatedNumber
                  value={realtimeData.totalGifts || 0}
                  formatter={formatNumber}
                  className="text-3xl font-extrabold text-[#FF0050] tracking-tight"
                />
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-2">
                Recebidos nesta sessão
              </div>
            </div>

            {/* Valor Total */}
            <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Valor Total</span>
                <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center">
                  <DollarSign size={18} />
                </div>
              </div>
              <div className="mt-1">
                <AnimatedNumber
                  value={realtimeData.totalGiftValue || 0}
                  formatter={formatCurrency}
                  className="text-3xl font-extrabold text-[#F59E0B] tracking-tight"
                />
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-2">
                Estimativa em Reais (BRL)
              </div>
            </div>

            {/* Pico de Viewers */}
            <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[#94A3B8] mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Pico de Viewers</span>
                <div className="w-8 h-8 rounded-lg bg-[#3B82F6]/15 text-[#3B82F6] flex items-center justify-center">
                  <Users size={18} />
                </div>
              </div>
              <div className="mt-1">
                <AnimatedNumber
                  value={realtimeData.peakViewers || 0}
                  formatter={formatNumber}
                  className="text-3xl font-extrabold text-[#3B82F6] tracking-tight"
                />
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-2">
                Maior audiência registrada
              </div>
            </div>
          </div>

          {/* 3. Live Feed (2 colunas: Presentes Recentes & Chat da Live) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Coluna Esquerda: Presentes Recentes (últimos 10) */}
            <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4 flex flex-col h-80">
              <div className="flex items-center justify-between pb-3 border-b border-[#2D3748] mb-3">
                <div className="flex items-center gap-2">
                  <Gift size={16} className="text-[#FF0050]" />
                  <h4 className="text-sm font-semibold text-[#F1F5F9]">Presentes Recentes</h4>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FF0050]/15 text-[#FF0050] font-medium">
                  {recentGifts.length} recente(s)
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {recentGifts.length > 0 ? (
                  recentGifts.map((gift) => (
                    <div
                      key={gift.id}
                      className="animate-slide-in flex items-center justify-between p-2.5 rounded-lg bg-[#1E293B]/70 border border-[#2D3748]/60 hover:border-[#FF0050]/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#FF0050]/20 border border-[#FF0050]/30 flex items-center justify-center text-xs font-bold text-[#FF0050] shrink-0">
                          {gift.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">
                            {gift.username}
                          </p>
                          <p className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                            <span>enviou</span>
                            <span className="text-[#F1F5F9] font-medium">
                              {gift.giftName} {gift.quantity > 1 ? `x${gift.quantity}` : ''}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-2">
                        <span className="text-xs font-bold text-[#F59E0B]">
                          {formatCurrency(gift.value || 0)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-[#94A3B8] p-4">
                    <Gift size={28} className="mb-2 opacity-30 text-[#FF0050]" />
                    <p className="text-xs">Aguardando presentes da transmissão...</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Os presentes recebidos aparecerão aqui ao vivo</p>
                  </div>
                )}
              </div>
            </div>

            {/* Coluna Direita: Live Chat (últimos 15 comentários) */}
            <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4 flex flex-col h-80">
              <div className="flex items-center justify-between pb-3 border-b border-[#2D3748] mb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-[#8B5CF6]" />
                  <h4 className="text-sm font-semibold text-[#F1F5F9]">Chat Ao Vivo</h4>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#8B5CF6]/15 text-[#8B5CF6] font-medium">
                  Auto-scroll
                </span>
              </div>

              <div ref={chatScrollRef} className="flex-1 overflow-y-auto space-y-2 pr-1">
                {recentComments.length > 0 ? (
                  recentComments.map((comment) => (
                    <div
                      key={comment.id}
                      className="p-2 rounded-lg bg-[#1E293B]/60 border border-[#2D3748]/50 text-xs"
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-semibold text-[#8B5CF6] truncate max-w-[140px]">
                          @{comment.username}
                        </span>
                        <span className="text-[10px] text-[#64748B]">
                          {comment.timestamp ? new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''}
                        </span>
                      </div>
                      <p className="text-[#F1F5F9] break-words leading-relaxed pl-1">
                        {comment.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-[#94A3B8] p-4">
                    <MessageSquare size={28} className="mb-2 opacity-30 text-[#8B5CF6]" />
                    <p className="text-xs">Aguardando mensagens do chat...</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Comentários dos espectadores aparecerão em tempo real</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Top Donors Mini-Ranking (abaixo do feed) */}
          <div className="bg-[#0F0F1A] border border-[#2D3748] rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy size={18} className="text-[#F59E0B]" />
                <h4 className="text-sm font-semibold text-[#F1F5F9]">
                  Top Doadores da Sessão
                </h4>
              </div>
              <span className="text-xs text-[#94A3B8]">
                {topDonorsList.length} doador(es)
              </span>
            </div>

            {topDonorsList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                {topDonorsList.map((donor, idx) => {
                  const rankIcon = podiumIcons[idx] || `${idx + 1}º`;
                  const isTop3 = idx < 3;
                  return (
                    <div
                      key={donor.username}
                      className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                        idx === 0
                          ? 'bg-amber-500/10 border-amber-500/40 shadow-sm shadow-amber-500/5'
                          : idx === 1
                          ? 'bg-slate-400/10 border-slate-400/30'
                          : idx === 2
                          ? 'bg-amber-700/10 border-amber-700/30'
                          : 'bg-[#1E293B]/60 border-[#2D3748]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg" title={`Posição ${idx + 1}`}>
                          {rankIcon}
                        </span>
                        <span className="text-xs font-bold text-[#F59E0B]">
                          {formatCurrency(donor.totalValue || 0)}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate" title={donor.username}>
                          @{donor.username}
                        </p>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">
                          {donor.totalGifts || 0} {donor.totalGifts === 1 ? 'presente' : 'presentes'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 text-center text-[#94A3B8] text-xs">
                Nenhum doador registrado ainda nesta sessão. Os maiores apoiadores aparecerão aqui.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
