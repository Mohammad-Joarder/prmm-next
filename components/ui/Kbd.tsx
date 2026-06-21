// Keyboard shortcut display — use inside tooltips, help text, or command palette hints.
// Example: <Kbd>⌘K</Kbd>  <Kbd>Ctrl</Kbd>+<Kbd>S</Kbd>

interface KbdProps {
  children: React.ReactNode
}

export default function Kbd({ children }: KbdProps) {
  return (
    <kbd
      style={{
        display:         'inline-flex',
        alignItems:      'center',
        padding:         '2px 6px',
        background:      'var(--surface-3)',
        border:          '1px solid var(--border-default)',
        borderBottom:    '2px solid var(--border-default)',
        borderRadius:    4,
        fontSize:        10,
        fontFamily:      'var(--font-mono, ui-monospace, monospace)',
        color:           'var(--text-secondary)',
        lineHeight:      1.4,
        userSelect:      'none',
        whiteSpace:      'nowrap',
      }}
    >
      {children}
    </kbd>
  )
}
