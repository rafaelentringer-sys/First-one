import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Radio, History, Gamepad2, 
  Target, Settings, ChevronLeft, ChevronRight, Play, Wifi 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NAV_ITEMS } from '../utils/constants';

const ICONS = {
  LayoutDashboard, Radio, History, Gamepad2, Target, Settings
};

export default function Sidebar() {
  const { state, dispatch, actions, isConnected, realtimeData } = useApp();
  const { sidebarCollapsed } = state;

  return (
    <div className={`bg-[#1A1A2E] border-r border-[#2D3748] transition-all duration-300 flex flex-col h-screen ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
      <div className="p-4 border-b border-[#2D3748] flex items-center justify-between">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2 text-[#F1F5F9] font-bold text-lg overflow-hidden whitespace-nowrap">
            <div className="bg-[#8B5CF6] p-1.5 rounded-lg flex items-center justify-center">
              <Play size={18} className="text-white fill-white" />
            </div>
            LiveStream Hub
          </div>
        )}
        {sidebarCollapsed && (
          <div className="mx-auto bg-[#8B5CF6] p-1.5 rounded-lg flex items-center justify-center">
            <Play size={18} className="text-white fill-white" />
          </div>
        )}
        <button 
          onClick={() => dispatch({ type: actions.TOGGLE_SIDEBAR })}
          className={`text-[#94A3B8] hover:text-white hover:bg-[#2D3748] p-1 rounded-md transition-colors ${sidebarCollapsed ? 'mt-4 mx-auto' : ''}`}
        >
          {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-1 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon];
            const isLiveRelavant = isConnected && (item.path === '/' || item.path === '/lives' || item.path === '/goals' || item.path === '/games');

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => 
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors relative ${
                      isActive 
                        ? 'bg-[#8B5CF6]/10 text-[#8B5CF6] font-medium' 
                        : 'text-[#94A3B8] hover:bg-[#2D3748]/50 hover:text-[#F1F5F9]'
                    } ${sidebarCollapsed ? 'justify-center' : ''}`
                  }
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon size={20} />
                  {!sidebarCollapsed && (
                    <span className="flex-1 flex items-center justify-between">
                      {item.label}
                      {isLiveRelavant && (
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" title="Sincronizado ao vivo" />
                      )}
                    </span>
                  )}
                  {sidebarCollapsed && isLiveRelavant && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mini Card de Status ao Vivo */}
      {!sidebarCollapsed && isConnected && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-xs animate-fade-in">
          <div className="flex items-center gap-2 font-bold text-[#10B981] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
            <Wifi size={13} /> Ao Vivo: @{realtimeData.username || 'tiktok'}
          </div>
          <div className="flex items-center justify-between text-[#94A3B8] mt-1 pt-1 border-t border-[#10B981]/20 text-[11px]">
            <span>👁️ {realtimeData.viewers || 0}</span>
            <span>🎁 {realtimeData.totalGifts || 0}</span>
          </div>
        </div>
      )}

      <div className="p-4 border-t border-[#2D3748] text-center">
        {!sidebarCollapsed ? (
          <p className="text-xs text-[#64748B]">Versão 1.0.0</p>
        ) : (
          <p className="text-[10px] text-[#64748B]">v1.0</p>
        )}
      </div>
    </div>
  );
}
