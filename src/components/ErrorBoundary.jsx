import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error) { console.error('Workspace error:', error) }
  render() {
    if (this.state.hasError) return <main className="m-8 rounded-xl bg-white p-8"><h1 className="text-xl font-bold">Something went wrong</h1><p className="my-3">The workspace could not be displayed.</p><button className="btn btn-primary" onClick={() => this.setState({ hasError: false })}>Try again</button></main>
    return this.props.children
  }
}
