export const DEVICE_PRESETS = {
  desktop: { id: 'desktop', label: 'Desktop', width: '100%' },
  tablet: { id: 'tablet', label: 'Tablet', width: '768px' },
  mobile: { id: 'mobile', label: 'Mobile', width: '375px' },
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
        return (
          <button
            key={item.id}
            type="button"
            className={`pg-device-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onDeviceChange?.(item.id)}
            aria-pressed={isActive}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
