interface FlowerIconProps {
  className?: string;
}

const FlowerIcon = ({ className }: FlowerIconProps) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="12" cy="5.2" r="3.1" />
      <circle cx="18.6" cy="8.5" r="3.1" />
      <circle cx="17" cy="16.2" r="3.1" />
      <circle cx="7" cy="16.2" r="3.1" />
      <circle cx="5.4" cy="8.5" r="3.1" />
    </svg>
  );
};

export default FlowerIcon;
