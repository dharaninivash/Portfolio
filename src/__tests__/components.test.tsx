import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MainMenu } from '../components/MainMenu/MainMenu';
import { PortfolioModal } from '../components/Portfolio/PortfolioModal';
import { CoreRing } from '../components/CoreRing/CoreRing';
import { createDefaultSave } from '../game/systems/SaveManager';

describe('UI Components', () => {
  it('renders MainMenu without removed wording and triggers actions cleanly', () => {
    const onStartNew = vi.fn();
    const onOpenPortfolio = vi.fn();
    render(
      <MainMenu
        hasSave={false}
        muted={false}
        onStartNew={onStartNew}
        onContinue={vi.fn()}
        onOpenPortfolio={onOpenPortfolio}
        onOpenWorldMap={vi.fn()}
        onOpenInstructions={vi.fn()}
        onOpenSettings={vi.fn()}
        onOpenCredits={vi.fn()}
        onToggleMute={vi.fn()}
      />
    );
    expect(screen.getByText('THE DEVELOPER ADVENTURE')).toBeInTheDocument();
    expect(screen.queryByText(/Recruiter Mode/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Press Start/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start Adventure/i }));
    expect(onStartNew).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Portfolio Overview/i }));
    expect(onOpenPortfolio).toHaveBeenCalledWith('home');
  });

  it('renders CoreRing shard counter accurately', () => {
    const save = createDefaultSave();
    save.completedStages = ['w1', 'w2'];
    render(<CoreRing save={save} />);
    expect(screen.getByText('2/7')).toBeInTheDocument();
  });

  it('renders PortfolioModal with strictly 3 projects, no limitations, both Oracle PDFs, and clean Contact links (no message form)', () => {
    render(<PortfolioModal initialSection="projects" onClose={vi.fn()} onPlayGame={vi.fn()} />);
    expect(screen.getByText('Approved Projects (3 / 3)')).toBeInTheDocument();
    expect(screen.queryByText(/Unsupported/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Recruiter Mode/i)).not.toBeInTheDocument();

    // Switch to Certifications
    fireEvent.click(screen.getByRole('button', { name: /Certifications/i }));
    expect(screen.getByText(/Oracle Certified Professional: Java SE 11 Developer/i)).toBeInTheDocument();
    expect(screen.getByText(/Oracle Database SQL Certified Specialist/i)).toBeInTheDocument();

    // Switch to Contact — verify 3 links and NO Send a Message form
    fireEvent.click(screen.getByRole('button', { name: /Contact/i }));
    expect(screen.getByText('github.com/dharaninivash')).toBeInTheDocument();
    expect(screen.getByText('dharaninivasha@gmail.com')).toBeInTheDocument();
    expect(screen.queryByText(/Send a Message/i)).not.toBeInTheDocument();
  });
});
