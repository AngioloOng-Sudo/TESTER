import { ReactNode } from "react";
import { X } from "lucide-react";

interface SystemModalFrameProps {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  overlayClassName?: string;
  containerClassName?: string;
  headerClassName?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  closeButtonClassName?: string;
}

export default function SystemModalFrame({
  title,
  subtitle,
  badge,
  onClose,
  children,
  overlayClassName = "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4",
  containerClassName = "bg-background rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-border [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]",
  headerClassName = "flex justify-between items-center p-6 border-b border-border sticky top-0 bg-background z-50",
  titleClassName = "text-lg font-semibold text-foreground",
  subtitleClassName = "text-sm text-muted-foreground mt-1",
  closeButtonClassName = "p-1 hover:bg-muted rounded-lg transition-colors",
}: SystemModalFrameProps) {
  return (
    <div className={overlayClassName}>
      <div className={containerClassName}>
        <div className={headerClassName}>
          <div>
            <h2 className={titleClassName}>{title}</h2>
            {subtitle ? <p className={subtitleClassName}>{subtitle}</p> : null}
            {badge ? <div className="mt-2">{badge}</div> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={closeButtonClassName}
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
