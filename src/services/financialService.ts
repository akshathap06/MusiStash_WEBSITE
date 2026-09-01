import { supabase } from '@/lib/supabase';

export interface BudgetItem {
  id: number;
  name: string;
  amount: number;
  type: 'production' | 'promotion' | 'touring' | 'misc';
}

export interface RevenueEstimates {
  projectedStreams: number;
  merchProfitMargin: number;
  ticketPrice: number;
  venueCapacity: number;
  investmentPayoutPercent: number;
}

export interface RoiData {
  totalCost: number;
  expectedRevenue: number;
  equityPercent: number;
}

export interface FinancialGoal {
  id: number;
  description: string;
  targetAmount: number;
  deadline: string;
  progress: number;
  createdAt: string;
}

export interface FinancialHealth {
  projectFundingProgress: number;
  remainingBudget: number;
  lastMonthEarnings: number;
  upcomingPayouts: number;
}

export interface FinancialProfile {
  id: string;
  user_id: string;
  budget_items: BudgetItem[];
  revenue_estimates: RevenueEstimates;
  roi_data: RoiData;
  cash_flow_data: any[];
  financial_goals: FinancialGoal[];
  financial_health: FinancialHealth;
  created_at: string;
  updated_at: string;
}

class FinancialService {
  async getFinancialProfile(userId: string): Promise<FinancialProfile | null> {
    try {
      const { data, error } = await supabase
        .from('financial_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No profile found, return null
          return null;
        }
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching financial profile:', error);
      return null;
    }
  }

  async createFinancialProfile(userId: string, data: Partial<FinancialProfile>): Promise<FinancialProfile | null> {
    try {
      const { data: profile, error } = await supabase
        .from('financial_profiles')
        .insert({
          user_id: userId,
          budget_items: data.budget_items || [],
          revenue_estimates: data.revenue_estimates || {},
          roi_data: data.roi_data || {},
          cash_flow_data: data.cash_flow_data || [],
          financial_goals: data.financial_goals || [],
          financial_health: data.financial_health || {}
        })
        .select()
        .single();

      if (error) throw error;
      return profile;
    } catch (error) {
      console.error('Error creating financial profile:', error);
      return null;
    }
  }

  async updateFinancialProfile(userId: string, data: Partial<FinancialProfile>): Promise<FinancialProfile | null> {
    try {
      const { data: profile, error } = await supabase
        .from('financial_profiles')
        .update({
          budget_items: data.budget_items,
          revenue_estimates: data.revenue_estimates,
          roi_data: data.roi_data,
          cash_flow_data: data.cash_flow_data,
          financial_goals: data.financial_goals,
          financial_health: data.financial_health,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;
      return profile;
    } catch (error) {
      console.error('Error updating financial profile:', error);
      return null;
    }
  }

  async saveFinancialData(userId: string, data: {
    budgetItems: BudgetItem[];
    revenueEstimates: RevenueEstimates;
    roiData: RoiData;
    financialGoals: FinancialGoal[];
    financialHealth: FinancialHealth;
  }): Promise<boolean> {
    try {
      // Check if profile exists
      const existingProfile = await this.getFinancialProfile(userId);
      
      if (existingProfile) {
        // Update existing profile
        const updated = await this.updateFinancialProfile(userId, {
          budget_items: data.budgetItems,
          revenue_estimates: data.revenueEstimates,
          roi_data: data.roiData,
          financial_goals: data.financialGoals,
          financial_health: data.financialHealth
        });
        return updated !== null;
      } else {
        // Create new profile
        const created = await this.createFinancialProfile(userId, {
          budget_items: data.budgetItems,
          revenue_estimates: data.revenueEstimates,
          roi_data: data.roiData,
          financial_goals: data.financialGoals,
          financial_health: data.financialHealth
        });
        return created !== null;
      }
    } catch (error) {
      console.error('Error saving financial data:', error);
      return false;
    }
  }

  async loadFinancialData(userId: string): Promise<{
    budgetItems: BudgetItem[];
    revenueEstimates: RevenueEstimates;
    roiData: RoiData;
    financialGoals: FinancialGoal[];
    financialHealth: FinancialHealth;
  } | null> {
    try {
      const profile = await this.getFinancialProfile(userId);
      
      if (!profile) {
        return null;
      }

      return {
        budgetItems: profile.budget_items || [],
        revenueEstimates: profile.revenue_estimates || {
          projectedStreams: 0,
          merchProfitMargin: 0,
          ticketPrice: 0,
          venueCapacity: 0,
          investmentPayoutPercent: 0
        },
        roiData: profile.roi_data || {
          totalCost: 0,
          expectedRevenue: 0,
          equityPercent: 0
        },
        financialGoals: profile.financial_goals || [],
        financialHealth: profile.financial_health || {
          projectFundingProgress: 0,
          remainingBudget: 0,
          lastMonthEarnings: 0,
          upcomingPayouts: 0
        }
      };
    } catch (error) {
      console.error('Error loading financial data:', error);
      return null;
    }
  }
}

export const financialService = new FinancialService(); 