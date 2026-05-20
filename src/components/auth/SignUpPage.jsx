import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { addUser } from '@/lib/auth';
import { UserPlus, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { cadastrarUsuario } from '../../services/auth'

const SignUpPage = ({ onSignUpSuccess, onBackToLogin }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    roleTitle: '', // Cargo
    department: '', // Departamento/Curso
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    toast({
      title: 'Erro de Cadastro',
      description: 'As senhas não coincidem.',
      variant: 'destructive',
    });
    return;
  }

  setIsLoading(true);

  try {

    await cadastrarUsuario({
      nome: formData.fullName,
      email: formData.email,
      senha: formData.password,
      cargo: formData.roleTitle,
      departamento: formData.department,
    });

    toast({
      title: 'Cadastro enviado!',
      description:
        'Seu cadastro foi enviado e aguarda aprovação do administrador.',
      className: 'bg-green-500 text-white',
    });

    onSignUpSuccess();

  } catch (error) {

    toast({
      title: 'Erro no Cadastro',
      description:
        error.message || 'Não foi possível concluir o cadastro.',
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
      className="w-full max-w-lg"
    >
      <Card className="shadow-2xl bg-white/90 backdrop-blur-sm">
        <CardHeader className="text-center">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4}}
            className="mx-auto mb-4"
          >
            <UserPlus className="h-16 w-16 text-primary" />
          </motion.div>
          <CardTitle className="text-3xl font-bold text-gray-800">Criar Conta</CardTitle>
          <CardDescription className="text-gray-600">
            Preencha os campos abaixo para solicitar seu acesso.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="fullName">Nome Completo</Label>
                <Input id="fullName" name="fullName" value={formData.fullName} onChange={handleChange} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="phone">Telefone</Label>
                <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="roleTitle">Cargo</Label>
                <Input id="roleTitle" name="roleTitle" value={formData.roleTitle} onChange={handleChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="department">Departamento/Curso</Label>
                <Input id="department" name="department" value={formData.department} onChange={handleChange} />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="username">Nome de Usuário</Label>
              <Input id="username" name="username" value={formData.username} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange} required className="pr-10" />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-gray-500 hover:text-primary" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
              <div className="relative">
                <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} value={formData.confirmPassword} onChange={handleChange} required className="pr-10" />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-gray-500 hover:text-primary" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </Button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white py-3 text-base" disabled={isLoading}>
              {isLoading ? 'Enviando Cadastro...' : 'Solicitar Cadastro'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center space-y-3 pt-6">
          <Button variant="link" onClick={onBackToLogin} className="text-primary hover:underline p-0 h-auto">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para o Login
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default SignUpPage;