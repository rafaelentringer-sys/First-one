import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const formatNumber = (num) => {
  if (num === undefined || num === null) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return num.toString();
};

export const formatCurrency = (value) => {
  if (value === undefined || value === null) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

export const formatDuration = (startDate, endDate) => {
  if (!startDate) return '0m';
  const start = new Date(startDate).getTime();
  const end = endDate ? new Date(endDate).getTime() : Date.now();
  
  const diffMinutes = Math.floor((end - start) / (1000 * 60));
  
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

export const formatDate = (dateString, formatStr = 'dd/MM/yyyy HH:mm') => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return format(date, formatStr, { locale: ptBR });
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return formatDistanceToNow(date, { addSuffix: true, locale: ptBR });
};

export const getPlatformColor = (platformName) => {
  const platforms = {
    'TikTok': '#FF0050',
    'YouTube': '#FF0000'
  };
  return platforms[platformName] || '#8B5CF6';
};

export const getStatusColor = (statusId) => {
  const statusColors = {
    'SCHEDULED': '#F59E0B',
    'ACTIVE': '#10B981',
    'ENDED': '#64748B'
  };
  return statusColors[statusId] || '#64748B';
};
