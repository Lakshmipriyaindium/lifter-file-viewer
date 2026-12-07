export interface StatCardProps {
  label: string;
  value: string | number;
  caption: string;
  valueClassName?: string;
  className?: string;
  /** Optional custom header node; when provided, replaces the default label span */
  header?: React.ReactNode;
  /** Optional icon rendered at the top-left opposite the label */
  icon?: React.ReactNode;
  /** Optional extra classes applied to the default label span */
  labelClassName?: string;
  /** Optional extra classes applied to the caption span */
  captionClassName?: string;
}

