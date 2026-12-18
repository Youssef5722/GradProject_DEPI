import { Monitor, Smartphone, Tablet } from 'lucide-react';

export const DEVICE_PRESETS = {
  desktop: { id: 'desktop', label: 'Desktop', width: '100%', Icon: Monitor },
  tablet: { id: 'tablet', label: 'Tablet', width: '768px', Icon: Tablet },
  mobile: { id: 'mobile', label: 'Mobile', width: '375px', Icon: Smartphone },
};

export default function DeviceSwitcher({
  device = 'desktop',
  onDeviceChange,
  modes = ['desktop', 'tablet', 'mobile'],
}) {
  const items = modes.map((id) => DEVICE_PRESETS[id]).filter(Boolean);

  return (
    <div className="pg-device-switcher" role="group" aria-label="Preview viewport size">
      {items.map((item) => {
        const isActive = device === item.id;
        const Icon = item.Icon;
        return (
          <button
            key={item.id}
            type="button"
            className={`pg-device-btn d-inline-flex align-items-center gap-1.5 ${isActive ? 'is-active' : ''}`}
            onClick={() => onDeviceChange?.(item.id)}
            aria-pressed={isActive}
          >
            <Icon className="size-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
