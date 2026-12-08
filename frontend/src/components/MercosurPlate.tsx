interface MercosurPlateProps {
  plate: string;
  otNumber?: string | null;
  size?: 'xs' | 'sm' | 'md';
}

export function MercosurPlate({ plate, otNumber, size = 'sm' }: MercosurPlateProps) {
  const isLegacy = /^[A-Z]{3}\s?\d{3}$/.test(plate.trim().toUpperCase());

  return (
    <div className={`mp-wrap mp-${size}`}>
      {otNumber && (
        <div className="mp-ot-row">
          <span className="mp-ot-tab prod-base-slashed">{otNumber}</span>
        </div>
      )}
      <div className="mp-plate">
        {!isLegacy && <div className="mp-stripe" />}
        <div className="mp-text">{plate}</div>
      </div>
    </div>
  );
}
