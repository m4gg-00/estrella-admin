import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/StoreContext';
import { Button, Input, Card } from '@/components/ui';
import { Eye, EyeOff } from 'lucide-react';

export function Login() {
  const [empNumber, setEmpNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, storeSettings } = useStore();
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!empNumber || !password) {
      setError('Ambos campos son obligatorios.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const success = login(empNumber, password);
      if (success) {
        navigate('/admin');
      } else {
        setError('Credenciales incorrectas.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <>
      <style>{`
        .login-page {
          min-height: 100vh;
          background:
            radial-gradient(circle at 15% 20%, rgba(1, 142, 200, 0.22) 0%, rgba(1, 142, 200, 0.08) 28%, transparent 48%),
            radial-gradient(circle at 85% 18%, rgba(241, 102, 4, 0.20) 0%, rgba(241, 102, 4, 0.08) 26%, transparent 48%),
            radial-gradient(circle at 50% 85%, rgba(84, 168, 206, 0.18) 0%, rgba(84, 168, 206, 0.07) 30%, transparent 55%),
            linear-gradient(135deg, #F4F0E7 0%, #EEF4F6 45%, #F7EDE3 100%);
          background-attachment: fixed;
          position: relative;
          overflow: hidden;
        }

        .login-top-gradient {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 6px;
          background: linear-gradient(90deg, #018EC8, #54A8CE, #E8E2D8, #F16604);
          z-index: 10;
        }

        .login-card {
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.65);
          box-shadow: 0 24px 60px rgba(47, 58, 64, 0.14);
          position: relative;
          z-index: 1;
        }

        @media (max-width: 640px) {
          .login-page {
            background:
              radial-gradient(circle at 20% 10%, rgba(1, 142, 200, 0.16) 0%, transparent 45%),
              radial-gradient(circle at 80% 90%, rgba(241, 102, 4, 0.14) 0%, transparent 45%),
              linear-gradient(135deg, #F4F0E7 0%, #EEF4F6 55%, #F7EDE3 100%);
          }
        }
      `}</style>
      <div className="login-page flex items-center justify-center px-4 font-sans">
        <div className="login-top-gradient"></div>
        
        <Card className="login-card max-w-md w-full p-8 sm:p-10 rounded-[24px]">
        <div className="text-center mb-8">
          {storeSettings?.branding?.logo ? (
            <div className="text-center mb-7">
              <img 
                src={storeSettings.branding.logo} 
                alt={storeSettings.commercialName || "Estrella Zapaterías"} 
                className="w-auto max-w-[96px] max-h-[96px] object-contain block mx-auto mb-2.5"
              />
              <div className="text-primary font-sans text-2xl font-extrabold tracking-tight text-center leading-none">
                {storeSettings.commercialName || "ESTRELLA"}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center mb-5">
              <div 
                className="w-12 h-12 bg-accent text-white flex items-center justify-center" 
                style={{ clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }}
              ></div>
              <span className="text-primary font-sans font-extrabold text-3xl tracking-tight ml-3">ESTRELLA</span>
            </div>
          )}
          <h1 className="text-2xl font-bold text-text-gray mb-1 font-sans">Sistema Administrativo</h1>
          <p className="text-[13px] text-text-gray/60 font-sans">Acceso interno para personal autorizado</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {error && <div className="text-red-600 text-xs font-semibold mb-2 text-center bg-red-50 p-3 rounded-lg border border-red-100">{error}</div>}
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-text-gray/70 mb-2">Número de empleado</label>
            <Input
              type="text"
              placeholder="Ej: 1001"
              value={empNumber}
              onChange={e => setEmpNumber(e.target.value)}
              className="h-[44px] text-sm font-medium"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-text-gray/70 mb-2">Clave</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="h-[44px] text-sm font-medium w-full pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-text-gray/40 hover:text-primary transition-colors focus:outline-none"
                aria-label={showPassword ? "Ocultar clave" : "Mostrar clave"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full h-12 shadow-[0_4px_12px_rgba(1,142,200,0.3)] text-[15px]" disabled={loading}>
              {loading ? 'Validando credenciales...' : 'Iniciar sesión'}
            </Button>
          </div>
          
          <div className="text-center pt-2">
            <a href="#" className="text-xs font-semibold text-primary/80 hover:text-primary hover:underline transition">¿Olvidaste tu clave?</a>
          </div>
        </form>

        <div className="mt-10 pt-6 border-t border-soft-gray/60 text-center">
          <p className="text-[10px] text-text-gray/40 uppercase tracking-widest font-bold">Uso exclusivo de personal autorizado</p>
          <p className="text-[10px] text-text-gray/40 mt-1">El acceso y actividad dentro del sistema pueden ser monitoreados.</p>
        </div>
      </Card>
    </div>
    </>
  );
}
