import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { authenticateUser } from '@/lib/auth';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { loginUsuario } from '../../services/auth'

const LoginPage = ({ onLogin, onShowSignUp }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
  e.preventDefault();

  setIsLoading(true);

  try {

    const response = await loginUsuario({
      email: username,
      senha: password,
    });

    const user = response.user;

    toast({
      title: 'Login bem-sucedido!',
      description: `Bem-vindo(a)!`,
    });

    onLogin(user);

  } catch (error) {

    toast({
      title: 'Erro no Login',
      description:
        error.message || 'Erro ao realizar login.',
      variant: 'destructive',
    });

  } finally {

    setIsLoading(false);

  }
};

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-md"
    >
      <Card className="shadow-2xl bg-white/90 backdrop-blur-sm">
        <CardHeader className="text-center">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4}}
            className="mx-auto mb-4"
          >
            <LogIn className="h-16 w-16 text-primary" />
          </motion.div>
          <CardTitle className="text-3xl font-bold text-gray-800">Bem-vindo(a)!</CardTitle>
          <CardDescription className="text-gray-600">
            Acesse o sistema de reserva de salas INDC - UFRJ.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-700">Usuário</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Seu nome de usuário"
                required
                className="bg-white/80 focus:bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-700">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha"
                  required
                  className="bg-white/80 focus:bg-white pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-gray-500 hover:text-primary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white py-3 text-base" disabled={isLoading}>
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center space-y-3 pt-6">
          <p className="text-sm text-gray-600">
            Não tem uma conta?
          </p>
          <Button variant="link" onClick={onShowSignUp} className="text-primary hover:underline p-0 h-auto">
            Cadastre-se aqui
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default LoginPage;