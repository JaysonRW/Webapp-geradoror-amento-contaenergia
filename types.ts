
export interface Seller {
  login: string;
  name: string;
}

export interface ClientData {
  name: string;
  phone: string;
}

export interface BillAnalysis {
  provider: string;
  averageConsumption: number;
  monthlyCost: number;
  suggestedSystemSize: number;
  estimatedPanels: number;
  estimatedSavings: number;
  paybackYears: number;
}

export interface ProposalData {
  client: ClientData;
  seller: Seller;
  analysis: BillAnalysis;
  date: string;
}

export type AppStep = 'login' | 'form' | 'processing' | 'proposal';
