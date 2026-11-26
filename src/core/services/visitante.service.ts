import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { Visitante } from "../entities/visitante";
import { appConfig } from "../config/app-config";
import { bancoMockClient } from "./banco-mock-client";

export const visitanteService = {

  async incluir(nome: string, telefone: string): Promise<Visitante> {
    
    const telefoneLimpo = telefone.replace(/\D/g, "");
    const id = telefoneLimpo || crypto.randomUUID();

    const novoVisitante: Visitante = {
      id,
      nome: nome.trim(),
      telefone: telefone.trim(),
    };

    if (appConfig.usarBancoMock) {
      await bancoMockClient.atualizarVisitantes((visitantes) => [
        ...visitantes.filter((visitante) => visitante.id !== id),
        novoVisitante,
      ]);
      return novoVisitante;
    }

    const referencia = doc(db, "visitantes", id);
    const registro = await getDoc(referencia);

    if (registro.exists()) {
      return registro.data() as Visitante;
    }

    await setDoc(referencia, novoVisitante);
    return novoVisitante;
  },
};