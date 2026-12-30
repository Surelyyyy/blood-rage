import React from 'react';

interface State {
  hasError: boolean;
}

interface Props {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

export class ModelErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Graceful silent fallback to procedural mesh
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
