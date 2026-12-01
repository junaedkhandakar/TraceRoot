import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { CropsPage } from '@/pages/CropsPage';
import { MyFarmPage } from '@/pages/MyFarmPage';
import { SellPage } from '@/pages/SellPage';
import { FinancingPage } from '@/pages/FinancingPage';
import { HelpPage } from '@/pages/HelpPage';
import { FarmersPage } from '@/pages/FarmersPage';
import { MarketplacePage } from '@/pages/MarketplacePage';
import { FarmerRoute } from '@/App';
import { loginUser } from '@/services/authService';
import { DEMO_PASSWORD } from '@/data/demoSeed';

const FARMER_EMAIL = 'farmer@traceroot.demo';
const LANG_KEY = 'traceroot_mvp_lang_v1';

async function renderFarmerPage(ui: React.ReactElement) {
  await loginUser(FARMER_EMAIL, DEMO_PASSWORD);
  // Farmers default to Bangla; pin English so assertions stay readable.
  localStorage.setItem(LANG_KEY, 'en');
  const result = render(
    <ToastProvider>
      <AuthProvider>
        <LanguageProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </LanguageProvider>
      </AuthProvider>
    </ToastProvider>,
  );
  // The auth provider hydrates the session + database asynchronously.
  await waitFor(() => {
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });
  return result;
}

describe('Farmer Mobile UI', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the mobile crops screen with 3-up stat tiles per crop', async () => {
    await renderFarmerPage(<CropsPage />);

    await waitFor(() => {
      expect(screen.getByText('Aromatic Rice')).toBeInTheDocument();
    });

    // Hero header shows the active-crop count.
    expect(screen.getAllByText(/active crops/i).length).toBeGreaterThan(0);

    // The 3-up stat tile labels (planted / harvest / estimated) render for crops.
    expect(screen.getAllByText('Planted').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Harvest').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Est.').length).toBeGreaterThan(0);
  });

  it('renders the mobile My Farm screen with profile, land and parcel cards', async () => {
    await renderFarmerPage(<MyFarmPage />);

    await waitFor(() => {
      expect(screen.getByText('Karim Uddin')).toBeInTheDocument();
    });

    // Profile card
    expect(screen.getByText('Bogura, Sherpur South')).toBeInTheDocument();
    // Land area card
    expect(screen.getByText('Total Land')).toBeInTheDocument();
    // Land parcel list (name appears in the map overlay and the parcel row)
    expect(screen.getAllByText(/Karim North Plot/).length).toBeGreaterThan(0);
    // Registered crops chip grid
    expect(screen.getByText('Registered Crops (2)')).toBeInTheDocument();
  });

  it('renders the mobile sell flow as 3 numbered steps with buyer offers', async () => {
    await renderFarmerPage(<SellPage />);

    await waitFor(() => {
      expect(screen.getByText('Choose Crop')).toBeInTheDocument();
    });

    expect(screen.getByText('Enter Quantity')).toBeInTheDocument();
    expect(screen.getByText('Buyer & Price')).toBeInTheDocument();
    expect(screen.getByText('Best price')).toBeInTheDocument();
    // One "Estimated Total" row per buyer offer card.
    expect(screen.getAllByText('Estimated Total').length).toBeGreaterThan(0);
    // Ongoing orders block
    expect(screen.getByText('Ongoing Orders')).toBeInTheDocument();
  });

  it('changes the offered quantity with the plus and minus controls', async () => {
    const user = userEvent.setup();
    await renderFarmerPage(<SellPage />);

    await waitFor(() => {
      expect(screen.getByText('Enter Quantity')).toBeInTheDocument();
    });

    const decrease = screen.getByRole('button', { name: 'Decrease' });
    const increase = screen.getByRole('button', { name: 'Increase' });

    // Quantity starts at 1 man.
    const quantityLabel = screen.getByText(/Total Weight/);
    expect(quantityLabel).toBeInTheDocument();

    await user.click(increase);
    await user.click(increase);
    await user.click(decrease);

    expect(screen.getByText('2 man')).toBeInTheDocument();
  });

  it('renders the mobile financing screen with the 3-stage tracker', async () => {
    await renderFarmerPage(<FinancingPage />);

    await waitFor(() => {
      expect(screen.getByText('Apply for a Loan')).toBeInTheDocument();
    });

    // Primary CTA + eligibility
    expect(screen.getByText('Easy seasonal instalments')).toBeInTheDocument();
    expect(screen.getByText('Your Eligibility')).toBeInTheDocument();
    expect(screen.getByText('Crops & land verified')).toBeInTheDocument();

    // Stage tracker
    expect(screen.getByText('Application Stages')).toBeInTheDocument();
    expect(screen.getByText('1. Apply')).toBeInTheDocument();
    expect(screen.getByText('2. Verify')).toBeInTheDocument();
    expect(screen.getByText('3. Disburse')).toBeInTheDocument();

    // Current status block
    expect(screen.getByText('Current Application Status')).toBeInTheDocument();
  });

  it('opens the financing application form from the mobile CTA', async () => {
    const user = userEvent.setup();
    await renderFarmerPage(<FinancingPage />);

    await waitFor(() => {
      expect(screen.getByText('Apply for a Loan')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Apply for a Loan'));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByLabelText(/Financing Purpose/i)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Requested Amount/i)).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Repayment Term/i)).toBeInTheDocument();
  });

  it('renders the mobile help screen with voice button and topic shortcuts', async () => {
    await renderFarmerPage(<HelpPage />);

    await waitFor(() => {
      expect(screen.getByText('Common Questions & Help')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /Speak/i })).toBeInTheDocument();
    expect(screen.getByText('How do I sell my produce?')).toBeInTheDocument();
    expect(screen.getByText('How to get a loan')).toBeInTheDocument();
    expect(screen.getByText('Talk to a field officer')).toBeInTheDocument();
  });

  it('routes a farmer to the mobile My Farm screen, not the admin farmer database', async () => {
    await loginUser(FARMER_EMAIL, DEMO_PASSWORD);
    localStorage.setItem(LANG_KEY, 'en');

    render(
      <ToastProvider>
        <AuthProvider>
          <LanguageProvider>
            <MemoryRouter initialEntries={['/farmers']}>
              <FarmerRoute farmer={<MyFarmPage />}>
                <FarmersPage />
              </FarmerRoute>
            </MemoryRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Karim Uddin')).toBeInTheDocument();
    });

    // The admin farmer-database view has a search field; the mobile profile
    // card must not include it.
    expect(screen.queryByPlaceholderText(/search farmers/i)).not.toBeInTheDocument();
    expect(screen.getByText('Total Land')).toBeInTheDocument();
  });

  it('routes a farmer to the mobile sell flow, not the buyer marketplace table', async () => {
    await loginUser(FARMER_EMAIL, DEMO_PASSWORD);
    localStorage.setItem(LANG_KEY, 'en');

    render(
      <ToastProvider>
        <AuthProvider>
          <LanguageProvider>
            <MemoryRouter initialEntries={['/marketplace']}>
              <FarmerRoute farmer={<SellPage />}>
                <MarketplacePage />
              </FarmerRoute>
            </MemoryRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Choose Crop')).toBeInTheDocument();
    });

    // The buyer marketplace has search/filter inputs; the mobile sell flow does not.
    expect(screen.queryByPlaceholderText(/search crop/i)).not.toBeInTheDocument();
    expect(screen.getByText('Enter Quantity')).toBeInTheDocument();
  });
});
