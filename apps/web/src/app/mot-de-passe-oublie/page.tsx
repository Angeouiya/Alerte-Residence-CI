'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthShell } from '../../components/AuthShell';
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../../lib/auth/api';

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successData, setSuccessData] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSuccessData(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'Une erreur est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Mot de passe oublié ?"
      subtitle="Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation sécurisé."
      back={{ href: '/connexion', label: 'Retour à la connexion' }}
    >
      <div className="space-y-5">
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successData ? (
          <div className="text-center space-y-4 pt-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{successData.message}</p>

            {successData.devResetToken && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs space-y-2">
                <span className="font-semibold text-amber-800 dark:text-amber-300 block">
                  🧪 Lien de test direct (Mode Dev) :
                </span>
                <Link
                  href={`/reinitialiser-mot-de-passe?token=${successData.devResetToken}`}
                  className="btn-primary text-xs w-full"
                >
                  Réinitialiser maintenant
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text">Adresse Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre.email@exemple.ci"
                  required
                  className="input-field pl-9"
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 text-sm">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Envoyer les instructions'}
            </button>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
