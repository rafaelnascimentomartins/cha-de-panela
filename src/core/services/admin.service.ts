import { adminResource } from "../resources/admin";

export const adminService = {
  entrar(usuario: string, senha: string): boolean {
    const { credenciais } = adminResource;
    return (
      usuario.trim() === credenciais.usuario &&
      senha === credenciais.senha
    );
  },
};