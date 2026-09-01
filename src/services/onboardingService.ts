class OnboardingService {
  private readonly ONBOARDING_KEY = 'musistash_onboarding_completed';

  /**
   * Check if the user has completed onboarding
   */
  hasCompletedOnboarding(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(this.ONBOARDING_KEY) === 'true';
  }

  /**
   * Mark onboarding as completed
   */
  markOnboardingCompleted(): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.ONBOARDING_KEY, 'true');
  }

  /**
   * Reset onboarding status (for testing purposes)
   */
  resetOnboarding(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.ONBOARDING_KEY);
  }

  /**
   * Check if user should see onboarding (new user who hasn't completed it)
   */
  shouldShowOnboarding(): boolean {
    return !this.hasCompletedOnboarding();
  }
}

export const onboardingService = new OnboardingService(); 