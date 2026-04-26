/**
 * tests/Login.test.tsx
 * Tests the Login page: role cards render, selection state, credential fill, button enable/disable.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import { ThemeProvider } from '../context/ThemeContext';
import Login from '../pages/Login';

function renderLogin() {
    return render(
        <MemoryRouter>
            <ThemeProvider>
                <AppProvider>
                    <Login />
                </AppProvider>
            </ThemeProvider>
        </MemoryRouter>
    );
}

describe('Login Page', () => {
    it('renders the Green Moon heading', () => {
        renderLogin();
        expect(screen.getByText('Green Moon')).toBeInTheDocument();
    });

    it('renders all 6 role buttons', () => {
        renderLogin();
        const roles = ['Operations', 'Warehouse', 'Dispatcher', 'Truck Driver', 'Finance', 'Owner'];
        roles.forEach(role => {
            expect(screen.getByText(role)).toBeInTheDocument();
        });
    });

    it('"Enter Portal" button is disabled before selecting a role', () => {
        renderLogin();
        const btn = screen.getByRole('button', { name: /enter portal/i });
        expect(btn).toBeDisabled();
    });

    it('"Enter Portal" button enables after selecting a role (fills credentials)', () => {
        renderLogin();
        const opsBtn = screen.getByText('Operations').closest('button')!;
        fireEvent.click(opsBtn);
        const enterBtn = screen.getByRole('button', { name: /enter portal/i });
        expect(enterBtn).toBeEnabled();
    });

    it('clicking a role fills the username input correctly', () => {
        renderLogin();
        const whBtn = screen.getByText('Warehouse').closest('button')!;
        fireEvent.click(whBtn);
        const usernameInput = screen.getByPlaceholderText(/e\.g\. meera/i) as HTMLInputElement;
        expect(usernameInput.value).toBe('vinod');
    });

    it('fills correct username for each role', () => {
        const cases: [string, string][] = [
            ['Operations', 'meera'],
            ['Finance', 'priya'],
            ['Owner', 'arjun'],
        ];
        cases.forEach(([role, username]) => {
            const { unmount } = renderLogin();
            const btn = screen.getByText(role).closest('button')!;
            fireEvent.click(btn);
            const usernameInput = screen.getByPlaceholderText(/e\.g\. meera/i) as HTMLInputElement;
            expect(usernameInput.value).toBe(username);
            unmount();
        });
    });
});
