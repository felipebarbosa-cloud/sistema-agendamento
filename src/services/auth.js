import { supabase } from '../lib/supabase'

export async function cadastrarUsuario({
  nome,
  email,
  senha,
  cargo,
  departamento
}) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha
  })

  if (error) {
    throw error
  }

 if (data.user) {

  await supabase.from('profiles').insert({
    id: data.user.id,
    nome,
    email,
    cargo,
    departamento,
    tipo: 'professor',
    aprovado: false,
    status: 'pendente'
  })

}

  return data
}

export async function loginUsuario({
  email,
  senha
}) {

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password: senha
    })

  if (error) {
    throw error
  }

  const user = data.user

  const { data: profile, error: profileError } =
    await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

  if (profileError) {
    throw profileError
  }

  if (!profile.aprovado) {

    await supabase.auth.signOut()

    throw new Error(
      'Seu cadastro ainda não foi aprovado pelo administrador.'
    )
  }

  return data
}

export async function logoutUsuario() {
  await supabase.auth.signOut()
}