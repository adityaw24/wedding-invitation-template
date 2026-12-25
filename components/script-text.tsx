/** The couple's names, revealed left to right. The clip sits on the inner span so the outer one stays observable. */
export function ScriptText({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <span data-reveal="script" className={`inline-block ${className}`}>
      <span className="script">{children}</span>
    </span>
  );
}
