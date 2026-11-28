import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { SignInButton, UserButton, Show } from '@clerk/nextjs';

export function Header() {
  return (
    <header className="masthead">
      <Link className="brand" href="/" aria-label="Organizator, inicio">
        <span className="brand-mark"><BookOpen size={18} aria-hidden="true" /></span>
        Organizator
      </Link>
      <nav className="account" aria-label="Cuenta">
        <Show when="signed-out">
          <SignInButton><button className="button secondary">Iniciar sesión</button></SignInButton>
        </Show>
        <Show when="signed-in"><UserButton /></Show>
      </nav>
    </header>
  );
}
