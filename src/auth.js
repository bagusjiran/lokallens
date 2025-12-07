import { supabase } from './config.js'

// Fungsi Register
export async function registerUser(email, password, fullName) {
  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: password,
    options: {
      data: { full_name: fullName } // Metadata nama
    }
  })
  return { data, error }
}

// Fungsi Login
export async function loginUser(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password
  })
  return { data, error }
}

// Fungsi Logout
export async function logoutUser() {
  const { error } = await supabase.auth.signOut()
  return error
}

// Cek User Sedang Login
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}