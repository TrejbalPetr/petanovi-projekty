export default function BlueprintGrid({ className = "" }: { className?: string }) {
  return (
    <div
      className={`blueprint-grid absolute inset-0 pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  );
}
