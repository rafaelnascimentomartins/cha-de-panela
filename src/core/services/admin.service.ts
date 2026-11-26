const ADMIN_USER = process.env.NEXT_PUBLIC_ADMIN_USER || "";
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "";

export const adminService = {
  entrar(usuario: string, senha: string): boolean {
    if (!ADMIN_USER || !ADMIN_PASSWORD) {
      return false;
    }

    return (
      usuario.trim().toLowerCase() === ADMIN_USER.trim().toLowerCase() &&
      senha === ADMIN_PASSWORD
    );
  },
};