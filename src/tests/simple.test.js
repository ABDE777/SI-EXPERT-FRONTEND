import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Simple test to verify configuration
describe('Test Configuration', () => {
  test('should render basic React component', () => {
    const TestComponent = () => <div data-testid="test-element">Hello World</div>;
    
    render(<TestComponent />);
    
    expect(screen.getByTestId('test-element')).toBeInTheDocument();
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  test('should have Jest DOM matchers available', () => {
    const TestComponent = () => <div className="test-class">Test Content</div>;
    
    render(<TestComponent />);
    
    const element = screen.getByText('Test Content');
    expect(element).toHaveClass('test-class');
    expect(element).toBeVisible();
  });
});
