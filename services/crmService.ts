
import { ProposalData } from "../types";

export async function syncWithCRM(data: ProposalData): Promise<boolean> {
  console.log("Integrando com CRM...", data);
  
  // Simulando chamada de API
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log("Sincronizado com sucesso!");
      resolve(true);
    }, 1500);
  });
}
