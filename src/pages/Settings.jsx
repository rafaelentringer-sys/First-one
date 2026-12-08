import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Palette, Bell, Database, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Settings = () => {
  const { addNotification } = useApp();
  const [settings, setSettings] = useState({
    tiktokAccount: localStorage.getItem('tiktokAccount') || '',
    youtubeAccount: localStorage.getItem('youtubeAccount') || '',
    alertsEnabled: localStorage.getItem('alertsEnabled') !== 'false',
    soundEnabled: localStorage.getItem('soundEnabled') !== 'false'
  });

  const handleSave = () => {
    localStorage.setItem('tiktokAccount', settings.tiktokAccount);
    localStorage.setItem('youtubeAccount', settings.youtubeAccount);
    localStorage.setItem('alertsEnabled', settings.alertsEnabled);
    localStorage.setItem('soundEnabled', settings.soundEnabled);
    addNotification('success', 'Configurações salvas!');
  };

  const handleClearData = async () => {
    if (window.confirm('Tem certeza? Isso apagará TODOS os dados do aplicativo.')) {
      localStorage.clear();
      addNotification('warning', 'Dados limpos. Reinicie o aplicativo.');
    }
  };

  const Section = ({ icon: Icon, title, children }) => (
    <div className="bg-[#1E293B] border border-[#2D3748] rounded-xl p-5">
      <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4 flex items-center gap-2">
        <Icon size={16} /> {title}
      </h2>
      {children}
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-[#F1F5F9] flex items-center gap-3">
        <SettingsIcon className="text-[#8B5CF6]" /> Configurações
      </h1>

      <Section icon={User} title="Contas">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-1">Conta TikTok</label>
            <input type="text" value={settings.tiktokAccount} onChange={e => setSettings({...settings, tiktokAccount: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#FF0050]" placeholder="@seu_usuario" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#94A3B8] mb-1">Conta YouTube</label>
            <input type="text" value={settings.youtubeAccount} onChange={e => setSettings({...settings, youtubeAccount: e.target.value})} className="w-full bg-[#0F0F1A] border border-[#2D3748] rounded-lg px-3 py-2 text-[#F1F5F9] focus:outline-none focus:border-[#FF0000]" placeholder="@seu_canal" />
          </div>
        </div>
      </Section>

      <Section icon={Bell} title="Notificações">
        <div className="space-y-3">
          <label className="flex items-center justify-between p-3 rounded-lg hover:bg-[#2D3748]/30 cursor-pointer transition-colors">
            <span className="text-sm text-[#F1F5F9]">Alertas de metas</span>
            <input type="checkbox" checked={settings.alertsEnabled} onChange={e => setSettings({...settings, alertsEnabled: e.target.checked})} className="w-4 h-4 rounded border-[#4A5568] text-[#8B5CF6] bg-[#0F0F1A]" />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg hover:bg-[#2D3748]/30 cursor-pointer transition-colors">
            <span className="text-sm text-[#F1F5F9]">Sons de alerta</span>
            <input type="checkbox" checked={settings.soundEnabled} onChange={e => setSettings({...settings, soundEnabled: e.target.checked})} className="w-4 h-4 rounded border-[#4A5568] text-[#8B5CF6] bg-[#0F0F1A]" />
          </label>
        </div>
      </Section>

      <Section icon={Database} title="Dados">
        <div className="flex gap-3">
          <button onClick={handleClearData} className="bg-[#FF0050]/10 hover:bg-[#FF0050]/20 text-[#FF0050] px-4 py-2 rounded-lg transition-colors text-sm font-medium border border-[#FF0050]/20">
            Limpar Todos os Dados
          </button>
        </div>
      </Section>

      <Section icon={Info} title="Sobre">
        <div className="space-y-2 text-sm text-[#94A3B8]">
          <p><span className="text-[#F1F5F9] font-medium">LiveStream Hub</span> v1.0.0</p>
          <p>Aplicativo para gerenciar lives e jogos interativos.</p>
          <p>Feito com ❤️ usando Electron + React</p>
        </div>
      </Section>

      <button onClick={handleSave} className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white px-6 py-2.5 rounded-lg transition-colors font-medium">
        Salvar Configurações
      </button>
    </div>
  );
};

export default Settings;
