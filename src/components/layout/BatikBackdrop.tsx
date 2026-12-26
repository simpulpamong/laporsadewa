export default function BatikBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 opacity-[.16] [background-image:radial-gradient(circle_at_20%_20%,rgba(59,130,246,.18)_0_1px,transparent_1px),radial-gradient(circle_at_80%_70%,rgba(245,158,11,.12)_0_1px,transparent_1px)] [background-size:28px_28px,36px_36px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_-10%,rgba(37,99,235,.14),transparent),radial-gradient(ellipse_55%_35%_at_90%_100%,rgba(217,154,43,.06),transparent)]" />
    </div>
  );
}
